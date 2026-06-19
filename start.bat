@echo off
chcp 65001 >nul
title JARVIS 热点助手

echo.
echo =====================================
echo   🤖 JARVIS 热点助手
echo =====================================
echo.
echo 正在检查环境...

:: Check if Python is available
python --version >nul 2>&1
if %errorlevel% neq 0 (
    py -3 --version >nul 2>&1
    if %errorlevel% neq 0 (
        echo [错误] 未找到 Python，请先安装 Python 3.10+
        echo 下载地址：https://www.python.org/downloads/
        echo 安装时请勾选 "Add Python to PATH"
        pause
        exit /b 1
    )
    set PYTHON=py -3
) else (
    set PYTHON=python
)

echo [OK] Python 已就绪

:: Check if .env exists
if not exist .env (
    echo [提示] 未检测到 .env 配置文件
    copy .env.example .env >nul
    echo [提示] 已创建 .env 文件，请用记事本打开填入 DeepSeek API Key
    echo         没有 Key 也可以抓取热点，但无法生成话题
    echo.
)

:: Install dependencies if not installed
%PYTHON% -c "import fastapi" >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo 正在安装依赖包（首次运行需要 1-2 分钟）...
    %PYTHON% -m pip install -r requirements.txt -q
    echo [OK] 依赖安装完成
)

echo.
echo =====================================
echo   启动服务器...
echo   浏览器打开 ↓
echo   http://localhost:8000
echo =====================================
echo.
echo 按 Ctrl+C 可以停止服务器
echo.

:: Wait a moment then open browser
start "" http://localhost:8000

%PYTHON% main.py

pause
