-- Unico paso obligatorio para desarrollo local: crear la base de datos.
-- No crea usuarios ni toca privilegios, asi que nunca choca con
-- corrupcion de las tablas de sistema (mysql.db / mysql.tables_priv)
-- que a veces trae MariaDB/XAMPP (error #1030 "Aria checksum").
--
-- Como correrlo:
--   XAMPP: abre phpMyAdmin (http://localhost/phpmyadmin), pestana SQL,
--       pega esta linea y dale a Continuar/Go.
--   MySQL Server standalone (cmd, dentro de database/):
--       mysql -u root -p < setup.sql
--   Linux/VPS:
--       sudo mysql < setup.sql          (si usa auth_socket)
--       mysql -u root -p < setup.sql    (si root ya tiene contrasena)

CREATE DATABASE IF NOT EXISTS reencuentro CHARACTER SET utf8mb4;

-- Con esto ya basta para desarrollo local: backend/.env.example viene
-- configurado para conectarse como 'root' (el usuario que XAMPP ya
-- trae con todos los privilegios y, por defecto, sin contrasena).
--
-- ¿Quieres un usuario dedicado en vez de root? (recomendado para VPS /
-- produccion, o si tu MySQL local ya tiene contrasena en root y varias
-- otras bases que prefieres aislar). Usa database/usuario-dedicado.sql
-- en vez de/ademas de este archivo, y ajusta backend/.env acorde.
