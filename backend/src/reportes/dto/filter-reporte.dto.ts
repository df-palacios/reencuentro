import { IsEnum, IsOptional, IsString, IsNumberString } from 'class-validator';
import { TipoReporte } from '../../common/enums/tipo-reporte.enum';
import { EstadoPublicacion } from '../../common/enums/estado-publicacion.enum';
import { EstadoCaso } from '../../common/enums/estado-caso.enum';

export class FilterReporteDto {
  @IsOptional()
  @IsEnum(TipoReporte)
  tipo?: TipoReporte;

  @IsOptional()
  @IsEnum(EstadoPublicacion)
  estadoPublicacion?: EstadoPublicacion;

  @IsOptional()
  @IsEnum(EstadoCaso)
  estadoCaso?: EstadoCaso;

  @IsOptional()
  @IsString()
  texto?: string;

  // Filtro por cercania: lat/lng del usuario + radio en km
  @IsOptional()
  @IsNumberString()
  lat?: string;

  @IsOptional()
  @IsNumberString()
  lng?: string;

  @IsOptional()
  @IsNumberString()
  radioKm?: string;
}
