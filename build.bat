@echo off
chcp 65001 >nul
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    JARVIS Desktop Builder                     ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no encontrado. Instala Node.js 18+ desde https://nodejs.org
    pause
    exit /b 1
)

echo [INFO] Node.js version:
node --version

REM Check npm
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm no encontrado.
    pause
    exit /b 1
)

echo.
echo [1/4] Instalando dependencias...
npm install
if %errorlevel% neq 0 (
    echo [ERROR] Fallo al instalar dependencias
    pause
    exit /b 1
)

echo.
echo [2/4] Verificando icon.ico...
if not exist assets\icon.ico (
    echo [WARN] assets/icon.ico no encontrado (usando placeholder)
    echo [WARN] Convierte assets/icon.svg a .ico con tamaños 16,32,48,64,128,256
    echo [WARN] Online: https://convertio.co/svg-ico/
) else (
    echo [OK] icon.ico encontrado
)

echo.
echo [3/4] Compilando instalador NSIS...
npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Fallo en build NSIS
    pause
    exit /b 1
)

echo.
echo [4/4] Compilando versión portable...
npm run build:portable
if %errorlevel% neq 0 (
    echo [WARN] Fallo en build portable (el instalador NSIS sí funcionó)
)

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                        BUILD COMPLETADO                        ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo Archivos generados en: dist\
echo.
dir dist\ /b
echo.
echo Para instalar: dist\JARVIS Setup 1.0.0.exe
echo Portable:      dist\JARVIS-1.0.0-portable.exe
echo.
pause