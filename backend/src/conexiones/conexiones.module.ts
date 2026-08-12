import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConexionesController } from './conexiones.controller';
import { ConexionesService } from './conexiones.service';
import { Reporte } from '../entities/reporte.entity';
import { Conexion } from '../entities/conexion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Reporte, Conexion])],
  controllers: [ConexionesController],
  providers: [ConexionesService],
})
export class ConexionesModule {}
