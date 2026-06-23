"""JARVIS Hot Topic Assistant — FastAPI main application."""
import json
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, Form, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from database import init_db, save_fetch_result, save_generation_result, get_fetch_history, get_fetch_by_date_range
from scraper.fetcher import fetch_hotspots
from ai.deepseek import generate_topics, get_backend_info, chat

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
        # Check local database first for cached historical data
        cached = get_fetch_by_date_range(start_date, end_date)
        if cached and cached.get("cached"):
            # Re-split cached flat list into groups
            WECHAT_KEYS = {"rmrb", "xhs", "gmw", "byt", "cyol", "gqtzy"}
            social = [t for t in cached["topics"] if not any(p in WECHAT_KEYS for p in t.get("platforms", []))]
            wechat = [t for t in cached["topics"] if any(p in WECHAT_KEYS for p in t.get("platforms", []))]
            return {
                "status": "ok",
                "social": {"label": "🔥 微博 · 知乎 · 抖音 · 百度热榜", "total": len(social), "topics": social},
                "wechat": {"label": "📰 官方公众号", "total": len(wechat), "topics": wechat},
                "note": "📦 来自本地缓存的历史数据",
            }

        # No cache — fetch live
        result = await fetch_hotspots(start_date, end_date)
        total = result["social"]["total"] + result["wechat"]["total"]
        if total == 0:
            return {
                "status": "error",
                "message": "该日期范围暂无数据。各平台热搜榜通常仅显示当日数据，建议选择近期日期。"
            }
        # Save to history (combine both groups)
        all_topics = result["social"]["topics"] + result["wechat"]["topics"]
        save_fetch_result(start_date, end_date, all_topics)
        return result
    except Exception as e:
        return {"status": "error", "message": f"数据抓取失败: {str(e)}。请稍后重试。"}


@app.post("/api/generate")
async def api_generate(request: Request):
    """Generate debate topics from selected hotspots."""
    try:
        body = await request.json()
        selected = body.get("selected_topics", [])
        model = body.get("model", "")
    except Exception:
        return {"status": "error", "message": "请求格式无效"}

    if not selected:
        return {"status": "error", "message": "请至少选择1个热点"}

    if len(selected) > 10:
        return {"status": "error", "message": "最多选择10个热点"}

    try:
        generated = generate_topics(selected, model=model)
        save_generation_result(selected, generated)
        info = get_backend_info()
        return {
            "status": "ok",
            "topics": generated,
            "backend": info,
        }
    except json.JSONDecodeError:
        return {"status": "error", "message": "AI 返回格式异常，请重试"}
    except Exception as e:
        error_msg = str(e)
        if "Connection refused" in error_msg or "Connection error" in error_msg:
            return {
                "status": "error",
                "message": "无法连接本地 Ollama。请确保已安装并启动 Ollama。\n下载地址: https://ollama.com\n安装后运行: ollama pull qwen2.5:7b"
            }
        if "API key" in error_msg.lower() or "authentication" in error_msg.lower():
            return {"status": "error", "message": "DeepSeek API Key 无效或已过期，请检查配置。也可以不填 Key，安装 Ollama 免费使用。"}
        return {"status": "error", "message": f"话题生成失败: {error_msg}。请稍后重试。"}


@app.post("/api/chat")
async def api_chat(request: Request):
    """Chat with JARVIS."""
    try:
        body = await request.json()
        message = body.get("message", "")
        model = body.get("model", "")
    except Exception:
        return {"status": "error", "message": "请求格式无效"}

    if not message.strip():
        return {"status": "error", "message": "请输入消息"}

    try:
        reply = chat(message, model=model)
        return {"status": "ok", "reply": reply}
    except Exception as e:
        error_msg = str(e)
        if "Connection refused" in error_msg or "Connection error" in error_msg:
            return {"status": "error", "message": "JARVIS 暂时无法回应，请确保 Ollama 正在运行"}
        return {"status": "error", "message": f"JARVIS: {error_msg}"}


@app.get("/api/search-image")
async def search_image(q: str = ""):
    """Search Bing images for a query, return first image URL."""
    import httpx
    if not q:
        return {"status": "error", "message": "no query"}
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(
                "https://www.bing.com/images/search",
                params={"q": q, "first": "1"},
                headers={"User-Agent": "Mozilla/5.0"}
            )
            import re
            # Extract first image URL from Bing image search HTML
            match = re.search(r'murl&quot;:&quot;(https?://[^&]+\.(?:jpg|jpeg|png|webp))', r.text)
            if match:
                return {"status": "ok", "url": match.group(1)}
            # Try alternate pattern
            match = re.search(r'imgurl&quot;:&quot;(https?://[^&]+\.(?:jpg|jpeg|png|webp))', r.text)
            if match:
                return {"status": "ok", "url": match.group(1)}
            return {"status": "error", "message": "no image found"}
    except Exception as e:
        return {"status": "error", "message": str(e)}


@app.get("/api/bing-photo")
async def bing_photo():
    """Proxy Bing daily wallpaper to avoid CORS."""
    import httpx
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get("https://www.bing.com/HPImageArchive.aspx?format=js&idx=0&n=1")
            data = r.json()
            url = "https://www.bing.com" + data["images"][0]["url"]
            return {"status": "ok", "url": url}
    except Exception as e:
        return {"status": "error", "message": str(e)}


@app.get("/topics", response_class=HTMLResponse)
async def topics_page(request: Request):
    """Topic results page — client-side rendering from sessionStorage."""
    return templates.TemplateResponse("topics.html", {"request": request})


@app.get("/api/history")
async def api_history():
    """Return recent fetch history."""
    rows = get_fetch_history(limit=10)
    return {"status": "ok", "history": rows}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
