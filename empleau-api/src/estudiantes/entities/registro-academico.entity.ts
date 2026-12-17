import { Column, Entity, ManyToOne, JoinColumn, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { decimalANumero } from '../../common/utilidades/transformadores';
import {
  UNIVERSIDADES,
  type EstadoAcademico,
  type Universidad,
} from '../../uniconnect/uniconnect.types';
import { PerfilEstudianteEntity } from './perfil-estudiante.entity';

@Entity('registros_academicos')
@Unique(['universidad', 'codRegistro'])
export class RegistroAcademicoEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PerfilEstudianteEntity, (perfil) => perfil.registros, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'perfil_id' })
  perfil: PerfilEstudianteEntity;

  @Column({ type: 'enum', enum: UNIVERSIDADES })
  universidad: Universidad;

  @Column({ name: 'cod_registro', length: 40 })
  codRegistro: string;

  @Column({ length: 120 })
  carrera: string;

  @Column({ type: 'int' })
  semestre: number;

  @Column({ name: 'anio_academico', type: 'int', nullable: true })
  anioAcademico: number | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, transformer: decimalANumero })
  promedio: number;

  @Column({ type: 'enum', enum: ['ACTIVO', 'INACTIVO', 'GRADUADO'] })
  estado: EstadoAcademico;

  @Column({ length: 150 })
  email: string;

  @Column({ name: 'fecha_ingreso', type: 'date', nullable: true })
  fechaIngreso: string | null;

  @Column({ name: 'verificado_en', type: 'timestamptz' })
  verificadoEn: Date;
}
