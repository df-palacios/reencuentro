// De donde salio el dato de fecha/ubicacion: metadatos EXIF de la foto,
// geolocalizacion del navegador, o texto escrito a mano por el usuario
export enum FuenteDato {
  EXIF = 'exif',
  GEOLOCALIZACION = 'geolocalizacion',
  MANUAL = 'manual',
}
