@echo off
cd /d "%~dp0"
echo Installing packages (first time takes a minute)...
call npm install
if errorlevel 1 (
  echo.
  echo Install failed. Make sure Node.js is installed from https://nodejs.org
  pause
  exit /b 1
)
echo Starting the demo...
call npm run dev -- --open
pause
