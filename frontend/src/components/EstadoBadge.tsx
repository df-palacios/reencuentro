import { EstadoCaso, EstadoPublicacion, TipoReporte } from '../types';

const ESTILOS_PUBLICACION: Record<EstadoPublicacion, string> = {
  busco: 'bg-busco-light text-busco',
  encontre: 'bg-encontre-light text-encontre',
};

const TEXTO_PUBLICACION: Record<EstadoPublicacion, string> = {
  busco: 'Se busca',
  encontre: 'Encontrado',
};

const TEXTO_TIPO: Record<TipoReporte, string> = {
  persona: 'Persona',
  mascota: 'Mascota',
  bien: 'Bien material',
};

export function BadgePublicacion({ estado }: { estado: EstadoPublicacion }) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${ESTILOS_PUBLICACION[estado]}`}
    >
      {TEXTO_PUBLICACION[estado]}
    </span>
  );
}

export function BadgeTipo({ tipo }: { tipo: TipoReporte }) {
  return (
    <span className="inline-flex items-center rounded border border-line px-2 py-0.5 text-xs font-semibold text-muted">
      {TEXTO_TIPO[tipo]}
    </span>
  );
}

export function BadgeCaso({ estado }: { estado: EstadoCaso }) {
  if (estado === 'activo') return null;
  return (
    <span className="inline-flex items-center rounded bg-resuelto-light px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-resuelto">
      Resuelto
    </span>
  );
}
