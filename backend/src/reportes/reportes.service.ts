import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reporte } from '../entities/reporte.entity';
import { Foto } from '../entities/foto.entity';
import { Actualizacion } from '../entities/actualizacion.entity';
import { CreateReporteDto } from './dto/create-reporte.dto';
import { FilterReporteDto } from './dto/filter-reporte.dto';
import { CreateActualizacionDto } from './dto/create-actualizacion.dto';
import { FotosService } from './fotos.service';
import { FuenteDato } from '../common/enums/fuente-dato.enum';
import { EstadoCaso } from '../common/enums/estado-caso.enum';
import { distanciaKm } from '../common/utils/geo.util';

@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Reporte) private reportesRepo: Repository<Reporte>,
    @InjectRepository(Foto) private fotosRepo: Repository<Foto>,
    @InjectRepository(Actualizacion)
    private actualizacionesRepo: Repository<Actualizacion>,
    private fotosService: FotosService,
  ) {}

  async crear(
    dto: CreateReporteDto,
    archivos: Express.Multer.File[],
  ): Promise<Reporte> {
    const reporte = this.reportesRepo.create({
      tipo: dto.tipo,
      estadoPublicacion: dto.estadoPublicacion,
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      senasParticulares: dto.senasParticulares,
      reportanteNombre: dto.reportanteNombre,
      reportanteTelefono: dto.reportanteTelefono,
      reportanteEmail: dto.reportanteEmail,
      reportanteRelacion: dto.reportanteRelacion,
    });

    // 1) Procesar fotos: guardarlas y extraer metadatos EXIF (ubicacion/fecha)
    const fotosMeta: {
      url: string;
      lat: number | null;
      lng: number | null;
      capturadaEn: Date | null;
      tieneExif: boolean;
    }[] = [];

    for (const archivo of archivos ?? []) {
      const meta = await this.fotosService.extraerMetadatos(archivo.buffer);
      const url = this.fotosService.guardarArchivo(
        archivo.buffer,
        archivo.originalname,
      );
      fotosMeta.push({ url, ...meta });
    }

    // 2) Resolver ubicacion con minima intervencion del usuario:
    //    prioridad -> dato manual/geolocalizacion enviado por el front,
    //    si no existe -> primer EXIF de foto con coordenadas.
    if (dto.ubicacionLat !== undefined && dto.ubicacionLng !== undefined) {
      reporte.ubicacionLat = dto.ubicacionLat;
      reporte.ubicacionLng = dto.ubicacionLng;
      reporte.fuenteUbicacion = dto.fuenteUbicacion ?? FuenteDato.MANUAL;
    } else {
      const fotoConGps = fotosMeta.find((f) => f.lat !== null);
      if (fotoConGps) {
        reporte.ubicacionLat = fotoConGps.lat;
        reporte.ubicacionLng = fotoConGps.lng;
        reporte.fuenteUbicacion = FuenteDato.EXIF;
      }
    }
    if (dto.ubicacionTexto) {
      reporte.ubicacionTexto = dto.ubicacionTexto;
    }

    // 3) Resolver fecha del evento con la misma logica de prioridad
    if (dto.fechaEvento) {
      reporte.fechaEvento = new Date(dto.fechaEvento);
      reporte.fuenteFecha = FuenteDato.MANUAL;
    } else {
      const fotoConFecha = fotosMeta.find((f) => f.capturadaEn !== null);
      if (fotoConFecha) {
        reporte.fechaEvento = fotoConFecha.capturadaEn;
        reporte.fuenteFecha = FuenteDato.EXIF;
      }
    }

    const guardado = await this.reportesRepo.save(reporte);

    if (fotosMeta.length > 0) {
      const fotos = fotosMeta.map((f) =>
        this.fotosRepo.create({
          reporteId: guardado.id,
          url: f.url,
          lat: f.lat,
          lng: f.lng,
          capturadaEn: f.capturadaEn,
          tieneExif: f.tieneExif,
        }),
      );
      await this.fotosRepo.save(fotos);
    }

    return this.buscarPorId(guardado.id);
  }

  async listar(filtros: FilterReporteDto): Promise<Reporte[]> {
    const qb = this.reportesRepo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.fotos', 'fotos')
      .orderBy('r.createdAt', 'DESC');

    if (filtros.tipo) qb.andWhere('r.tipo = :tipo', { tipo: filtros.tipo });
    if (filtros.estadoPublicacion)
      qb.andWhere('r.estadoPublicacion = :ep', {
        ep: filtros.estadoPublicacion,
      });
    qb.andWhere('r.estadoCaso = :ec', {
      ec: filtros.estadoCaso ?? EstadoCaso.ACTIVO,
    });

    if (filtros.texto) {
      qb.andWhere(
        '(r.nombre LIKE :texto OR r.descripcion LIKE :texto OR r.senasParticulares LIKE :texto OR r.ubicacionTexto LIKE :texto)',
        { texto: `%${filtros.texto}%` },
      );
    }

    qb.take(200);
    let resultados = await qb.getMany();

    // Filtro/orden por cercania (Haversine en memoria; suficiente para el
    // volumen esperado de un prototipo de emergencia)
    if (filtros.lat && filtros.lng) {
      const lat = parseFloat(filtros.lat);
      const lng = parseFloat(filtros.lng);
      const radio = filtros.radioKm ? parseFloat(filtros.radioKm) : 30;
      resultados = resultados
        .map((r) => ({
          r,
          d:
            r.ubicacionLat !== null && r.ubicacionLng !== null
              ? distanciaKm(lat, lng, r.ubicacionLat, r.ubicacionLng)
              : Infinity,
        }))
        .filter((x) => x.d <= radio)
        .sort((a, b) => a.d - b.d)
        .map((x) => x.r);
    }

    return resultados;
  }

  async buscarPorId(id: string): Promise<Reporte> {
    const reporte = await this.reportesRepo.findOne({
      where: { id },
      relations: ['fotos', 'actualizaciones'],
    });
    if (!reporte) throw new NotFoundException('Reporte no encontrado');
    reporte.actualizaciones?.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
    return reporte;
  }

  async agregarActualizacion(
    reporteId: string,
    dto: CreateActualizacionDto,
  ): Promise<Actualizacion> {
    await this.buscarPorId(reporteId); // valida existencia
    const actualizacion = this.actualizacionesRepo.create({
      reporteId,
      autorNombre: dto.autorNombre,
      mensaje: dto.mensaje,
    });
    return this.actualizacionesRepo.save(actualizacion);
  }

  async marcarResuelto(id: string): Promise<Reporte> {
    const reporte = await this.buscarPorId(id);
    reporte.estadoCaso = EstadoCaso.RESUELTO;
    await this.reportesRepo.save(reporte);
    return this.buscarPorId(id);
  }

  async reabrir(id: string): Promise<Reporte> {
    const reporte = await this.buscarPorId(id);
    reporte.estadoCaso = EstadoCaso.ACTIVO;
    await this.reportesRepo.save(reporte);
    return this.buscarPorId(id);
  }

  async estadisticas() {
    const raw = await this.reportesRepo
      .createQueryBuilder('r')
      .select('r.tipo', 'tipo')
      .addSelect('r.estadoPublicacion', 'estadoPublicacion')
      .addSelect('r.estadoCaso', 'estadoCaso')
      .addSelect('COUNT(*)', 'total')
      .groupBy('r.tipo')
      .addGroupBy('r.estadoPublicacion')
      .addGroupBy('r.estadoCaso')
      .getRawMany();

    const total = raw.reduce((acc, r) => acc + Number(r.total), 0);
    const resueltos = raw
      .filter((r) => r.estadoCaso === EstadoCaso.RESUELTO)
      .reduce((acc, r) => acc + Number(r.total), 0);

    return { total, resueltos, activos: total - resueltos, detalle: raw };
  }
}
