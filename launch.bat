@echo off
title Citrus House 3D Planner
cd /d "%~dp0"

if not exist "dist\index.html" (
  echo Building Citrus House 3D Planner...
  call npm run build
  if errorlevel 1 (
    echo Build failed.
    pause
    exit /b 1
  )
)

echo Starting Citrus House 3D Planner at http://127.0.0.1:4173/ ...
echo Close this window to stop the server.
call npm run preview -- --port 4173 --host 127.0.0.1 --open
