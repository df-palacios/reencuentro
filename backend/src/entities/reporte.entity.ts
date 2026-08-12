import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { TipoReporte } from '../common/enums/tipo-reporte.enum';
import { EstadoPublicacion } from '../common/enums/estado-publicacion.enum';
import { EstadoCaso } from '../common/enums/estado-caso.enum';
import { FuenteDato } from '../common/enums/fuente-dato.enum';
import { Foto } from './foto.entity';
import { Actualizacion } from './actualizacion.entity';

@Entity('reportes')
@Index(['tipo', 'estadoPublicacion', 'estadoCaso'])
@Index(['ubicacionLat', 'ubicacionLng'])
export class Reporte {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: TipoReporte })
  tipo: TipoReporte;

  @Column({ type: 'enum', enum: EstadoPublicacion, name: 'estado_publicacion' })
  estadoPublicacion: EstadoPublicacion;

  @Column({
    type: 'enum',
    enum: EstadoCaso,
    name: 'estado_caso',
    default: EstadoCaso.ACTIVO,
  })
  estadoCaso: EstadoCaso;

  // Nombre de la persona/mascota, o descripcion corta del bien (ej: "Bicicleta Trek roja")
  @Column({ length: 150 })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

  // Edad aproximada, senas particulares, color, raza, marca, serial, etc.
  @Column({ type: 'text', nullable: true, name: 'senas_particulares' })
  senasParticulares: string;

  @Column({ type: 'double', nullable: true, name: 'ubicacion_lat' })
  ubicacionLat: number | null;

  @Column({ type: 'double', nullable: true, name: 'ubicacion_lng' })
  ubicacionLng: number | null;

  @Column({ length: 255, nullable: true, name: 'ubicacion_texto' })
  ubicacionTexto: string;

  @Column({
    type: 'enum',
    enum: FuenteDato,
    nullable: true,
    name: 'fuente_ubicacion',
  })
  fuenteUbicacion: FuenteDato | null;

  @Column({ type: 'datetime', nullable: true, name: 'fecha_evento' })
  fechaEvento: Date | null;

  @Column({
    type: 'enum',
    enum: FuenteDato,
    nullable: true,
    name: 'fuente_fecha',
  })
  fuenteFecha: FuenteDato | null;

  // Datos de quien reporta (no requiere cuenta/login, para minimizar friccion)
  @Column({ length: 120, name: 'reportante_nombre' })
  reportanteNombre: string;

  @Column({ length: 30, nullable: true, name: 'reportante_telefono' })
  reportanteTelefono: string;

  @Column({ length: 120, nullable: true, name: 'reportante_email' })
  reportanteEmail: string;

  // familiar, amigo, testigo, rescatista, autoridad, otro
  @Column({ length: 40, nullable: true, name: 'reportante_relacion' })
  reportanteRelacion: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Foto, (foto) => foto.reporte, { cascade: true })
  fotos: Foto[];

  @OneToMany(() => Actualizacion, (a) => a.reporte, { cascade: true })
  actualizaciones: Actualizacion[];
}
