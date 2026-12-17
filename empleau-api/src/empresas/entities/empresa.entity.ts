import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CuentaEntity } from '../../cuentas/entities/cuenta.entity';

export const ESTADOS_EMPRESA = ['PENDIENTE', 'APROBADA', 'RECHAZADA', 'SUSPENDIDA'] as const;
export type EstadoEmpresa = (typeof ESTADOS_EMPRESA)[number];

@Entity('empresas')
export class EmpresaEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => CuentaEntity, { onDelete: 'CASCADE', eager: true })
  @JoinColumn({ name: 'cuenta_id' })
  cuenta: CuentaEntity;

  @Column({ name: 'razon_social', length: 150 })
  razonSocial: string;

  @Column({ length: 20, unique: true })
  nit: string;

  @Column({ length: 80 })
  rubro: string;

  @Column({ length: 80 })
  ciudad: string;

  @Column({ name: 'sitio_web', type: 'varchar', length: 200, nullable: true })
  sitioWeb: string | null;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'contacto_nombre', length: 120 })
  contactoNombre: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  telefono: string | null;

  @Column({ type: 'enum', enum: ESTADOS_EMPRESA, default: 'PENDIENTE' })
  estado: EstadoEmpresa;

  @Column({ name: 'motivo_estado', type: 'varchar', length: 300, nullable: true })
  motivoEstado: string | null;

  @Column({ name: 'revisado_en', type: 'timestamptz', nullable: true })
  revisadoEn: Date | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
  actualizadoEn: Date;
}
