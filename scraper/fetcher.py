"""Hot topic fetcher — aggregation API + direct parsing with dedup."""
import re
import asyncio
import httpx
from bs4 import BeautifulSoup

# Platform display configs
PLATFORM_CONFIG = {
    "weibo":    {"name": "微博", "color": "#ff6b6b", "domain": "weibo.com"},
    "douyin":   {"name": "抖音", "color": "#00c853", "domain": "douyin.com"},
    "xiaohongshu": {"name": "小红书", "color": "#ff2442", "domain": "xiaohongshu.com"},
    "zhihu":    {"name": "知乎", "color": "#0066cc", "domain": "zhihu.com"},
    "weixin":   {"name": "公众号", "color": "#ff6600", "domain": "mp.weixin.qq.com"},
}

# Tophub platform mapping
TOPHUB_PLATFORM_IDS = {
    "weibo": "KqndgxeLl9",
    "douyin": "8oKkgnge6W",
    "xiaohongshu": "nRO16gkRQP",
    "zhihu": "mproPCPT0q",
    "weixin": "2qLoGowaqR",
}

async def fetch_from_tophub(client: httpx.AsyncClient, platform: str, timeout: float = 15.0) -> list[dict]:
    """Fetch hot topics from tophub.today for a given platform."""
    platform_id = TOPHUB_PLATFORM_IDS.get(platform)
    if not platform_id:
        return []

    url = f"https://tophub.today/n/{platform_id}"
    try:
        resp = await client.get(url, timeout=timeout)
        resp.raise_for_status()
        return _parse_tophub_html(resp.text, platform)
    except (httpx.HTTPError, asyncio.TimeoutError) as e:
        print(f"[tophub] Failed to fetch {platform}: {e}")
        return []


def _parse_tophub_html(html: str, platform: str) -> list[dict]:
    """Parse tophub.today HTML table to extract hot topic items."""
    soup = BeautifulSoup(html, "html.parser")
    items = []
    rows = soup.select("table.table tbody tr")
    for row in rows:
        link = row.select_one("td a")
        if link:
            title = link.get_text(strip=True)
            if title:
                items.append({
                    "title": title,
                    "platform": platform,
                    "url": link.get("href", ""),
                })
    return items


async def fetch_all_aggregated(timeout: float = 30.0) -> list[dict]:
    """Fetch hot topics from all platforms via tophub.today."""
    async with httpx.AsyncClient(
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
    ) as client:
        platforms = list(PLATFORM_CONFIG.keys())
        tasks = [fetch_from_tophub(client, p, timeout) for p in platforms]
        results = await asyncio.gather(*tasks, return_exceptions=True)

    all_items = []
    for platform, result in zip(platforms, results):
        if isinstance(result, list):
            all_items.extend(result)
        else:
            print(f"[scraper] Error fetching {platform}: {result}")

    return all_items


def _normalize_title(title: str) -> str:
    """Normalize title for similarity comparison."""
    text = re.sub(r"[#＃\s]+", "", title)
    text = re.sub(r"[【】\[\]「」『』]", "", text)
    text = re.sub(r"[\U0001F300-\U0001FAFF]", "", text, flags=re.UNICODE)  # remove emojis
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
    clusters: list[dict] = []  # {title, platforms: list[str], items: list}

    for item in raw_items:
        matched = False
        for cluster in clusters:
            sim = _title_similarity(item["title"], cluster["title"])
            if sim >= similarity_threshold:
                if item["platform"] not in cluster["platforms"]:
                    cluster["platforms"].append(item["platform"])
                cluster["items"].append(item)
                # Keep the shorter title as canonical (usually cleaner)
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

    Note: start_date/end_date are currently stored for future historical lookup.
    Most data sources only provide current/live rankings.
    """
    raw_items = await fetch_all_aggregated()
    merged = merge_and_dedup(raw_items)

    if len(merged) > 40:
        merged = merged[:40]
    elif len(merged) < 20:
        pass  # return whatever we have

    return {
        "status": "ok",
        "total": len(merged),
        "date_range": {"start": start_date, "end": end_date},
        "topics": merged,
        "note": "Data aggregated from tophub.today. Historical data may be limited." if not raw_items else None,
    }
