import {
  IsEnum,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TipoReporte } from '../../common/enums/tipo-reporte.enum';
import { EstadoPublicacion } from '../../common/enums/estado-publicacion.enum';
import { FuenteDato } from '../../common/enums/fuente-dato.enum';

export class CreateReporteDto {
  @IsEnum(TipoReporte)
  tipo: TipoReporte;

  @IsEnum(EstadoPublicacion)
  estadoPublicacion: EstadoPublicacion;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nombre: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsString()
  senasParticulares?: string;

  // Ubicacion manual opcional (si el usuario la escribe o la selecciona en el mapa
  // en vez de que se detecte por EXIF/geolocalizacion del navegador)
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  ubicacionLat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  ubicacionLng?: number;

  @IsOptional()
  @IsString()
  ubicacionTexto?: string;

  // Fecha del evento en formato ISO, si el usuario la escribe a mano
  @IsOptional()
  @IsString()
  fechaEvento?: string;

  // Indica si ubicacionLat/Lng vienen de la geolocalizacion del navegador
  // o fueron escritas/seleccionadas a mano. Si no se envia, se asume manual.
  @IsOptional()
  @IsEnum(FuenteDato)
  fuenteUbicacion?: FuenteDato;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  reportanteNombre: string;

  @IsOptional()
  @IsString()
  reportanteTelefono?: string;

  @IsOptional()
  @IsString()
  reportanteEmail?: string;

  @IsOptional()
  @IsString()
  reportanteRelacion?: string;
}
