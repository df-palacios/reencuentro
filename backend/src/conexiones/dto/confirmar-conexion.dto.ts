import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ConexionParDto {
  @IsString()
  @IsNotEmpty()
  reporteBuscoId: string;

  @IsString()
  @IsNotEmpty()
  reporteEncontreId: string;

  @IsOptional()
  @IsString()
  mensaje?: string;
}
