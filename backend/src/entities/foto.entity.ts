import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Reporte } from './reporte.entity';

@Entity('fotos')
export class Foto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Reporte, (reporte) => reporte.fotos, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'reporte_id' })
  reporte: Reporte;

  @Column({ name: 'reporte_id' })
  reporteId: string;

  @Column({ length: 500 })
  url: string;

  // Metadatos extraidos automaticamente del EXIF de la foto, si existen
  @Column({ type: 'double', nullable: true })
  lat: number | null;

  @Column({ type: 'double', nullable: true })
  lng: number | null;

  @Column({ type: 'datetime', nullable: true, name: 'capturada_en' })
  capturadaEn: Date | null;

  @Column({ default: false, name: 'tiene_exif' })
  tieneExif: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
