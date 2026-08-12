import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { Reporte } from '../types';
import { urlFoto } from '../api/client';

// Iconos por defecto de Leaflet no cargan bien con bundlers; los reemplazamos
// por marcadores de color segun el estado de publicacion.
function icono(color: string) {
  return L.divIcon({
    className: '',
    html: `<div style="background:${color};width:16px;height:16px;border-radius:50%;border:2px solid white;box-shadow:0 0 0 1px rgba(0,0,0,.25)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

const ICONO_BUSCO = icono('#C2540A');
const ICONO_ENCONTRE = icono('#1B4B66');

// Centro por defecto: eje cafetero / Chocó, zona mas afectada por el sismo
const CENTRO_DEFECTO: [number, number] = [4.95, -75.9];

export function MapaReportes({
  reportes,
  centro,
  altura = '420px',
}: {
  reportes: Reporte[];
  centro?: [number, number];
  altura?: string;
}) {
  const conUbicacion = reportes.filter(
    (r) => r.ubicacionLat !== null && r.ubicacionLng !== null,
  );

  return (
    <div style={{ height: altura }} className="overflow-hidden rounded border border-line">
      <MapContainer
        center={centro ?? CENTRO_DEFECTO}
        zoom={centro ? 12 : 7}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {conUbicacion.map((r) => (
          <Marker
            key={r.id}
            position={[r.ubicacionLat as number, r.ubicacionLng as number]}
            icon={r.estadoPublicacion === 'busco' ? ICONO_BUSCO : ICONO_ENCONTRE}
          >
            <Popup>
              <div className="w-40">
                {r.fotos?.[0] && (
                  <img
                    src={urlFoto(r.fotos[0].url)}
                    alt=""
                    className="mb-1 h-20 w-full rounded object-cover"
                  />
                )}
                <p className="text-sm font-bold">{r.nombre}</p>
                <Link to={`/reportes/${r.id}`} className="text-xs text-primary underline">
                  Ver reporte
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
