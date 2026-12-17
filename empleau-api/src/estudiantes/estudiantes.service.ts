import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { CuentaEntity } from '../cuentas/entities/cuenta.entity';
import { UniConnectClient } from '../uniconnect/uniconnect.client';
import type { AcademicRecord } from '../uniconnect/uniconnect.types';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { ActualizarExperienciaDto, CrearExperienciaDto } from './dto/experiencia.dto';
import { HabilidadesDto, IdiomasDto } from './dto/habilidades.dto';
import { ActualizarProyectoDto, CrearProyectoDto } from './dto/proyecto.dto';
import { ExperienciaEntity } from './entities/experiencia.entity';
import { PerfilEstudianteEntity } from './entities/perfil-estudiante.entity';
import { ProyectoEntity } from './entities/proyecto.entity';
import { RegistroAcademicoEntity } from './entities/registro-academico.entity';

@Injectable()
export class EstudiantesService {
  constructor(
    @InjectRepository(PerfilEstudianteEntity)
    private readonly perfiles: Repository<PerfilEstudianteEntity>,
    @InjectRepository(RegistroAcademicoEntity)
    private readonly registros: Repository<RegistroAcademicoEntity>,
    @InjectRepository(ExperienciaEntity)
    private readonly experiencias: Repository<ExperienciaEntity>,
    @InjectRepository(ProyectoEntity)
    private readonly proyectos: Repository<ProyectoEntity>,
    private readonly uniconnect: UniConnectClient,
  ) {}

  existeDocumento(documento: string): Promise<boolean> {
    return this.perfiles.exists({ where: { documento } });
  }

  async crearDesdeRegistro(
    manager: EntityManager,
    cuenta: CuentaEntity,
    documento: string,
    datos: AcademicRecord[],
  ): Promise<PerfilEstudianteEntity> {
    const ahora = new Date();
    const perfil = manager.create(PerfilEstudianteEntity, {
      cuenta,
      documento,
      titular: null,
      resumen: null,
      telefono: null,
      ciudad: null,
      visible: false,
      enlaces: {},
      habilidades: [],
      idiomas: [],
      verificadoEn: ahora,
      registros: datos.map((dato) => manager.create(RegistroAcademicoEntity, this.copiar(dato, ahora))),
    });
    return manager.save(perfil);
  }

  async obtener(cuentaId: string): Promise<PerfilEstudianteEntity> {
    const perfil = await this.perfiles.findOne({
      where: { cuenta: { id: cuentaId } },
      relations: { registros: true, experiencias: true, proyectos: true },
      order: {
        registros: { universidad: 'ASC' },
        experiencias: { fechaInicio: 'DESC' },
        proyectos: { creadoEn: 'DESC' },
      },
    });
    if (!perfil) {
      throw new NotFoundException('El perfil de estudiante no existe');
    }
    return perfil;
  }

  async verPerfil(cuentaId: string) {
    return this.vista(await this.obtener(cuentaId));
  }

  async sincronizar(cuentaId: string) {
    const perfil = await this.obtener(cuentaId);
    const respuesta = await this.uniconnect.buscarPorDocumento(perfil.documento);
    const caidas = new Set(
      respuesta.fuentes.filter((fuente) => !fuente.disponible).map((fuente) => fuente.universidad),
    );
    const ahora = new Date();
    const actuales = new Map(
      perfil.registros.map((registro) => [`${registro.universidad}|${registro.codRegistro}`, registro]),
    );

    for (const dato of respuesta.datos) {
      const clave = `${dato.universidad}|${dato.codRegistro}`;
      const existente = actuales.get(clave);
      await this.registros.save(
        this.registros.merge(existente ?? this.registros.create({ perfil }), this.copiar(dato, ahora)),
      );
      actuales.delete(clave);
    }

    const eliminados = [...actuales.values()].filter((registro) => !caidas.has(registro.universidad));
    if (eliminados.length > 0) {
      await this.registros.remove(eliminados);
    }

    await this.perfiles.update(perfil.id, { verificadoEn: ahora });
    return {
      perfil: await this.verPerfil(cuentaId),
      universidadesSinRespuesta: [...caidas],
    };
  }

  async actualizarPerfil(cuentaId: string, dto: ActualizarPerfilDto) {
    const perfil = await this.obtener(cuentaId);
    const { enlaces, ...resto } = dto;
    await this.perfiles.update(perfil.id, {
      ...resto,
      ...(enlaces ? { enlaces: { ...perfil.enlaces, ...enlaces } } : {}),
    });
    return this.verPerfil(cuentaId);
  }

  async reemplazarHabilidades(cuentaId: string, dto: HabilidadesDto) {
    const perfil = await this.obtener(cuentaId);
    const habilidades = this.sinDuplicados(dto.habilidades, (habilidad) => habilidad.nombre).map(
      (habilidad) => ({ nombre: habilidad.nombre.trim(), nivel: habilidad.nivel }),
    );
    await this.perfiles.update(perfil.id, { habilidades });
    return this.verPerfil(cuentaId);
  }

  async reemplazarIdiomas(cuentaId: string, dto: IdiomasDto) {
    const perfil = await this.obtener(cuentaId);
    const idiomas = this.sinDuplicados(dto.idiomas, (idioma) => idioma.idioma).map((idioma) => ({
      idioma: idioma.idioma.trim(),
      nivel: idioma.nivel,
    }));
    await this.perfiles.update(perfil.id, { idiomas });
    return this.verPerfil(cuentaId);
  }

  async crearExperiencia(cuentaId: string, dto: CrearExperienciaDto) {
    const perfil = await this.obtener(cuentaId);
    this.validarFechas(dto.fechaInicio, dto.fechaFin);
    const experiencia = await this.experiencias.save(
      this.experiencias.create({
        perfil,
        tipo: dto.tipo,
        cargo: dto.cargo.trim(),
        organizacion: dto.organizacion.trim(),
        fechaInicio: dto.fechaInicio,
        fechaFin: dto.fechaFin ?? null,
        descripcion: dto.descripcion?.trim() || null,
      }),
    );
    return this.vistaExperiencia(experiencia);
  }

  async actualizarExperiencia(cuentaId: string, id: string, dto: ActualizarExperienciaDto) {
    const experiencia = await this.experienciaPropia(cuentaId, id);
    const cambios = { ...experiencia, ...dto };
    this.validarFechas(cambios.fechaInicio, cambios.fechaFin ?? undefined);
    return this.vistaExperiencia(await this.experiencias.save(this.experiencias.merge(experiencia, dto)));
  }

  async eliminarExperiencia(cuentaId: string, id: string) {
    await this.experiencias.remove(await this.experienciaPropia(cuentaId, id));
  }

  async crearProyecto(cuentaId: string, dto: CrearProyectoDto) {
    const perfil = await this.obtener(cuentaId);
    const proyecto = await this.proyectos.save(
      this.proyectos.create({
        perfil,
        titulo: dto.titulo.trim(),
        descripcion: dto.descripcion?.trim() || null,
        url: dto.url ?? null,
        tecnologias: [...new Set((dto.tecnologias ?? []).map((tecnologia) => tecnologia.trim()))],
      }),
    );
    return this.vistaProyecto(proyecto);
  }

  async actualizarProyecto(cuentaId: string, id: string, dto: ActualizarProyectoDto) {
    const proyecto = await this.proyectoPropio(cuentaId, id);
    return this.vistaProyecto(await this.proyectos.save(this.proyectos.merge(proyecto, dto)));
  }

  async eliminarProyecto(cuentaId: string, id: string) {
    await this.proyectos.remove(await this.proyectoPropio(cuentaId, id));
  }

  vista(perfil: PerfilEstudianteEntity) {
    return {
      id: perfil.id,
      documento: perfil.documento,
      nombre: perfil.cuenta.nombre,
      email: perfil.cuenta.email,
      titular: perfil.titular,
      resumen: perfil.resumen,
      telefono: perfil.telefono,
      ciudad: perfil.ciudad,
      visible: perfil.visible,
      enlaces: perfil.enlaces,
      habilidades: perfil.habilidades,
      idiomas: perfil.idiomas,
      verificadoEn: perfil.verificadoEn,
      registrosAcademicos: (perfil.registros ?? []).map((registro) => ({
        universidad: registro.universidad,
        codRegistro: registro.codRegistro,
        carrera: registro.carrera,
        semestre: registro.semestre,
        anioAcademico: registro.anioAcademico,
        promedio: registro.promedio,
        estado: registro.estado,
        email: registro.email,
        fechaIngreso: registro.fechaIngreso,
        verificadoEn: registro.verificadoEn,
      })),
      experiencias: (perfil.experiencias ?? []).map((experiencia) => this.vistaExperiencia(experiencia)),
      proyectos: (perfil.proyectos ?? []).map((proyecto) => this.vistaProyecto(proyecto)),
    };
  }

  private copiar(dato: AcademicRecord, ahora: Date): Partial<RegistroAcademicoEntity> {
    return {
      universidad: dato.universidad,
      codRegistro: dato.codRegistro,
      carrera: dato.carrera,
      semestre: dato.semestre,
      anioAcademico: dato.anioAcademico ?? null,
      promedio: dato.promedio,
      estado: dato.estado,
      email: dato.email,
      fechaIngreso: dato.fechaIngreso,
      verificadoEn: ahora,
    };
  }

  private sinDuplicados<T>(elementos: T[], clave: (elemento: T) => string): T[] {
    const vistos = new Set<string>();
    return elementos.filter((elemento) => {
      const normalizada = clave(elemento).trim().toLowerCase();
      if (vistos.has(normalizada)) {
        return false;
      }
      vistos.add(normalizada);
      return true;
    });
  }

  private validarFechas(inicio: string, fin?: string | null) {
    if (fin && fin < inicio) {
      throw new BadRequestException('La fecha de fin no puede ser anterior a la fecha de inicio');
    }
  }

  private async experienciaPropia(cuentaId: string, id: string) {
    const experiencia = await this.experiencias.findOne({
      where: { id, perfil: { cuenta: { id: cuentaId } } },
    });
    if (!experiencia) {
      throw new NotFoundException('La experiencia no existe');
    }
    return experiencia;
  }

  private async proyectoPropio(cuentaId: string, id: string) {
    const proyecto = await this.proyectos.findOne({
      where: { id, perfil: { cuenta: { id: cuentaId } } },
    });
    if (!proyecto) {
      throw new NotFoundException('El proyecto no existe');
    }
    return proyecto;
  }

  private vistaExperiencia(experiencia: ExperienciaEntity) {
    return {
      id: experiencia.id,
      tipo: experiencia.tipo,
      cargo: experiencia.cargo,
      organizacion: experiencia.organizacion,
      fechaInicio: experiencia.fechaInicio,
      fechaFin: experiencia.fechaFin,
      descripcion: experiencia.descripcion,
    };
  }

  private vistaProyecto(proyecto: ProyectoEntity) {
    return {
      id: proyecto.id,
      titulo: proyecto.titulo,
      descripcion: proyecto.descripcion,
      url: proyecto.url,
      tecnologias: proyecto.tecnologias,
    };
  }
}
