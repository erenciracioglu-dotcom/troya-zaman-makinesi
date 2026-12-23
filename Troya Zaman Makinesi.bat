@echo off
chcp 65001 >nul
title Troya Zaman Makinesi
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  node araclar\sunucu.mjs --ac
  goto son
)
set "PY=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
if not exist "%PY%" set "PY=py"
start "" /min cmd /c "ping -n 3 127.0.0.1 >nul & start http://127.0.0.1:8787/"
"%PY%" -m http.server 8787 --bind 127.0.0.1
:son
echo.
echo Sunucu kapandi.
pause
