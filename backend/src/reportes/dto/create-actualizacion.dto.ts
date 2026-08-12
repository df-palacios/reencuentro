import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateActualizacionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  autorNombre: string;

  @IsString()
  @IsNotEmpty()
  mensaje: string;
}
