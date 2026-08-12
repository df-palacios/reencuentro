import { Link } from 'react-router-dom';
import { Reporte } from '../types';
import { urlFoto } from '../api/client';
import { BadgeCaso, BadgePublicacion, BadgeTipo } from './EstadoBadge';

function formatearFecha(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function ReporteCard({ reporte, distanciaKm }: { reporte: Reporte; distanciaKm?: number | null }) {
  const foto = reporte.fotos?.[0];
  const fecha = formatearFecha(reporte.fechaEvento);

  return (
    <Link
      to={`/reportes/${reporte.id}`}
      className="card flex gap-3 hover:border-primary transition-colors"
    >
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded bg-line">
        {foto ? (
          <img src={urlFoto(foto.url)} alt={reporte.nombre} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted text-xs text-center px-1">
            Sin foto
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-1.5">
          <BadgePublicacion estado={reporte.estadoPublicacion} />
          <BadgeTipo tipo={reporte.tipo} />
          <BadgeCaso estado={reporte.estadoCaso} />
        </div>
        <h3 className="truncate font-bold text-ink">{reporte.nombre}</h3>
        {reporte.descripcion && (
          <p className="truncate text-sm text-muted">{reporte.descripcion}</p>
        )}
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-xs text-muted">
          {reporte.ubicacionTexto && <span>📍 {reporte.ubicacionTexto}</span>}
          {fecha && <span>🗓 {fecha}</span>}
          {typeof distanciaKm === 'number' && <span>↔ {distanciaKm} km</span>}
        </div>
      </div>
    </Link>
  );
}
