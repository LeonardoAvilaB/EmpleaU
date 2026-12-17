import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CuentaEntity } from '../../cuentas/entities/cuenta.entity';
import { ExperienciaEntity } from './experiencia.entity';
import { ProyectoEntity } from './proyecto.entity';
import { RegistroAcademicoEntity } from './registro-academico.entity';

export const NIVELES_HABILIDAD = ['BASICO', 'INTERMEDIO', 'AVANZADO'] as const;
export type NivelHabilidad = (typeof NIVELES_HABILIDAD)[number];

export const NIVELES_IDIOMA = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'NATIVO'] as const;
export type NivelIdioma = (typeof NIVELES_IDIOMA)[number];

export interface Habilidad {
  nombre: string;
  nivel: NivelHabilidad;
}

export interface Idioma {
  idioma: string;
  nivel: NivelIdioma;
}

export interface Enlaces {
  linkedin?: string;
  github?: string;
  portafolio?: string;
}

@Entity('perfiles_estudiante')
export class PerfilEstudianteEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => CuentaEntity, { onDelete: 'CASCADE', eager: true })
  @JoinColumn({ name: 'cuenta_id' })
  cuenta: CuentaEntity;

  @Column({ length: 20, unique: true })
  documento: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  titular: string | null;

  @Column({ type: 'text', nullable: true })
  resumen: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  telefono: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  ciudad: string | null;

  @Column({ default: false })
  visible: boolean;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  enlaces: Enlaces;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  habilidades: Habilidad[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  idiomas: Idioma[];

  @Column({ name: 'verificado_en', type: 'timestamptz' })
  verificadoEn: Date;

  @OneToMany(() => RegistroAcademicoEntity, (registro) => registro.perfil, { cascade: true })
  registros: RegistroAcademicoEntity[];

  @OneToMany(() => ExperienciaEntity, (experiencia) => experiencia.perfil)
  experiencias: ExperienciaEntity[];

  @OneToMany(() => ProyectoEntity, (proyecto) => proyecto.perfil)
  proyectos: ProyectoEntity[];

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
  actualizadoEn: Date;
}
