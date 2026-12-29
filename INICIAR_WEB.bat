@echo off
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
    py -3 launch_web.py
    if errorlevel 1 pause
    exit /b
)
where python >nul 2>nul
if not errorlevel 1 (
    python launch_web.py
    if errorlevel 1 pause
    exit /b
)
echo INSTALA PYTHON 3 PARA USAR ESTE INICIADOR.
echo TAMBIEN PUEDES ABRIR https://mrtronch.github.io/GlitchSlices/
pause
