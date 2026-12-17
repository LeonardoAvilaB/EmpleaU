import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('verificaciones_registro')
export class VerificacionRegistroEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ length: 20 })
  documento: string;

  @Column({ name: 'codigo_hash', length: 64 })
  codigoHash: string;

  @Column({ type: 'jsonb' })
  destinos: string[];

  @Column({ name: 'expira_en', type: 'timestamptz' })
  expiraEn: Date;

  @Column({ type: 'int', default: 0 })
  intentos: number;

  @Column({ name: 'usado_en', type: 'timestamptz', nullable: true })
  usadoEn: Date | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;
}
