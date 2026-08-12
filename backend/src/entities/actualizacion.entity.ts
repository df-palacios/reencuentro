import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Reporte } from './reporte.entity';

// Notas de seguimiento sobre un reporte, al estilo Google Person Finder:
// "lo vimos en...", "confirmado sano y salvo", etc.
@Entity('actualizaciones')
export class Actualizacion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Reporte, (reporte) => reporte.actualizaciones, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'reporte_id' })
  reporte: Reporte;

  @Column({ name: 'reporte_id' })
  reporteId: string;

  @Column({ length: 120, name: 'autor_nombre' })
  autorNombre: string;

  @Column({ type: 'text' })
  mensaje: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
