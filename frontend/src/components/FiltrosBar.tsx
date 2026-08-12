import { TipoReporte, EstadoPublicacion } from '../types';

interface Props {
  tipo: TipoReporte | '';
  estadoPublicacion: EstadoPublicacion | '';
  texto: string;
  cercaDeMi: boolean;
  onTipo: (v: TipoReporte | '') => void;
  onEstadoPublicacion: (v: EstadoPublicacion | '') => void;
  onTexto: (v: string) => void;
  onCercaDeMi: (v: boolean) => void;
}

const TIPOS: { value: TipoReporte | ''; label: string }[] = [
  { value: '', label: 'Todos' },
  { value: 'persona', label: 'Personas' },
  { value: 'mascota', label: 'Mascotas' },
  { value: 'bien', label: 'Bienes' },
];

export function FiltrosBar(props: Props) {
  return (
    <div className="card space-y-3">
      <input
        className="input"
        placeholder="Buscar por nombre, descripción o lugar…"
        value={props.texto}
        onChange={(e) => props.onTexto(e.target.value)}
      />
      <div className="flex flex-wrap gap-2">
        {TIPOS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => props.onTipo(t.value)}
            className={`rounded px-3 py-1.5 text-sm font-semibold border transition-colors ${
              props.tipo === t.value
                ? 'bg-primary text-white border-primary'
                : 'border-line text-muted hover:border-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => props.onEstadoPublicacion(props.estadoPublicacion === 'busco' ? '' : 'busco')}
          className={`rounded px-3 py-1.5 text-sm font-semibold border transition-colors ${
            props.estadoPublicacion === 'busco'
              ? 'bg-busco text-white border-busco'
              : 'border-line text-muted hover:border-busco'
          }`}
        >
          Se busca
        </button>
        <button
          type="button"
          onClick={() => props.onEstadoPublicacion(props.estadoPublicacion === 'encontre' ? '' : 'encontre')}
          className={`rounded px-3 py-1.5 text-sm font-semibold border transition-colors ${
            props.estadoPublicacion === 'encontre'
              ? 'bg-encontre text-white border-encontre'
              : 'border-line text-muted hover:border-encontre'
          }`}
        >
          Encontrado
        </button>
        <label className="ml-auto flex items-center gap-2 text-sm font-medium text-muted">
          <input
            type="checkbox"
            checked={props.cercaDeMi}
            onChange={(e) => props.onCercaDeMi(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          Cerca de mí
        </label>
      </div>
    </div>
  );
}
