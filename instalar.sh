#!/bin/bash
set -e

echo "==================================="
echo "  Instalando Reencuentro (local)"
echo "==================================="
echo

if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  echo "[OK] Creado backend/.env"
else
  echo "[i] backend/.env ya existe, no se toco"
fi

if [ ! -f frontend/.env ]; then
  cp frontend/.env.example frontend/.env
  echo "[OK] Creado frontend/.env"
else
  echo "[i] frontend/.env ya existe, no se toco"
fi

echo
echo "Instalando dependencias del backend..."
(cd backend && npm install)

echo
echo "Instalando dependencias del frontend..."
(cd frontend && npm install)

echo
echo "==================================="
echo "  Listo. Antes de arrancar:"
echo "==================================="
echo "1. Crea la base de datos (una sola vez):"
echo "   sudo mysql < database/setup.sql        # si usa auth_socket"
echo "   mysql -u root -p < database/setup.sql   # si root ya tiene contrasena"
echo
echo "2. Arranca el backend (en esta terminal o una nueva):"
echo "   cd backend && npm run start:dev"
echo
echo "3. Arranca el frontend (en OTRA terminal):"
echo "   cd frontend && npm run dev"
echo
echo "4. Abre http://localhost:5173 en el navegador"
echo "==================================="
