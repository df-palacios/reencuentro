import { useEffect, useState } from 'react';
import { ReporteCard } from '../components/ReporteCard';
import { FiltrosBar } from '../components/FiltrosBar';
import { listarReportes } from '../api/reportes';
import { useGeolocation } from '../hooks/useGeolocation';
import { EstadoPublicacion, Reporte, TipoReporte } from '../types';
import { distanciaEntre } from '../utils/distancia';

export function Reportes() {
  const [tipo, setTipo] = useState<TipoReporte | ''>('');
  const [estadoPublicacion, setEstadoPublicacion] = useState<EstadoPublicacion | ''>('');
  const [texto, setTexto] = useState('');
  const [cercaDeMi, setCercaDeMi] = useState(false);

  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [cargando, setCargando] = useState(true);
  const geo = useGeolocation();

  useEffect(() => {
    if (cercaDeMi && !geo.coords) geo.solicitar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cercaDeMi]);

  useEffect(() => {
    const controller = new AbortController();
    setCargando(true);
    const filtros: Record<string, string> = {};
    if (tipo) filtros.tipo = tipo;
    if (estadoPublicacion) filtros.estadoPublicacion = estadoPublicacion;
    if (texto) filtros.texto = texto;
    if (cercaDeMi && geo.coords) {
      filtros.lat = String(geo.coords.lat);
      filtros.lng = String(geo.coords.lng);
      filtros.radioKm = '30';
    }
    const timeout = setTimeout(() => {
      listarReportes(filtros)
        .then(setReportes)
        .catch(() => setReportes([]))
        .finally(() => setCargando(false));
    }, 300);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [tipo, estadoPublicacion, texto, cercaDeMi, geo.coords]);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6 md:pb-12">
      <h1 className="mb-4 text-2xl font-extrabold text-ink">Reportes</h1>
      <div className="mb-4">
        <FiltrosBar
          tipo={tipo}
          estadoPublicacion={estadoPublicacion}
          texto={texto}
          cercaDeMi={cercaDeMi}
          onTipo={setTipo}
          onEstadoPublicacion={setEstadoPublicacion}
          onTexto={setTexto}
          onCercaDeMi={setCercaDeMi}
        />
      </div>

      {cargando ? (
        <p className="py-10 text-center text-sm text-muted">Cargando reportes…</p>
      ) : reportes.length === 0 ? (
        <div className="card py-10 text-center text-sm text-muted">
          No hay reportes que coincidan con estos filtros todavía.
        </div>
      ) : (
        <div className="space-y-3">
          {reportes.map((r) => (
            <ReporteCard
              key={r.id}
              reporte={r}
              distanciaKm={
                cercaDeMi && geo.coords && r.ubicacionLat !== null && r.ubicacionLng !== null
                  ? distanciaEntre(geo.coords.lat, geo.coords.lng, r.ubicacionLat, r.ubicacionLng)
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
