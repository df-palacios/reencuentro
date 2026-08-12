import { FormEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  agregarActualizacion,
  confirmarConexion,
  descartarConexion,
  marcarResuelto,
  obtenerReporte,
  sugerirConexiones,
} from '../api/reportes';
import { Reporte, Sugerencia } from '../types';
import { urlFoto } from '../api/client';
import { BadgeCaso, BadgePublicacion, BadgeTipo } from '../components/EstadoBadge';
import { MapaReportes } from '../components/MapaReportes';

function formatearFechaHora(iso: string | null | undefined): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ReporteDetalle() {
  const { id } = useParams<{ id: string }>();
  const [reporte, setReporte] = useState<Reporte | null>(null);
  const [sugerencias, setSugerencias] = useState<Sugerencia[]>([]);
  const [cargando, setCargando] = useState(true);
  const [fotoActiva, setFotoActiva] = useState(0);

  const [autorNombre, setAutorNombre] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviandoNota, setEnviandoNota] = useState(false);

  async function cargar() {
    if (!id) return;
    setCargando(true);
    try {
      const r = await obtenerReporte(id);
      setReporte(r);
      if (r.estadoCaso === 'activo') {
        const s = await sugerirConexiones(id);
        setSugerencias(s);
      } else {
        setSugerencias([]);
      }
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function enviarNota(e: FormEvent) {
    e.preventDefault();
    if (!id || !autorNombre.trim() || !mensaje.trim()) return;
    setEnviandoNota(true);
    try {
      await agregarActualizacion(id, autorNombre, mensaje);
      setMensaje('');
      await cargar();
    } finally {
      setEnviandoNota(false);
    }
  }

  async function resolver() {
    if (!id) return;
    await marcarResuelto(id);
    await cargar();
  }

  async function confirmar(s: Sugerencia) {
    if (!reporte) return;
    const buscoId = reporte.estadoPublicacion === 'busco' ? reporte.id : s.reporte.id;
    const encontreId = reporte.estadoPublicacion === 'encontre' ? reporte.id : s.reporte.id;
    await confirmarConexion(buscoId, encontreId);
    await cargar();
  }

  async function descartar(s: Sugerencia) {
    if (!reporte) return;
    const buscoId = reporte.estadoPublicacion === 'busco' ? reporte.id : s.reporte.id;
    const encontreId = reporte.estadoPublicacion === 'encontre' ? reporte.id : s.reporte.id;
    await descartarConexion(buscoId, encontreId);
    setSugerencias((prev) => prev.filter((x) => x.reporte.id !== s.reporte.id));
  }

  if (cargando && !reporte) {
    return <p className="py-16 text-center text-sm text-muted">Cargando reporte…</p>;
  }
  if (!reporte) {
    return <p className="py-16 text-center text-sm text-muted">No encontramos este reporte.</p>;
  }

  const foto = reporte.fotos?.[fotoActiva];

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6 md:pb-12">
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        <BadgePublicacion estado={reporte.estadoPublicacion} />
        <BadgeTipo tipo={reporte.tipo} />
        <BadgeCaso estado={reporte.estadoCaso} />
      </div>

      {reporte.fotos?.length > 0 && (
        <div className="mb-4">
          <div className="mb-2 aspect-video overflow-hidden rounded border border-line bg-line">
            <img src={urlFoto(foto!.url)} alt={reporte.nombre} className="h-full w-full object-cover" />
          </div>
          {reporte.fotos.length > 1 && (
            <div className="flex gap-2">
              {reporte.fotos.map((f, i) => (
                <button
                  key={f.id}
                  onClick={() => setFotoActiva(i)}
                  className={`h-14 w-14 overflow-hidden rounded border-2 ${i === fotoActiva ? 'border-primary' : 'border-transparent'}`}
                >
                  <img src={urlFoto(f.url)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <h1 className="text-2xl font-extrabold text-ink">{reporte.nombre}</h1>
      {reporte.descripcion && <p className="mt-1 text-muted">{reporte.descripcion}</p>}
      {reporte.senasParticulares && (
        <p className="mt-2 text-sm">
          <span className="font-semibold">Señas particulares: </span>
          {reporte.senasParticulares}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-sm text-muted">
        {reporte.ubicacionTexto && <span>📍 {reporte.ubicacionTexto}</span>}
        {reporte.fechaEvento && <span>🗓 {formatearFechaHora(reporte.fechaEvento)}</span>}
      </div>

      {reporte.ubicacionLat !== null && reporte.ubicacionLng !== null && (
        <div className="mt-4">
          <MapaReportes
            reportes={[reporte]}
            centro={[reporte.ubicacionLat, reporte.ubicacionLng]}
            altura="220px"
          />
        </div>
      )}

      <div className="card mt-4">
        <p className="label">Contacto</p>
        <p className="font-semibold text-ink">{reporte.reportanteNombre}</p>
        {reporte.reportanteRelacion && <p className="text-sm text-muted">{reporte.reportanteRelacion}</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          {reporte.reportanteTelefono && (
            <a href={`tel:${reporte.reportanteTelefono}`} className="btn-outline text-sm">
              📞 {reporte.reportanteTelefono}
            </a>
          )}
          {reporte.reportanteEmail && (
            <a href={`mailto:${reporte.reportanteEmail}`} className="btn-outline text-sm">
              ✉ {reporte.reportanteEmail}
            </a>
          )}
        </div>
      </div>

      {reporte.estadoCaso === 'activo' && sugerencias.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-2 text-lg font-bold text-ink">Posibles coincidencias</h2>
          <p className="mb-3 text-sm text-muted">
            Ordenadas por cercanía, fecha y similitud de la descripción. Confirma solo si estás
            seguro de que se trata del mismo caso.
          </p>
          <div className="space-y-3">
            {sugerencias.map((s) => (
              <div key={s.reporte.id} className="card">
                <div className="flex gap-3">
                  {s.reporte.fotos?.[0] && (
                    <img
                      src={urlFoto(s.reporte.fotos[0].url)}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-ink">{s.reporte.nombre}</p>
                    <p className="truncate text-sm text-muted">{s.reporte.descripcion}</p>
                    <div className="mt-1 flex flex-wrap gap-x-3 font-mono text-xs text-muted">
                      <span>coincidencia {Math.round(s.score * 100)}%</span>
                      {s.distanciaKm !== null && <span>{s.distanciaKm} km</span>}
                      {s.diferenciaDias !== null && <span>{s.diferenciaDias} días de diferencia</span>}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => confirmar(s)} className="btn-primary flex-1 text-sm">
                    Es la misma persona/cosa
                  </button>
                  <button onClick={() => descartar(s)} className="btn-outline flex-1 text-sm">
                    No es
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">Actualizaciones</h2>
          {reporte.estadoCaso === 'activo' && (
            <button onClick={resolver} className="text-sm font-semibold text-resuelto underline">
              Marcar como resuelto
            </button>
          )}
        </div>

        <form onSubmit={enviarNota} className="card mb-4 space-y-2">
          <input
            className="input"
            placeholder="Tu nombre"
            value={autorNombre}
            onChange={(e) => setAutorNombre(e.target.value)}
          />
          <textarea
            className="input min-h-16"
            placeholder="Ej: Lo vi cerca a la iglesia el martes en la tarde…"
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
          />
          <button type="submit" className="btn-primary" disabled={enviandoNota}>
            {enviandoNota ? 'Enviando…' : 'Agregar actualización'}
          </button>
        </form>

        <div className="space-y-3">
          {reporte.actualizaciones?.length ? (
            reporte.actualizaciones.map((a) => (
              <div key={a.id} className="border-l-2 border-primary pl-3">
                <p className="text-sm">{a.mensaje}</p>
                <p className="mt-0.5 font-mono text-xs text-muted">
                  {a.autorNombre} · {formatearFechaHora(a.createdAt)}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted">Aún no hay actualizaciones.</p>
          )}
        </div>
      </div>
    </div>
  );
}
