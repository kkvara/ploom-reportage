@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Installa prima le dipendenze con npm ci.
  pause
  exit /b 1
)
echo Report Assistant - apri l'indirizzo mostrato nel browser.
if not exist dist\index.html (
  call npm.cmd run build
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
call npm.cmd run preview
