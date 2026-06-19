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
