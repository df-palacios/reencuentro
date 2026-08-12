import { api } from './client';
import { Actualizacion, Estadisticas, Reporte, Sugerencia } from '../types';

export interface FiltrosReportes {
  tipo?: string;
  estadoPublicacion?: string;
  estadoCaso?: string;
  texto?: string;
  lat?: number;
  lng?: number;
  radioKm?: number;
}

export async function listarReportes(filtros: FiltrosReportes = {}): Promise<Reporte[]> {
  const params: Record<string, string> = {};
  Object.entries(filtros).forEach(([k, v]) => {
    if (v !== undefined && v !== '') params[k] = String(v);
  });
  const { data } = await api.get<Reporte[]>('/reportes', { params });
  return data;
}

export async function obtenerReporte(id: string): Promise<Reporte> {
  const { data } = await api.get<Reporte>(`/reportes/${id}`);
  return data;
}

export async function crearReporte(formData: FormData): Promise<Reporte> {
  const { data } = await api.post<Reporte>('/reportes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function agregarActualizacion(
  id: string,
  autorNombre: string,
  mensaje: string,
): Promise<Actualizacion> {
  const { data } = await api.post<Actualizacion>(`/reportes/${id}/actualizaciones`, {
    autorNombre,
    mensaje,
  });
  return data;
}

export async function marcarResuelto(id: string): Promise<Reporte> {
  const { data } = await api.patch<Reporte>(`/reportes/${id}/resolver`);
  return data;
}

export async function obtenerEstadisticas(): Promise<Estadisticas> {
  const { data } = await api.get<Estadisticas>('/reportes/estadisticas/resumen');
  return data;
}

export async function sugerirConexiones(reporteId: string): Promise<Sugerencia[]> {
  const { data } = await api.get<Sugerencia[]>(`/conexiones/sugerir/${reporteId}`);
  return data;
}

export async function confirmarConexion(
  reporteBuscoId: string,
  reporteEncontreId: string,
): Promise<void> {
  await api.post('/conexiones/confirmar', { reporteBuscoId, reporteEncontreId });
}

export async function descartarConexion(
  reporteBuscoId: string,
  reporteEncontreId: string,
): Promise<void> {
  await api.post('/conexiones/descartar', { reporteBuscoId, reporteEncontreId });
}
