@echo off
rem Запускает сайт на этом компьютере: http://localhost:8000
rem Окно сервера можно закрыть, когда закончите смотреть сайт.
chcp 65001 >nul
cd /d "%~dp0"
start "Fitness City - server" python -m http.server 8000
timeout /t 2 >nul
start "" http://localhost:8000/
