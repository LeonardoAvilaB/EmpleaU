import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PerfilEstudianteEntity } from './perfil-estudiante.entity';

@Entity('proyectos')
export class ProyectoEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PerfilEstudianteEntity, (perfil) => perfil.proyectos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'perfil_id' })
  perfil: PerfilEstudianteEntity;

  @Column({ length: 120 })
  titulo: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  url: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  tecnologias: string[];

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;
}
