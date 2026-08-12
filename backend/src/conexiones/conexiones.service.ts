import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reporte } from '../entities/reporte.entity';
import { Conexion } from '../entities/conexion.entity';
import { EstadoPublicacion } from '../common/enums/estado-publicacion.enum';
import { EstadoCaso } from '../common/enums/estado-caso.enum';
import { TipoConexion } from '../common/enums/tipo-conexion.enum';
import { ConexionParDto } from './dto/confirmar-conexion.dto';
import { distanciaKm, similitudTexto } from '../common/utils/geo.util';

interface Sugerencia {
  reporte: Reporte;
  score: number;
  distanciaKm: number | null;
  diferenciaDias: number | null;
}

@Injectable()
export class ConexionesService {
  constructor(
    @InjectRepository(Reporte) private reportesRepo: Repository<Reporte>,
    @InjectRepository(Conexion) private conexionesRepo: Repository<Conexion>,
  ) {}

  async sugerir(reporteId: string): Promise<Sugerencia[]> {
    const reporte = await this.reportesRepo.findOne({
      where: { id: reporteId },
      relations: ['fotos'],
    });
    if (!reporte) throw new NotFoundException('Reporte no encontrado');

    const opuesto =
      reporte.estadoPublicacion === EstadoPublicacion.BUSCO
        ? EstadoPublicacion.ENCONTRE
        : EstadoPublicacion.BUSCO;

    // Excluir pares ya descartados por el usuario
    const descartadas = await this.conexionesRepo.find({
      where: [{ reporteBuscoId: reporteId }, { reporteEncontreId: reporteId }],
    });
    const idsDescartados = new Set(
      descartadas
        .filter((c) => c.tipo === TipoConexion.DESCARTADA)
        .map((c) =>
          c.reporteBuscoId === reporteId
            ? c.reporteEncontreId
            : c.reporteBuscoId,
        ),
    );

    const candidatos = await this.reportesRepo.find({
      where: {
        tipo: reporte.tipo,
        estadoPublicacion: opuesto,
        estadoCaso: EstadoCaso.ACTIVO,
      },
      relations: ['fotos'],
      take: 300,
    });

    const sugerencias: Sugerencia[] = candidatos
      .filter((c) => !idsDescartados.has(c.id))
      .map((c) => {
        let scoreDistancia = 0.3;
        let dist: number | null = null;
        if (
          reporte.ubicacionLat !== null &&
          reporte.ubicacionLng !== null &&
          c.ubicacionLat !== null &&
          c.ubicacionLng !== null
        ) {
          dist = distanciaKm(
            reporte.ubicacionLat,
            reporte.ubicacionLng,
            c.ubicacionLat,
            c.ubicacionLng,
          );
          scoreDistancia = Math.max(0, 1 - dist / 50);
        }

        let scoreFecha = 0.3;
        let diffDias: number | null = null;
        if (reporte.fechaEvento && c.fechaEvento) {
          diffDias = Math.abs(
            (new Date(reporte.fechaEvento).getTime() -
              new Date(c.fechaEvento).getTime()) /
              (1000 * 60 * 60 * 24),
          );
          scoreFecha = Math.max(0, 1 - diffDias / 14);
        }

        const textoReporte = `${reporte.nombre} ${reporte.descripcion ?? ''} ${reporte.senasParticulares ?? ''}`;
        const textoCandidato = `${c.nombre} ${c.descripcion ?? ''} ${c.senasParticulares ?? ''}`;
        const scoreTexto = similitudTexto(textoReporte, textoCandidato);

        const score =
          0.4 * scoreDistancia + 0.25 * scoreFecha + 0.35 * scoreTexto;

        return {
          reporte: c,
          score: Math.round(score * 100) / 100,
          distanciaKm: dist !== null ? Math.round(dist * 10) / 10 : null,
          diferenciaDias: diffDias !== null ? Math.round(diffDias) : null,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    return sugerencias;
  }

  async confirmar(dto: ConexionParDto): Promise<Conexion> {
    const [busco, encontre] = await Promise.all([
      this.reportesRepo.findOne({ where: { id: dto.reporteBuscoId } }),
      this.reportesRepo.findOne({ where: { id: dto.reporteEncontreId } }),
    ]);
    if (!busco || !encontre) {
      throw new NotFoundException('Uno de los reportes no existe');
    }
    if (busco.estadoPublicacion !== EstadoPublicacion.BUSCO) {
      throw new BadRequestException('reporteBuscoId debe ser un reporte de tipo "busco"');
    }
    if (encontre.estadoPublicacion !== EstadoPublicacion.ENCONTRE) {
      throw new BadRequestException('reporteEncontreId debe ser un reporte de tipo "encontre"');
    }

    const conexion = this.conexionesRepo.create({
      reporteBuscoId: busco.id,
      reporteEncontreId: encontre.id,
      tipo: TipoConexion.CONFIRMADA,
      mensaje: dto.mensaje,
    });
    await this.conexionesRepo.save(conexion);

    busco.estadoCaso = EstadoCaso.RESUELTO;
    encontre.estadoCaso = EstadoCaso.RESUELTO;
    await this.reportesRepo.save([busco, encontre]);

    return conexion;
  }

  async descartar(dto: ConexionParDto): Promise<Conexion> {
    const conexion = this.conexionesRepo.create({
      reporteBuscoId: dto.reporteBuscoId,
      reporteEncontreId: dto.reporteEncontreId,
      tipo: TipoConexion.DESCARTADA,
      mensaje: dto.mensaje,
    });
    return this.conexionesRepo.save(conexion);
  }

  async confirmadasDe(reporteId: string): Promise<Conexion[]> {
    return this.conexionesRepo.find({
      where: [
        { reporteBuscoId: reporteId, tipo: TipoConexion.CONFIRMADA },
        { reporteEncontreId: reporteId, tipo: TipoConexion.CONFIRMADA },
      ],
      relations: ['reporteBusco', 'reporteEncontre'],
    });
  }
}
