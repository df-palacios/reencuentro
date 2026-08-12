export type TipoReporte = 'persona' | 'mascota' | 'bien';
export type EstadoPublicacion = 'busco' | 'encontre';
export type EstadoCaso = 'activo' | 'resuelto';
export type FuenteDato = 'exif' | 'geolocalizacion' | 'manual';

export interface Foto {
  id: string;
  url: string;
  lat: number | null;
  lng: number | null;
  capturadaEn: string | null;
  tieneExif: boolean;
}

export interface Actualizacion {
  id: string;
  autorNombre: string;
  mensaje: string;
  createdAt: string;
}

export interface Reporte {
  id: string;
  tipo: TipoReporte;
  estadoPublicacion: EstadoPublicacion;
  estadoCaso: EstadoCaso;
  nombre: string;
  descripcion?: string;
  senasParticulares?: string;
  ubicacionLat: number | null;
  ubicacionLng: number | null;
  ubicacionTexto?: string;
  fuenteUbicacion: FuenteDato | null;
  fechaEvento: string | null;
  fuenteFecha: FuenteDato | null;
  reportanteNombre: string;
  reportanteTelefono?: string;
  reportanteEmail?: string;
  reportanteRelacion?: string;
  createdAt: string;
  updatedAt: string;
  fotos: Foto[];
  actualizaciones?: Actualizacion[];
}

export interface Sugerencia {
  reporte: Reporte;
  score: number;
  distanciaKm: number | null;
  diferenciaDias: number | null;
}

export interface Estadisticas {
  total: number;
  resueltos: number;
  activos: number;
}
