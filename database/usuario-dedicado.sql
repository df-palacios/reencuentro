-- OPCIONAL: usuario aislado para Reencuentro, en vez de usar 'root'.
-- Recomendado para VPS/produccion o si tu MySQL local ya tiene otras
-- bases importantes que prefieres no exponer con el mismo usuario.
--
-- Nota: en algunas instalaciones de MariaDB/XAMPP con las tablas de
-- sistema corruptas, el GRANT de aqui abajo puede fallar con el error
-- #1030 "Aria checksum" aunque la base ya exista. Si eso pasa y no
-- quieres reparar MariaDB, usa 'root' en backend/.env en su lugar
-- (ver database/setup.sql) -- funciona igual de bien para desarrollo
-- local.

CREATE USER IF NOT EXISTS 'reencuentro'@'localhost'
  IDENTIFIED BY 'reencuentro';

GRANT ALL PRIVILEGES ON reencuentro.* TO 'reencuentro'@'localhost';

FLUSH PRIVILEGES;

-- Si usas este usuario, en backend/.env pon:
--   DB_USERNAME=reencuentro
--   DB_PASSWORD=reencuentro
-- ('reencuentro' como contrasena es solo para pruebas locales; en un
-- VPS expuesto a internet cambiala por algo mas fuerte).
