@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel% equ 0 (
  py -3 tools/preview.py
) else (
  python tools/preview.py
)
if errorlevel 1 (
 echo Install Python 3 or use a local web server such as VS Code Live Server.
 pause
)
