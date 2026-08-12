import { useState } from 'react';

interface Coords {
  lat: number;
  lng: number;
}

export function useGeolocation() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function solicitar(): Promise<Coords | null> {
    setCargando(true);
    setError(null);
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setError('Este navegador no soporta geolocalización.');
        setCargando(false);
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setCoords(c);
          setCargando(false);
          resolve(c);
        },
        (err) => {
          setError(
            err.code === err.PERMISSION_DENIED
              ? 'Permiso de ubicación denegado.'
              : 'No se pudo obtener la ubicación.',
          );
          setCargando(false);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 8000 },
      );
    });
  }

  return { coords, cargando, error, solicitar };
}
