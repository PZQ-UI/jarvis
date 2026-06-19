"""JARVIS Hot Topic Assistant — FastAPI main application."""
import json
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, Form, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from database import init_db, save_fetch_result, save_generation_result
from scraper.fetcher import fetch_hotspots
from ai.deepseek import generate_topics

# Load environment
load_dotenv()

# Init
BASE_DIR = Path(__file__).parent
init_db()

app = FastAPI(title="JARVIS Hot Topic Assistant", version="1.0.0")
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))


@app.get("/", response_class=HTMLResponse)
async def index(request: Request):
    """Main page with greeting, date picker, and hotspot list."""
    return templates.TemplateResponse("index.html", {
        "request": request,
        "greeting": "局外人，我是您的专属小助手贾维斯，您可以叫我JARVIS，请问有什么吩咐？",
    })


@app.post("/api/fetch")
async def api_fetch(request: Request):
    """Fetch hot topics for a date range."""
    try:
        body = await request.json()
        start_date = body.get("start_date", "")
        end_date = body.get("end_date", "")
    except Exception:
        # Fallback to form data
        form = await request.form()
        start_date = form.get("start_date", "")
        end_date = form.get("end_date", "")

    if not start_date or not end_date:
        return {"status": "error", "message": "请选择起始日期和结束日期"}

    try:
        result = await fetch_hotspots(start_date, end_date)
        if result["total"] == 0:
            return {
                "status": "error",
                "message": "该日期范围暂无数据。各平台热搜榜通常仅显示当日数据，建议选择近期日期。"
            }
        # Save to history
        save_fetch_result(start_date, end_date, result["topics"])
        return result
    except Exception as e:
        return {"status": "error", "message": f"数据抓取失败: {str(e)}。请稍后重试。"}


@app.post("/api/generate")
async def api_generate(request: Request):
    """Generate debate topics from selected hotspots."""
    try:
        body = await request.json()
        selected = body.get("selected_topics", [])
    except Exception:
        return {"status": "error", "message": "请求格式无效"}

    if not selected:
        return {"status": "error", "message": "请至少选择1个热点"}

    if len(selected) > 10:
        return {"status": "error", "message": "最多选择10个热点"}

    if not os.getenv("DEEPSEEK_API_KEY"):
        return {"status": "error", "message": "DeepSeek API Key 未配置，请在 .env 文件中设置 DEEPSEEK_API_KEY"}

    try:
        generated = generate_topics(selected)
        save_generation_result(selected, generated)
        return {"status": "ok", "topics": generated}
    except json.JSONDecodeError:
        return {"status": "error", "message": "AI 返回格式异常，请重试"}
    except Exception as e:
        error_msg = str(e)
        if "API key" in error_msg.lower() or "authentication" in error_msg.lower():
            return {"status": "error", "message": "DeepSeek API Key 无效或已过期，请检查配置"}
        return {"status": "error", "message": f"话题生成失败: {error_msg}。请稍后重试。"}


@app.get("/topics", response_class=HTMLResponse)
async def topics_page(request: Request):
    """Topic results page — client-side rendering from sessionStorage."""
    return templates.TemplateResponse("topics.html", {"request": request})


@app.get("/api/history")
async def api_history():
    """Return recent fetch history."""
    from database import get_fetch_history
    rows = get_fetch_history(limit=10)
    return {"status": "ok", "history": rows}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
