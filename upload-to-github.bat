@echo off
chcp 65001 >nul
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║           SUBIR A GITHUB + AUTO-BUILD .exe                    ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

REM Check git
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Git no instalado. Instala: https://git-scm.com
    pause
    exit /b 1
)

REM Check gh CLI (opcional pero recomendado)
gh --version >nul 2>&1
set HAS_GH=0
if %errorlevel% equ 0 set HAS_GH=1

echo [1/4] Inicializando repo git...
if not exist .git (
    git init
    git add .
    git commit -m "JARVIS Desktop v1.0.0"
    echo [OK] Repo inicializado
) else (
    echo [OK] Ya es repo git
    git add .
    git commit -m "Update: %DATE% %TIME%" 2>nul || echo [INFO] Sin cambios nuevos
)

echo.
echo [2/4] Creando tag v1.0.0...
git tag -f v1.0.0
echo [OK] Tag creado

echo.
echo [3/4] Subiendo a GitHub...
if %HAS_GH% equ 1 (
    echo [INFO] Usando GitHub CLI (gh)...
    gh repo create jarvis-desktop --public --source=. --push --force 2>nul || (
        echo [INFO] Repo ya existe, haciendo push...
        git push origin main --force
        git push origin v1.0.0 --force
    )
) else (
    echo [INFO] Sin 'gh' CLI. Sube manualmente:
    echo.
    echo   1. Ve a https://github.com/new
    echo   2. Repo name: jarvis-desktop  (Public)
    echo   3. NO marques "Add README" / .gitignore / license
    echo   4. Create repository
    echo   5. Luego ejecuta:
    echo.
    echo      git remote add origin https://github.com/TU_USUARIO/jarvis-desktop.git
    echo      git branch -M main
    echo      git push -u origin main --force
    echo      git push origin v1.0.0 --force
    echo.
    pause
)

echo.
echo [4/4] ESPERANDO BUILD...
echo.
echo GitHub Actions esta compilando tu .exe (tarda ~3 min).
echo.
echo VE A VERLO EN:
echo   https://github.com/TU_USUARIO/jarvis-desktop/actions
echo.
echo TU .exe ESTARA EN:
echo   https://github.com/TU_USUARIO/jarvis-desktop/releases/tag/v1.0.0
echo.
echo (Reemplaza TU_USUARIO con tu usuario de GitHub)
echo.
pause