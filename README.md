# Reencuentro

Aplicación para reportar y buscar **personas, mascotas y bienes materiales**
desaparecidos o encontrados tras el terremoto del 10 de agosto de 2026 en
Colombia. Inspirada en herramientas como Google Person Finder: sin cuentas,
sin fricción, pensada para usarse desde un celular en medio de una emergencia.

> **Probado de punta a punta**: este prototipo fue compilado y ejecutado
> contra una base de datos MySQL real durante su construcción (creación de
> reportes con fotos EXIF reales, detección automática de GPS/fecha,
> algoritmo de coincidencias, confirmación de match, bitácora y estadísticas).
> No es solo código sin probar.

## ¿Qué hace?

- Cualquiera puede publicar, **sin registrarse**, que **busca** a alguien/algo
  o que **encontró** a alguien/algo (persona, mascota o bien).
- Al subir una foto, el backend lee sus **metadatos EXIF** y extrae la
  ubicación GPS y la fecha de captura automáticamente. Si la foto no trae esos
  datos (muy común en fotos reenviadas por WhatsApp), se ofrece geolocalización
  del navegador o un campo de texto libre — mínima intervención del usuario.
- El sistema **sugiere coincidencias automáticamente**: cuando alguien reporta
  algo "encontrado", cruza ese reporte contra los "se busca" del mismo tipo,
  ordenando por cercanía geográfica, proximidad de fecha y similitud del texto.
- Cualquiera puede **confirmar** una coincidencia (cierra ambos casos como
  resueltos) o **descartarla** (deja de sugerirse).
- Cada reporte tiene una **bitácora de actualizaciones** ("lo vi en...",
  "confirmado sano y salvo") al estilo Google Person Finder.
- Mapa interactivo y panel de estadísticas en vivo (activos / resueltos).

## Stack

- **Backend**: Node.js + [NestJS](https://nestjs.com/) + [TypeORM](https://typeorm.io/) + MySQL
- **Frontend**: React + Vite + TypeScript + Tailwind CSS + Leaflet (mapas)
- Extracción EXIF con [`exifr`](https://www.npmjs.com/package/exifr)

## Estructura

```
reencuentro/
├── backend/          # API NestJS
│   ├── src/
│   │   ├── entities/       # Reporte, Foto, Actualizacion, Conexion
│   │   ├── reportes/       # CRUD de reportes + extracción EXIF
│   │   ├── conexiones/     # Algoritmo de sugerencia de coincidencias
│   │   └── common/         # Enums y utilidades (Haversine, similitud de texto)
│   └── uploads/       # Fotos subidas (se sirven en /uploads/*)
├── frontend/         # App React
│   └── src/
│       ├── pages/          # Home, CrearReporte, Reportes, ReporteDetalle, Mapa
│       ├── components/     # ReporteCard, FormFoto, MapaReportes, FiltrosBar...
│       └── api/            # Cliente HTTP
└── docker-compose.yml # MySQL listo para desarrollo
```

## Cómo correrlo (ruta rápida, sin Docker)

Pensado para correr directo contra un MySQL que ya tengas instalado —
en tu PC (Windows/Mac/Linux) o en un VPS. No usa Docker.

### 1. Crea la base de datos (una sola vez)

```
mysql -u root -p < database/setup.sql
```

Con XAMPP, más fácil aún: abre phpMyAdmin, pestaña **SQL**, pega el
contenido de `database/setup.sql` (es una sola línea) y dale a Continuar.

Esto solo crea la base `reencuentro` — no crea usuarios ni toca tablas de
privilegios, así que no choca con la corrupción de Aria que a veces trae
MariaDB/XAMPP. El backend se conecta por defecto como `root` (el usuario
que XAMPP ya trae sin contraseña). Si prefieres un usuario dedicado
(recomendado para VPS/producción), usa `database/usuario-dedicado.sql` — ver
los comentarios de ese archivo.

### 2. Instala todo con un solo script

**Windows** — doble clic en `instalar.bat`, o desde cmd:
```
instalar.bat
```

**Linux/macOS/VPS**:
```bash
./instalar.sh
```

Cualquiera de los dos crea `backend/.env` y `frontend/.env` (a partir de
sus `.env.example`, ya con las credenciales que coinciden con
`database/setup.sql`) e instala las dependencias de ambos proyectos.
Si ya tienes esos `.env`, el script no los toca — puedes correrlo de nuevo
sin miedo a pisar configuración que hayas ajustado a mano.

### 3. Arranca backend y frontend (dos terminales)

```bash
cd backend && npm run start:dev    # http://localhost:3000
```
```bash
cd frontend && npm run dev         # http://localhost:5173
```

Abre `http://localhost:5173` y ya puedes crear reportes desde el navegador.
Las tablas se crean solas en el primer arranque del backend (`DB_SYNC=true`
en `.env`, pensado para desarrollo — cambia a `false` si migras a
migraciones formales de TypeORM más adelante).

### ¿Prefieres Docker?

`docker-compose.yml` sigue en el repo por si en algún momento te sirve
(levanta un MySQL limpio en un contenedor), pero no es necesario para nada
de lo anterior — la ruta de arriba no depende de él.

## Despliegue en el VPS (más adelante)

Cuando quieras ponerlo en `dfpalacios.cloud` junto a `personalwebsite` y
`rifaNavidad`, el patrón es el mismo que ya usaste para la rifa: build del
frontend servido por Nginx bajo una subruta con `alias`, proxy de
`/proyectos/reencuentro/api/` hacia el backend NestJS corriendo solo en
`127.0.0.1` vía `systemd` (equivalente al servicio `rifa-backend` que ya
tienes). El backend necesitaría `VITE_API_URL`/`CORS_ORIGIN` ajustados a la
subruta real, igual que hiciste con `REACT_APP_API_URL` en la rifa.

## Decisiones de diseño que vale la pena que conozcas

- **Sin autenticación en el MVP.** En una emergencia, pedirle a alguien que
  cree una cuenta antes de reportar a un familiar desaparecido es fricción
  que cuesta tiempo. Cada reporte lleva el nombre/teléfono/correo de quien
  reporta directamente. Es la misma filosofía de Google Person Finder.
  Añadir moderación/autenticación de organizaciones (Cruz Roja, Defensa Civil,
  alcaldías) es el siguiente paso natural si esto escala.
- **El EXIF del servidor manda sobre el del cliente.** El frontend también
  lee el EXIF localmente (con la librería `exifr` en el navegador) pero solo
  para mostrarle al usuario una vista previa ("📍 detectamos la ubicación").
  La extracción que realmente se guarda ocurre en el backend sobre el archivo
  real recibido, que es la fuente de verdad.
- **El matching es determinístico y explicable, no un modelo de caja negra.**
  El score combina distancia (Haversine), cercanía de fechas y superposición
  de palabras clave con pesos fijos (40/25/35). Es deliberadamente simple:
  en un prototipo de vidas humanas, es preferible un criterio que se pueda
  auditar y ajustar a ojo, a una "IA" que nadie pueda explicar por qué
  sugirió o no sugirió una coincidencia.
- **`synchronize: true` en TypeORM es solo para este prototipo.** Para
  producción real se debe migrar a migraciones versionadas de TypeORM.

## Ideas para seguir construyendo (roadmap)

- [ ] Notificaciones (SMS/WhatsApp vía Twilio) cuando aparece una coincidencia sugerida
- [ ] Panel para organizaciones verificadas (Cruz Roja, UNGRD, alcaldías) con moderación
- [ ] Reconocimiento facial opcional para reforzar el score de coincidencia (con consentimiento explícito)
- [ ] Modo offline / PWA para zonas con conectividad intermitente
- [ ] Exportar reportes activos a PDF/CSV para brigadas en terreno sin internet
- [ ] Internacionalización si se reutiliza para otros desastres/países

## Nota

Este proyecto se construyó como respuesta rápida al terremoto de magnitud 7.4
del 10 de agosto de 2026 en Colombia. Si lo despliegas para uso real, prioriza
la precisión y la privacidad de los datos de contacto por encima de cualquier
otra mejora.
