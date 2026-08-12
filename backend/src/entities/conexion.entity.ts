import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Reporte } from './reporte.entity';
import { TipoConexion } from '../common/enums/tipo-conexion.enum';

// Une un reporte "busco" con un reporte "encontre" que probablemente
// se refieren a la misma persona / mascota / bien.
@Entity('conexiones')
export class Conexion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Reporte, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reporte_busco_id' })
  reporteBusco: Reporte;

  @Column({ name: 'reporte_busco_id' })
  reporteBuscoId: string;

  @ManyToOne(() => Reporte, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reporte_encontre_id' })
  reporteEncontre: Reporte;

  @Column({ name: 'reporte_encontre_id' })
  reporteEncontreId: string;

  @Column({ type: 'enum', enum: TipoConexion, default: TipoConexion.SUGERIDA })
  tipo: TipoConexion;

  @Column({ type: 'float', nullable: true, name: 'score_similitud' })
  scoreSimilitud: number | null;

  @Column({ type: 'text', nullable: true })
  mensaje: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
