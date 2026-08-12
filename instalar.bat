@echo off
setlocal

echo ===================================
echo   Instalando Reencuentro (local)
echo ===================================
echo.

if not exist backend\.env (
    copy backend\.env.example backend\.env >nul
    echo [OK] Creado backend\.env
) else (
    echo [i] backend\.env ya existe, no se toco
)

if not exist frontend\.env (
    copy frontend\.env.example frontend\.env >nul
    echo [OK] Creado frontend\.env
) else (
    echo [i] frontend\.env ya existe, no se toco
)

echo.
echo Instalando dependencias del backend...
cd backend
call npm install
cd ..

echo.
echo Instalando dependencias del frontend...
cd frontend
call npm install
cd ..

echo.
echo ===================================
echo   Listo. Antes de arrancar:
echo ===================================
echo 1. Crea la base de datos (una sola vez):
echo    mysql -u root -p ^< database\setup.sql
echo.
echo 2. Arranca el backend (en esta terminal o una nueva):
echo    cd backend ^&^& npm run start:dev
echo.
echo 3. Arranca el frontend (en OTRA terminal):
echo    cd frontend ^&^& npm run dev
echo.
echo 4. Abre http://localhost:5173 en el navegador
echo ===================================
pause
