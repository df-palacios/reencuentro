import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ConexionesService } from './conexiones.service';
import { ConexionParDto } from './dto/confirmar-conexion.dto';

@Controller('conexiones')
export class ConexionesController {
  constructor(private readonly conexionesService: ConexionesService) {}

  @Get('sugerir/:reporteId')
  sugerir(@Param('reporteId') reporteId: string) {
    return this.conexionesService.sugerir(reporteId);
  }

  @Get('confirmadas/:reporteId')
  confirmadas(@Param('reporteId') reporteId: string) {
    return this.conexionesService.confirmadasDe(reporteId);
  }

  @Post('confirmar')
  confirmar(@Body() dto: ConexionParDto) {
    return this.conexionesService.confirmar(dto);
  }

  @Post('descartar')
  descartar(@Body() dto: ConexionParDto) {
    return this.conexionesService.descartar(dto);
  }
}
