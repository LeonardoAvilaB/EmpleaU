import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { CuentaEntity } from '../cuentas/entities/cuenta.entity';
import { RegistroEmpresaDto } from '../registro/dto/registro-empresa.dto';
import { ActualizarEmpresaDto, CambiarEstadoEmpresaDto } from './dto/empresa.dto';
import { EmpresaEntity, type EstadoEmpresa } from './entities/empresa.entity';

@Injectable()
export class EmpresasService {
  constructor(
    @InjectRepository(EmpresaEntity)
    private readonly empresas: Repository<EmpresaEntity>,
  ) {}

  existeNit(nit: string): Promise<boolean> {
    return this.empresas.exists({ where: { nit } });
  }

  crearDesdeRegistro(manager: EntityManager, cuenta: CuentaEntity, dto: RegistroEmpresaDto) {
    return manager.save(
      manager.create(EmpresaEntity, {
        cuenta,
        razonSocial: dto.razonSocial.trim(),
        nit: dto.nit,
        rubro: dto.rubro.trim(),
        ciudad: dto.ciudad.trim(),
        sitioWeb: dto.sitioWeb ?? null,
        descripcion: dto.descripcion?.trim() || null,
        contactoNombre: dto.contactoNombre.trim(),
        telefono: dto.telefono ?? null,
        estado: 'PENDIENTE',
        motivoEstado: null,
        revisadoEn: null,
      }),
    );
  }

  async obtenerPorCuenta(cuentaId: string): Promise<EmpresaEntity> {
    const empresa = await this.empresas.findOne({ where: { cuenta: { id: cuentaId } } });
    if (!empresa) {
      throw new NotFoundException('La empresa no existe');
    }
    return empresa;
  }

  async obtenerAprobada(cuentaId: string): Promise<EmpresaEntity> {
    const empresa = await this.obtenerPorCuenta(cuentaId);
    if (empresa.estado !== 'APROBADA') {
      throw new ForbiddenException(
        empresa.estado === 'PENDIENTE'
          ? 'Su empresa todavía está en revisión por el administrador'
          : `Su empresa está ${empresa.estado.toLowerCase()}${empresa.motivoEstado ? `: ${empresa.motivoEstado}` : ''}`,
      );
    }
    return empresa;
  }

  async verPropia(cuentaId: string) {
    return this.vista(await this.obtenerPorCuenta(cuentaId));
  }

  async actualizar(cuentaId: string, dto: ActualizarEmpresaDto) {
    const empresa = await this.obtenerPorCuenta(cuentaId);
    return this.vista(await this.empresas.save(this.empresas.merge(empresa, dto)));
  }

  async listar(estado?: EstadoEmpresa) {
    const empresas = await this.empresas.find({
      where: estado ? { estado } : {},
      order: { creadoEn: 'DESC' },
    });
    return empresas.map((empresa) => this.vista(empresa));
  }

  async cambiarEstado(id: string, dto: CambiarEstadoEmpresaDto) {
    const empresa = await this.empresas.findOne({ where: { id } });
    if (!empresa) {
      throw new NotFoundException('La empresa no existe');
    }
    if (dto.estado !== 'APROBADA' && !dto.motivo?.trim()) {
      throw new BadRequestException('Indique el motivo para rechazar o suspender una empresa');
    }
    empresa.estado = dto.estado;
    empresa.motivoEstado = dto.estado === 'APROBADA' ? null : (dto.motivo?.trim() ?? null);
    empresa.revisadoEn = new Date();
    return this.vista(await this.empresas.save(empresa));
  }

  vista(empresa: EmpresaEntity) {
    return {
      id: empresa.id,
      razonSocial: empresa.razonSocial,
      nit: empresa.nit,
      rubro: empresa.rubro,
      ciudad: empresa.ciudad,
      sitioWeb: empresa.sitioWeb,
      descripcion: empresa.descripcion,
      contactoNombre: empresa.contactoNombre,
      telefono: empresa.telefono,
      email: empresa.cuenta.email,
      estado: empresa.estado,
      motivoEstado: empresa.motivoEstado,
      revisadoEn: empresa.revisadoEn,
      creadoEn: empresa.creadoEn,
    };
  }
}
