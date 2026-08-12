import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormFoto, FotoSeleccionada } from '../components/FormFoto';
import { useGeolocation } from '../hooks/useGeolocation';
import { crearReporte } from '../api/reportes';
import { EstadoPublicacion, TipoReporte } from '../types';

const RELACIONES = ['Familiar', 'Amigo/a', 'Testigo', 'Rescatista', 'Autoridad', 'Otro'];

export function CrearReporte() {
  const navigate = useNavigate();
  const geo = useGeolocation();

  const [estadoPublicacion, setEstadoPublicacion] = useState<EstadoPublicacion>('busco');
  const [tipo, setTipo] = useState<TipoReporte>('persona');
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [senas, setSenas] = useState('');
  const [fotos, setFotos] = useState<FotoSeleccionada[]>([]);
  const [ubicacionTexto, setUbicacionTexto] = useState('');
  const [fechaEvento, setFechaEvento] = useState('');
  const [ubicacionManual, setUbicacionManual] = useState<{ lat: number; lng: number } | null>(null);

  const [reportanteNombre, setReportanteNombre] = useState('');
  const [reportanteTelefono, setReportanteTelefono] = useState('');
  const [reportanteEmail, setReportanteEmail] = useState('');
  const [reportanteRelacion, setReportanteRelacion] = useState('');

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const algunaFotoConGps = fotos.some((f) => f.tieneUbicacionExif);

  async function usarUbicacionActual() {
    const c = await geo.solicitar();
    if (c) setUbicacionManual(c);
  }

  async function manejarSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!nombre.trim() || !reportanteNombre.trim()) {
      setError('Completa al menos el nombre/descripción y tus datos de contacto.');
      return;
    }

    setEnviando(true);
    try {
      const fd = new FormData();
      fd.append('tipo', tipo);
      fd.append('estadoPublicacion', estadoPublicacion);
      fd.append('nombre', nombre);
      if (descripcion) fd.append('descripcion', descripcion);
      if (senas) fd.append('senasParticulares', senas);
      if (ubicacionTexto) fd.append('ubicacionTexto', ubicacionTexto);
      if (fechaEvento) fd.append('fechaEvento', new Date(fechaEvento).toISOString());

      // Solo enviamos coordenadas manuales si el usuario uso el boton de
      // geolocalizacion; si hay fotos con EXIF, dejamos que el servidor
      // las detecte directamente del archivo (fuente mas confiable).
      if (ubicacionManual && !algunaFotoConGps) {
        fd.append('ubicacionLat', String(ubicacionManual.lat));
        fd.append('ubicacionLng', String(ubicacionManual.lng));
        fd.append('fuenteUbicacion', 'geolocalizacion');
      }

      fd.append('reportanteNombre', reportanteNombre);
      if (reportanteTelefono) fd.append('reportanteTelefono', reportanteTelefono);
      if (reportanteEmail) fd.append('reportanteEmail', reportanteEmail);
      if (reportanteRelacion) fd.append('reportanteRelacion', reportanteRelacion);

      fotos.forEach((f) => fd.append('fotos', f.archivo));

      const creado = await crearReporte(fd);
      navigate(`/reportes/${creado.id}`);
    } catch (err) {
      console.error(err);
      setError('No pudimos guardar el reporte. Verifica tu conexión e intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-6 md:pb-12">
      <h1 className="mb-1 text-2xl font-extrabold text-ink">Crear reporte</h1>
      <p className="mb-6 text-sm text-muted">
        Toma menos de un minuto. Entre más datos incluyas, más fácil será encontrar una coincidencia.
      </p>

      <form onSubmit={manejarSubmit} className="space-y-6">
        <div className="card">
          <p className="label">¿Qué estás reportando?</p>
          <div className="mb-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setEstadoPublicacion('busco')}
              className={`rounded border py-2.5 text-sm font-bold transition-colors ${
                estadoPublicacion === 'busco'
                  ? 'border-busco bg-busco-light text-busco'
                  : 'border-line text-muted'
              }`}
            >
              Busco a alguien/algo
            </button>
            <button
              type="button"
              onClick={() => setEstadoPublicacion('encontre')}
              className={`rounded border py-2.5 text-sm font-bold transition-colors ${
                estadoPublicacion === 'encontre'
                  ? 'border-encontre bg-encontre-light text-encontre'
                  : 'border-line text-muted'
              }`}
            >
              Encontré algo/a alguien
            </button>
          </div>

          <p className="label">Tipo</p>
          <div className="grid grid-cols-3 gap-2">
            {(['persona', 'mascota', 'bien'] as TipoReporte[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTipo(t)}
                className={`rounded border py-2 text-sm font-semibold capitalize transition-colors ${
                  tipo === t ? 'border-primary bg-primary-light text-primary' : 'border-line text-muted'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="card space-y-4">
          <div>
            <label className="label" htmlFor="nombre">
              {tipo === 'bien' ? 'Descripción corta del bien' : 'Nombre'}
            </label>
            <input
              id="nombre"
              className="input"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={tipo === 'persona' ? 'Ej: María Fernanda Ríos' : tipo === 'mascota' ? 'Ej: "Toby", labrador café' : 'Ej: Bicicleta Trek roja'}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="descripcion">Descripción</label>
            <textarea
              id="descripcion"
              className="input min-h-20"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Contexto adicional: dónde se le vio, en qué circunstancias, etc."
            />
          </div>
          <div>
            <label className="label" htmlFor="senas">Señas particulares</label>
            <textarea
              id="senas"
              className="input min-h-16"
              value={senas}
              onChange={(e) => setSenas(e.target.value)}
              placeholder={tipo === 'persona' ? 'Edad aproximada, estatura, ropa, cicatrices...' : 'Color, raza/marca, número de serie...'}
            />
          </div>
        </div>

        <div className="card">
          <p className="label">Fotos</p>
          <FormFoto fotos={fotos} onChange={setFotos} />
        </div>

        <div className="card space-y-4">
          <p className="label">Ubicación y fecha</p>
          {algunaFotoConGps ? (
            <p className="rounded bg-primary-light px-3 py-2 text-sm font-medium text-primary">
              📍 Usaremos la ubicación y fecha detectadas en la foto automáticamente.
            </p>
          ) : (
            <button type="button" onClick={usarUbicacionActual} className="btn-outline" disabled={geo.cargando}>
              {geo.cargando ? 'Obteniendo ubicación…' : ubicacionManual ? '✓ Ubicación actual capturada' : '📍 Usar mi ubicación actual'}
            </button>
          )}
          {geo.error && <p className="text-sm text-busco">{geo.error}</p>}

          <div>
            <label className="label" htmlFor="ubicacionTexto">Lugar (barrio, ciudad, punto de referencia)</label>
            <input
              id="ubicacionTexto"
              className="input"
              value={ubicacionTexto}
              onChange={(e) => setUbicacionTexto(e.target.value)}
              placeholder="Ej: Cerca al parque principal, Pereira"
            />
          </div>
          <div>
            <label className="label" htmlFor="fecha">
              Fecha {estadoPublicacion === 'busco' ? 'de la última vez que se vio' : 'en que se encontró'} (opcional si viene en la foto)
            </label>
            <input
              id="fecha"
              type="datetime-local"
              className="input"
              value={fechaEvento}
              onChange={(e) => setFechaEvento(e.target.value)}
            />
          </div>
        </div>

        <div className="card space-y-4">
          <p className="label">Tus datos de contacto</p>
          <div>
            <label className="label" htmlFor="reportanteNombre">Tu nombre</label>
            <input
              id="reportanteNombre"
              className="input"
              value={reportanteNombre}
              onChange={(e) => setReportanteNombre(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="reportanteTelefono">Teléfono</label>
              <input
                id="reportanteTelefono"
                className="input"
                value={reportanteTelefono}
                onChange={(e) => setReportanteTelefono(e.target.value)}
                placeholder="+57 300 000 0000"
              />
            </div>
            <div>
              <label className="label" htmlFor="reportanteEmail">Correo</label>
              <input
                id="reportanteEmail"
                type="email"
                className="input"
                value={reportanteEmail}
                onChange={(e) => setReportanteEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="relacion">Tu relación con {tipo === 'bien' ? 'el bien' : tipo === 'mascota' ? 'la mascota' : 'la persona'}</label>
            <select
              id="relacion"
              className="input"
              value={reportanteRelacion}
              onChange={(e) => setReportanteRelacion(e.target.value)}
            >
              <option value="">Selecciona una opción</option>
              {RELACIONES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="rounded bg-busco-light px-3 py-2 text-sm font-medium text-busco">{error}</p>}

        <button type="submit" className="btn-primary w-full py-3 text-base" disabled={enviando}>
          {enviando ? 'Guardando reporte…' : 'Publicar reporte'}
        </button>
      </form>
    </div>
  );
}
