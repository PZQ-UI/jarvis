@echo off
title JARVIS Hotspot Assistant

echo.
echo =====================================
echo   JARVIS Hotspot Assistant
echo =====================================
echo.

:: Check Python
python --version >nul 2>&1
if %errorlevel% equ 0 (
    set PYTHON=python
    goto :python_ok
)

py -3 --version >nul 2>&1
if %errorlevel% equ 0 (
    set PYTHON=py -3
    goto :python_ok
)

py -3.12 --version >nul 2>&1
if %errorlevel% equ 0 (
    set PYTHON=py -3.12
    goto :python_ok
)

echo [ERROR] Python not found. Please install Python 3.10+
echo Download: https://www.python.org/downloads/
echo Check "Add Python to PATH" during installation.
pause
exit /b 1

:python_ok
echo [OK] Python found

:: Check and copy .env
if not exist .env (
    echo [INFO] Creating .env from template...
    copy .env.example .env >nul
    echo [INFO] .env created. Edit it to add your DeepSeek API Key.
)

:: Install deps
echo.
echo [INFO] Checking dependencies...
%PYTHON% -c "import fastapi, dotenv" >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Installing dependencies, please wait...
    %PYTHON% -m pip install -r requirements.txt --no-cache-dir --disable-pip-version-check
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install dependencies.
        echo Try running: %PYTHON% -m pip install -r requirements.txt
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed
) else (
    echo [OK] Dependencies ready
)

:: Start server
echo.
echo =====================================
echo   Server starting...
echo   Open: http://localhost:8000
echo   Press Ctrl+C to stop
echo =====================================
echo.

start "" http://localhost:8000
%PYTHON% main.py

pause
