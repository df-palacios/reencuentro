import { useEffect, useState } from 'react';
import { FiltrosBar } from '../components/FiltrosBar';
import { MapaReportes } from '../components/MapaReportes';
import { listarReportes } from '../api/reportes';
import { EstadoPublicacion, Reporte, TipoReporte } from '../types';

export function Mapa() {
  const [tipo, setTipo] = useState<TipoReporte | ''>('');
  const [estadoPublicacion, setEstadoPublicacion] = useState<EstadoPublicacion | ''>('');
  const [texto, setTexto] = useState('');
  const [reportes, setReportes] = useState<Reporte[]>([]);

  useEffect(() => {
    const filtros: Record<string, string> = {};
    if (tipo) filtros.tipo = tipo;
    if (estadoPublicacion) filtros.estadoPublicacion = estadoPublicacion;
    if (texto) filtros.texto = texto;
    listarReportes(filtros).then(setReportes).catch(() => setReportes([]));
  }, [tipo, estadoPublicacion, texto]);

  const conUbicacion = reportes.filter((r) => r.ubicacionLat !== null);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-6 md:pb-12">
      <h1 className="mb-4 text-2xl font-extrabold text-ink">Mapa de reportes</h1>
      <div className="mb-4">
        <FiltrosBar
          tipo={tipo}
          estadoPublicacion={estadoPublicacion}
          texto={texto}
          cercaDeMi={false}
          onTipo={setTipo}
          onEstadoPublicacion={setEstadoPublicacion}
          onTexto={setTexto}
          onCercaDeMi={() => {}}
        />
      </div>
      <p className="mb-2 font-mono text-xs text-muted">
        {conUbicacion.length} de {reportes.length} reportes tienen ubicación registrada.
      </p>
      <MapaReportes reportes={reportes} altura="60vh" />
    </div>
  );
}
