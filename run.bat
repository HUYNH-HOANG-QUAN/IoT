@echo off
setlocal
cd /d "%~dp0"
if not defined FANFLOW_PORT set "FANFLOW_PORT=8080"
docker compose version >nul 2>&1
if errorlevel 1 (
  echo Install Docker Desktop with Docker Compose first.
  goto failed
)
docker info >nul 2>&1
if errorlevel 1 (
  echo Starting Docker Desktop...
  docker desktop start --timeout 120
  if errorlevel 1 goto failed
)
echo Starting FanFlow...
docker compose up -d --build --wait
if errorlevel 1 goto failed
echo FanFlow is ready at http://localhost:%FANFLOW_PORT%/
if not defined FANFLOW_NO_BROWSER start "" "http://localhost:%FANFLOW_PORT%/"
exit /b 0
:failed
echo Check Docker Desktop, your network and port %FANFLOW_PORT%.
pause
exit /b 1
