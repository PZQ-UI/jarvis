"""Hot topic fetcher — multi-source aggregation with dedup."""
import re
import asyncio
import httpx
from bs4 import BeautifulSoup

# Platform display configs
PLATFORM_CONFIG = {
    "weibo":    {"name": "微博", "color": "#ff6b6b", "domain": "weibo.com"},
    "zhihu":    {"name": "知乎", "color": "#0066cc", "domain": "zhihu.com"},
    "baidu":    {"name": "百度", "color": "#3388ff", "domain": "baidu.com"},
}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "application/json, text/plain, */*",
    "Referer": "https://weibo.com/",
}


async def fetch_weibo(client: httpx.AsyncClient) -> list[dict]:
    """Fetch hot topics from Weibo hot search API."""
    try:
        resp = await client.get(
            "https://weibo.com/ajax/side/hotSearch",
            timeout=15.0,
        )
        resp.raise_for_status()
        data = resp.json()
        if not data.get("ok", False) and data.get("data") is None:
            return []

        realtime = data.get("data", {}).get("realtime", [])
        items = []
        for item in realtime:
            word = item.get("word", "").strip()
            if word and not item.get("flag", 0):
                items.append({
                    "title": word,
                    "platform": "weibo",
                    "url": f"https://s.weibo.com/weibo?q={word}",
                })
        return items
    except Exception as e:
        print(f"[weibo] Error: {e}")
        return []


async def fetch_baidu(client: httpx.AsyncClient) -> list[dict]:
    """Fetch hot topics from Baidu hot search page."""
    try:
        resp = await client.get(
            "https://top.baidu.com/board?tab=realtime",
            timeout=15.0,
        )
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "html.parser")
        items = []

        # Primary selector for Baidu hot list items
        cards = soup.select(".category-wrap_iQLoo")
        if not cards:
            cards = soup.select('[class*="category-wrap"]')

        for card in cards:
            # Find the title text
            title_el = (
                card.select_one('[class*="title"]')
                or card.select_one(".c-single-text-ellipsis")
                or card.select_one("a")
            )
            if not title_el:
                continue

            text = title_el.get_text(strip=True)
            # Remove leading numeric hot index
            text = re.sub(r"^\d+", "", text)
            text = text.strip()
            if text and len(text) >= 2:
                items.append({
                    "title": text,
                    "platform": "baidu",
                    "url": "",
                })
        return items
    except Exception as e:
        print(f"[baidu] Error: {e}")
        return []


async def fetch_zhihu(client: httpx.AsyncClient) -> list[dict]:
    """Fetch hot topics from Zhihu hot list page."""
    try:
        headers = {**HEADERS, "Referer": "https://www.zhihu.com/"}
        resp = await client.get(
            "https://www.zhihu.com/hot",
            timeout=15.0,
            headers=headers,
            follow_redirects=True,
        )
        resp.raise_for_status()

        # Try to extract initial data from the page
        import json
        match = re.search(r'"hotList":(\[.+?\])', resp.text)
        if match:
            hot_list = json.loads(match.group(1))
            items = []
            for item in hot_list:
                target = item.get("target", {})
                title = target.get("title", "").strip()
                if title:
                    items.append({
                        "title": title,
                        "platform": "zhihu",
                        "url": target.get("url", ""),
                    })
            return items

        # Fallback: parse HTML
        soup = BeautifulSoup(resp.text, "html.parser")
        items = []
        for card in soup.select(".HotList-item"):
            title_el = card.select_one('[class*="title"]') or card.select_one("h2")
            if title_el:
                text = title_el.get_text(strip=True)
                if text:
                    items.append({
                        "title": text,
                        "platform": "zhihu",
                        "url": "",
                    })
        return items
    except Exception as e:
        print(f"[zhihu] Error: {e}")
        return []


async def fetch_all_aggregated(timeout: float = 30.0) -> list[dict]:
    """Fetch hot topics from all available platforms."""
    async with httpx.AsyncClient(headers=HEADERS) as client:
        tasks = [
            fetch_weibo(client),
            fetch_baidu(client),
            fetch_zhihu(client),
        ]
        results = await asyncio.gather(*tasks, return_exceptions=True)

    platforms = list(PLATFORM_CONFIG.keys())
    all_items = []
    for platform, result in zip(platforms, results):
        if isinstance(result, list):
            all_items.extend(result)
            print(f"[scraper] {PLATFORM_CONFIG[platform]['name']}: {len(result)} items")
        else:
            print(f"[scraper] Error fetching {platform}: {result}")

    return all_items


def _normalize_title(title: str) -> str:
    """Normalize title for similarity comparison."""
    text = re.sub(r"[#＃\s]+", "", title)
    text = re.sub(r"[【】\[\]「」『』]", "", text)
    text = re.sub(r"[\U0001F300-\U0001FAFF]", "", text, flags=re.UNICODE)
    return text.strip().lower()


def _title_similarity(a: str, b: str) -> float:
    """Calculate simple character overlap similarity between two titles."""
    na = _normalize_title(a)
    nb = _normalize_title(b)
    if not na or not nb:
        return 0.0
    set_a = set(na)
    set_b = set(nb)
    intersection = len(set_a & set_b)
    union = len(set_a | set_b)
    return intersection / union if union > 0 else 0.0


def merge_and_dedup(raw_items: list[dict], similarity_threshold: float = 0.45) -> list[dict]:
    """Merge duplicate topics across platforms, compute overlap weight."""
    clusters: list[dict] = []

    for item in raw_items:
        matched = False
        for cluster in clusters:
            sim = _title_similarity(item["title"], cluster["title"])
            if sim >= similarity_threshold:
                if item["platform"] not in cluster["platforms"]:
                    cluster["platforms"].append(item["platform"])
                cluster["items"].append(item)
                if len(item["title"]) < len(cluster["title"]):
                    cluster["title"] = item["title"]
                matched = True
                break
        if not matched:
            clusters.append({
                "title": item["title"],
                "platforms": [item["platform"]],
                "items": [item],
            })

    total_platforms = len(PLATFORM_CONFIG)
    result = []
    for c in clusters:
        overlap = len(c["platforms"]) / total_platforms
        result.append({
            "title": c["title"],
            "platforms": c["platforms"],
            "platform_display": [PLATFORM_CONFIG[p]["name"] for p in c["platforms"]],
            "platform_colors": [PLATFORM_CONFIG[p]["color"] for p in c["platforms"]],
            "overlap_ratio": round(overlap, 2),
            "overlap_percent": int(overlap * 100),
            "source_count": len(c["platforms"]),
        })

    result.sort(key=lambda x: -x["source_count"])
    return result


async def fetch_hotspots(start_date: str, end_date: str) -> dict:
    """Main entry: fetch hotspots for a date range, merge and return top 20-40.

    Note: start_date/end_date are stored for future historical lookup.
    Hot search platforms typically only provide current/live rankings.
    """
    raw_items = await fetch_all_aggregated()
    merged = merge_and_dedup(raw_items)

    if len(merged) > 40:
        merged = merged[:40]

    return {
        "status": "ok",
        "total": len(merged),
        "date_range": {"start": start_date, "end": end_date},
        "topics": merged,
        "note": "数据来源：微博热搜、百度热搜、知乎热榜。抖音/小红书/公众号需应用内访问，暂不支持直接抓取。" if not raw_items else "数据来源：微博热搜、百度热搜、知乎热榜。抖音/小红书/公众号需应用内访问，暂不支持直接抓取。",
    }
