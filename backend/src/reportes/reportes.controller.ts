import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ReportesService } from './reportes.service';
import { CreateReporteDto } from './dto/create-reporte.dto';
import { FilterReporteDto } from './dto/filter-reporte.dto';
import { CreateActualizacionDto } from './dto/create-actualizacion.dto';

@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Post()
  @UseInterceptors(
    FilesInterceptor('fotos', 6, {
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB por foto
    }),
  )
  crear(
    @Body() dto: CreateReporteDto,
    @UploadedFiles() fotos: Express.Multer.File[],
  ) {
    return this.reportesService.crear(dto, fotos);
  }

  @Get()
  listar(@Query() filtros: FilterReporteDto) {
    return this.reportesService.listar(filtros);
  }

  @Get('estadisticas/resumen')
  estadisticas() {
    return this.reportesService.estadisticas();
  }

  @Get(':id')
  buscarPorId(@Param('id') id: string) {
    return this.reportesService.buscarPorId(id);
  }

  @Post(':id/actualizaciones')
  agregarActualizacion(
    @Param('id') id: string,
    @Body() dto: CreateActualizacionDto,
  ) {
    return this.reportesService.agregarActualizacion(id, dto);
  }

  @Patch(':id/resolver')
  marcarResuelto(@Param('id') id: string) {
    return this.reportesService.marcarResuelto(id);
  }

  @Patch(':id/reabrir')
  reabrir(@Param('id') id: string) {
    return this.reportesService.reabrir(id);
  }
}
