import { Injectable, Logger } from '@nestjs/common';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';
import * as exifr from 'exifr';
import { FuenteDato } from '../common/enums/fuente-dato.enum';

export interface MetadatosFoto {
  lat: number | null;
  lng: number | null;
  capturadaEn: Date | null;
  tieneExif: boolean;
}

const UPLOADS_DIR = join(process.cwd(), 'uploads');

@Injectable()
export class FotosService {
  private readonly logger = new Logger(FotosService.name);

  constructor() {
    if (!existsSync(UPLOADS_DIR)) {
      mkdirSync(UPLOADS_DIR, { recursive: true });
    }
  }

  /**
   * Intenta leer GPS y fecha de captura del EXIF de la imagen.
   * Si la foto no trae metadatos (muy comun: capturas de pantalla,
   * fotos reenviadas por WhatsApp que los borran, etc.) simplemente
   * devuelve todo en null y el front pedira el dato manualmente o
   * usara la geolocalizacion del navegador.
   */
  async extraerMetadatos(buffer: Buffer): Promise<MetadatosFoto> {
    try {
      // OJO: no usar `pick` junto con `gps: true` — `pick` filtra tambien los
      // campos calculados `latitude`/`longitude` y el GPS se pierde en silencio.
      const datos = await exifr.parse(buffer, { gps: true });
      if (!datos) {
        return { lat: null, lng: null, capturadaEn: null, tieneExif: false };
      }
      const lat = typeof datos.latitude === 'number' ? datos.latitude : null;
      const lng = typeof datos.longitude === 'number' ? datos.longitude : null;
      const fecha: Date | null =
        datos.DateTimeOriginal || datos.CreateDate || null;
      return {
        lat,
        lng,
        capturadaEn: fecha,
        tieneExif: lat !== null || fecha !== null,
      };
    } catch (err) {
      this.logger.warn(`No se pudo leer EXIF: ${(err as Error).message}`);
      return { lat: null, lng: null, capturadaEn: null, tieneExif: false };
    }
  }

  guardarArchivo(buffer: Buffer, nombreOriginal: string): string {
    const ext = extname(nombreOriginal) || '.jpg';
    const nombre = `${randomUUID()}${ext}`;
    writeFileSync(join(UPLOADS_DIR, nombre), buffer);
    return `/uploads/${nombre}`;
  }

  fuenteParaLat(meta: MetadatosFoto): FuenteDato | null {
    if (meta.lat !== null) return FuenteDato.EXIF;
    return null;
  }
}
