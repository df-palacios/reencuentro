import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';
import { FotosService } from './fotos.service';
import { Reporte } from '../entities/reporte.entity';
import { Foto } from '../entities/foto.entity';
import { Actualizacion } from '../entities/actualizacion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Reporte, Foto, Actualizacion])],
  controllers: [ReportesController],
  providers: [ReportesService, FotosService],
  exports: [TypeOrmModule],
})
export class ReportesModule {}
