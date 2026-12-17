import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PerfilEstudianteEntity } from './perfil-estudiante.entity';

export const TIPOS_EXPERIENCIA = ['LABORAL', 'PASANTIA', 'VOLUNTARIADO', 'PROYECTO'] as const;
export type TipoExperiencia = (typeof TIPOS_EXPERIENCIA)[number];

@Entity('experiencias')
export class ExperienciaEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PerfilEstudianteEntity, (perfil) => perfil.experiencias, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'perfil_id' })
  perfil: PerfilEstudianteEntity;

  @Column({ type: 'enum', enum: TIPOS_EXPERIENCIA })
  tipo: TipoExperiencia;

  @Column({ length: 120 })
  cargo: string;

  @Column({ length: 150 })
  organizacion: string;

  @Column({ name: 'fecha_inicio', type: 'date' })
  fechaInicio: string;

  @Column({ name: 'fecha_fin', type: 'date', nullable: true })
  fechaFin: string | null;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;
}
