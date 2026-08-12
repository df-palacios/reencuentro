import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerEstadisticas } from '../api/reportes';
import { Estadisticas } from '../types';

export function Home() {
  const [stats, setStats] = useState<Estadisticas | null>(null);

  useEffect(() => {
    obtenerEstadisticas().then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-8 md:pb-12 md:pt-14">
      <section className="mb-8">
        <span className="mb-3 inline-block rounded bg-busco-light px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wide text-busco">
          Terremoto del 10 de agosto de 2026 · Colombia
        </span>
        <h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-ink md:text-5xl">
          Un solo lugar para reportar y encontrar
        </h1>
        <p className="mt-3 max-w-xl text-base text-muted md:text-lg">
          Sube una foto de una persona, mascota o bien desaparecido o encontrado.
          Registramos ubicación y fecha automáticamente para conectarte con quien
          lo busca o con quien lo encontró.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/crear" className="btn-busco">
            Reportar desaparecido
          </Link>
          <Link to="/crear" className="btn-outline">
            Reportar algo/alguien encontrado
          </Link>
          <Link to="/reportes" className="btn-outline">
            Ver reportes
          </Link>
        </div>
      </section>

      {/* Panel de estado — lectura tipo instrumento, en vivo */}
      <section className="card mb-8">
        <p className="label mb-3">Panel en vivo</p>
        <div className="grid grid-cols-3 divide-x divide-line font-mono">
          <div className="pr-3">
            <p className="text-3xl font-bold text-ink">{stats ? stats.total : '—'}</p>
            <p className="text-xs text-muted">reportes totales</p>
          </div>
          <div className="px-3">
            <p className="text-3xl font-bold text-busco">{stats ? stats.activos : '—'}</p>
            <p className="text-xs text-muted">búsquedas activas</p>
          </div>
          <div className="pl-3">
            <p className="text-3xl font-bold text-resuelto">{stats ? stats.resueltos : '—'}</p>
            <p className="text-xs text-muted">reencuentros logrados</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="mb-1 font-mono text-xs font-bold text-primary">01</p>
          <h3 className="font-bold text-ink">Sube una foto</h3>
          <p className="text-sm text-muted">
            Detectamos ubicación y fecha del EXIF de la imagen cuando está disponible.
          </p>
        </div>
        <div className="card">
          <p className="mb-1 font-mono text-xs font-bold text-primary">02</p>
          <h3 className="font-bold text-ink">Deja tus datos de contacto</h3>
          <p className="text-sm text-muted">
            Así la persona indicada puede comunicarse directamente contigo.
          </p>
        </div>
        <div className="card">
          <p className="mb-1 font-mono text-xs font-bold text-primary">03</p>
          <h3 className="font-bold text-ink">Revisa las coincidencias</h3>
          <p className="text-sm text-muted">
            El sistema sugiere posibles coincidencias por tipo, cercanía y fecha.
          </p>
        </div>
      </section>
    </div>
  );
}
