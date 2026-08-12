import { useRef, useState } from 'react';
import * as exifr from 'exifr';

export interface FotoSeleccionada {
  archivo: File;
  previewUrl: string;
  tieneUbicacionExif: boolean;
  tieneFechaExif: boolean;
}

interface Props {
  fotos: FotoSeleccionada[];
  onChange: (fotos: FotoSeleccionada[]) => void;
  max?: number;
}

export function FormFoto({ fotos, onChange, max = 6 }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [analizando, setAnalizando] = useState(false);

  async function manejarSeleccion(archivosNuevos: FileList | null) {
    if (!archivosNuevos || archivosNuevos.length === 0) return;
    setAnalizando(true);
    const restantes = max - fotos.length;
    const lista = Array.from(archivosNuevos).slice(0, Math.max(0, restantes));

    const procesadas: FotoSeleccionada[] = [];
    for (const archivo of lista) {
      let tieneUbicacionExif = false;
      let tieneFechaExif = false;
      try {
        // Analisis solo para mostrarle al usuario que detectamos metadatos;
        // la extraccion "oficial" ocurre en el servidor sobre el archivo real.
        const datos = await exifr.parse(archivo, { gps: true, pick: ['DateTimeOriginal'] });
        tieneUbicacionExif = !!datos?.latitude;
        tieneFechaExif = !!datos?.DateTimeOriginal;
      } catch {
        // sin metadatos legibles, no pasa nada: el usuario puede indicarlos a mano
      }
      procesadas.push({
        archivo,
        previewUrl: URL.createObjectURL(archivo),
        tieneUbicacionExif,
        tieneFechaExif,
      });
    }
    onChange([...fotos, ...procesadas]);
    setAnalizando(false);
  }

  function quitar(index: number) {
    onChange(fotos.filter((_, i) => i !== index));
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {fotos.map((f, i) => (
          <div key={i} className="relative aspect-square overflow-hidden rounded border border-line">
            <img src={f.previewUrl} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => quitar(i)}
              className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-ink/70 text-white text-xs"
              aria-label="Quitar foto"
            >
              ✕
            </button>
            {f.tieneUbicacionExif && (
              <span className="absolute bottom-1 left-1 rounded bg-primary/90 px-1.5 py-0.5 text-[10px] font-bold text-white">
                📍 ubicación
              </span>
            )}
          </div>
        ))}
        {fotos.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded border-2 border-dashed border-line text-muted hover:border-primary hover:text-primary transition-colors"
          >
            <span className="text-2xl leading-none">+</span>
            <span className="text-xs font-semibold">Agregar foto</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        capture="environment"
        className="hidden"
        onChange={(e) => manejarSeleccion(e.target.files)}
      />
      <p className="mt-2 text-xs text-muted">
        {analizando
          ? 'Analizando fotos…'
          : 'Si la foto conserva sus metadatos originales, detectamos la ubicación y fecha automáticamente. Fotos reenviadas por WhatsApp suelen perder esos datos.'}
      </p>
    </div>
  );
}
