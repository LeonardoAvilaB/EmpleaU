import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { DataSource, IsNull, Repository } from 'typeorm';
import { AuthService } from '../cuentas/auth.service';
import { CuentasService } from '../cuentas/cuentas.service';
import { ENVIO_CORREO, type EnvioCorreo } from '../correo/envio-correo.interface';
import { EmpresasService } from '../empresas/empresas.service';
import { EstudiantesService } from '../estudiantes/estudiantes.service';
import { UniConnectClient } from '../uniconnect/uniconnect.client';
import type { AcademicRecord, BusquedaDocumento } from '../uniconnect/uniconnect.types';
import { RegistroEmpresaDto } from './dto/registro-empresa.dto';
import { RegistroEstudianteDto } from './dto/registro-estudiante.dto';
import { VerificacionRegistroEntity } from './entities/verificacion-registro.entity';

const MINUTOS_VIGENCIA = 15;
const SEGUNDOS_ENTRE_SOLICITUDES = 60;
const MAXIMO_INTENTOS = 5;

@Injectable()
export class RegistroService {
  constructor(
    @InjectRepository(VerificacionRegistroEntity)
    private readonly verificaciones: Repository<VerificacionRegistroEntity>,
    @InjectDataSource() private readonly dataSource: DataSource,
    @Inject(ENVIO_CORREO) private readonly correo: EnvioCorreo,
    private readonly uniconnect: UniConnectClient,
    private readonly cuentasService: CuentasService,
    private readonly authService: AuthService,
    private readonly estudiantesService: EstudiantesService,
    private readonly empresasService: EmpresasService,
  ) {}

  async solicitarCodigo(documentoIngresado: string) {
    const documento = this.normalizar(documentoIngresado);
    await this.asegurarDocumentoLibre(documento);

    const ultima = await this.verificaciones.findOne({
      where: { documento, usadoEn: IsNull() },
      order: { creadoEn: 'DESC' },
    });
    if (ultima) {
      const espera = SEGUNDOS_ENTRE_SOLICITUDES - (Date.now() - ultima.creadoEn.getTime()) / 1000;
      if (espera > 0) {
        throw new HttpException(
          `Espere ${Math.ceil(espera)} segundos antes de solicitar otro código`,
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }

    const registros = this.exigirRegistros(await this.uniconnect.buscarPorDocumento(documento));
    const destinos = [...new Set(registros.map((registro) => registro.email.toLowerCase()))];
    const codigo = randomInt(0, 1_000_000).toString().padStart(6, '0');

    await this.verificaciones.save(
      this.verificaciones.create({
        documento,
        codigoHash: this.hash(documento, codigo),
        destinos,
        expiraEn: new Date(Date.now() + MINUTOS_VIGENCIA * 60_000),
        intentos: 0,
        usadoEn: null,
      }),
    );

    for (const para of destinos) {
      await this.correo.enviar({
        para,
        asunto: 'Código de verificación de EmpleaU',
        texto: `Su código es ${codigo}. Vence en ${MINUTOS_VIGENCIA} minutos.`,
      });
    }

    return {
      documento,
      enviadoA: destinos.map((destino) => this.enmascarar(destino)),
      venceEnMinutos: MINUTOS_VIGENCIA,
    };
  }

  async registrarEstudiante(dto: RegistroEstudianteDto) {
    const documento = this.normalizar(dto.documento);
    const verificacion = await this.verificaciones.findOne({
      where: { documento, usadoEn: IsNull() },
      order: { creadoEn: 'DESC' },
    });
    if (!verificacion || verificacion.expiraEn.getTime() < Date.now()) {
      throw new BadRequestException('El código expiró o no fue solicitado. Solicite uno nuevo');
    }
    if (verificacion.intentos >= MAXIMO_INTENTOS) {
      throw new BadRequestException('Superó el número de intentos. Solicite un código nuevo');
    }
    if (!this.coincide(verificacion.codigoHash, this.hash(documento, dto.codigo))) {
      verificacion.intentos += 1;
      await this.verificaciones.save(verificacion);
      const restantes = MAXIMO_INTENTOS - verificacion.intentos;
      throw new BadRequestException(
        restantes > 0
          ? `Código incorrecto. Le quedan ${restantes} ${restantes === 1 ? 'intento' : 'intentos'}`
          : 'Código incorrecto. Solicite un código nuevo',
      );
    }

    await this.asegurarDocumentoLibre(documento);
    const registros = this.exigirRegistros(await this.uniconnect.buscarPorDocumento(documento));
    const principal = registros.find((registro) => registro.estado === 'ACTIVO') ?? registros[0];

    const cuenta = await this.cuentasService.preparar({
      email: principal.email,
      password: dto.password,
      nombre: principal.nombreCompleto,
      rol: 'ESTUDIANTE',
    });

    const perfilId = await this.dataSource.transaction(async (manager) => {
      const guardada = await manager.save(cuenta);
      const perfil = await this.estudiantesService.crearDesdeRegistro(manager, guardada, documento, registros);
      verificacion.usadoEn = new Date();
      await manager.save(verificacion);
      return perfil.id;
    });

    const sesion = await this.authService.emitirToken(cuenta);
    return {
      ...sesion,
      mensaje: `Cuenta creada. Inicie sesión con ${cuenta.email}`,
      perfilId,
    };
  }

  async registrarEmpresa(dto: RegistroEmpresaDto) {
    if (await this.empresasService.existeNit(dto.nit)) {
      throw new ConflictException(`Ya existe una empresa registrada con el NIT ${dto.nit}`);
    }
    const cuenta = await this.cuentasService.preparar({
      email: dto.email,
      password: dto.password,
      nombre: dto.contactoNombre,
      rol: 'EMPRESA',
    });
    const empresa = await this.dataSource.transaction(async (manager) => {
      const guardada = await manager.save(cuenta);
      return this.empresasService.crearDesdeRegistro(manager, guardada, dto);
    });
    const sesion = await this.authService.emitirToken(cuenta);
    return {
      ...sesion,
      mensaje: 'Registro recibido. Un administrador revisará los datos de su empresa',
      empresa: this.empresasService.vista(empresa),
    };
  }

  private exigirRegistros(respuesta: BusquedaDocumento): AcademicRecord[] {
    if (respuesta.datos.length > 0) {
      return respuesta.datos;
    }
    const caidas = respuesta.fuentes.filter((fuente) => !fuente.disponible).map((fuente) => fuente.universidad);
    if (caidas.length > 0) {
      throw new ServiceUnavailableException(
        `No se encontró el documento y no se pudo consultar a: ${caidas.join(', ')}. Intente más tarde`,
      );
    }
    throw new NotFoundException(
      'El documento no corresponde a ningún estudiante de las universidades conectadas a UniConnect',
    );
  }

  private async asegurarDocumentoLibre(documento: string) {
    if (await this.estudiantesService.existeDocumento(documento)) {
      throw new ConflictException('Ya existe una cuenta para este documento. Inicie sesión con su correo institucional');
    }
  }

  private normalizar(documento: string): string {
    return documento.trim().toUpperCase();
  }

  private hash(documento: string, codigo: string): string {
    return createHash('sha256').update(`${documento}:${codigo}`).digest('hex');
  }

  private coincide(esperado: string, recibido: string): boolean {
    return timingSafeEqual(Buffer.from(esperado, 'hex'), Buffer.from(recibido, 'hex'));
  }

  private enmascarar(email: string): string {
    const [usuario, dominio] = email.split('@');
    const visible = usuario.slice(0, 2);
    return `${visible}${'*'.repeat(Math.max(usuario.length - 2, 3))}@${dominio}`;
  }
}
