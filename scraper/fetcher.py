"""Hot topic fetcher — multi-source aggregation with dedup."""
import re
import asyncio
import httpx
from bs4 import BeautifulSoup

# Platform display configs
PLATFORM_CONFIG = {
    "weibo":      {"name": "微博热搜", "color": "#ff6b6b"},
    "zhihu":      {"name": "知乎热榜", "color": "#0066cc"},
    "douyin":     {"name": "抖音热搜", "color": "#00c853"},
    "baidu":      {"name": "百度热搜", "color": "#3388ff"},
    "rmrb":       {"name": "人民日报", "color": "#e60012"},
    "xhs":        {"name": "新华社", "color": "#c41230"},
    "gmw":        {"name": "光明网", "color": "#1e90ff"},
    "byt":        {"name": "半月谈", "color": "#ff8c00"},
    "cyol":       {"name": "中国青年报", "color": "#2e8b57"},
    "gqtzy":      {"name": "共青团中央", "color": "#ff4444"},
}

# WeChat Official Accounts to track via Sogou
WECHAT_ACCOUNTS = {
    "rmrb":  "人民日报",
    "xhs":   "新华社",
    "gmw":   "光明网",
    "byt":   "半月谈",
    "cyol":  "中国青年报",
    "gqtzy": "共青团中央",
}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml",
    "Accept-Language": "zh-CN,zh;q=0.9",
}


async def fetch_weibo(client: httpx.AsyncClient) -> list[dict]:
    """Fetch hot topics from Weibo hot search API."""
    try:
        resp = await client.get(
            "https://weibo.com/ajax/side/hotSearch",
            timeout=15.0,
            headers={**HEADERS, "Referer": "https://weibo.com/"},
        )
        resp.raise_for_status()
        data = resp.json()
        realtime = data.get("data", {}).get("realtime", [])
        items = []
        for item in realtime:
            word = item.get("word", "").strip()
            if word and not item.get("flag", 0):
                items.append({
                    "title": word,
                    "platform": "weibo",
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
        cards = soup.select(".category-wrap_iQLoo") or soup.select('[class*="category-wrap"]')
        for card in cards:
            title_el = (
                card.select_one('[class*="title"]')
                or card.select_one(".c-single-text-ellipsis")
                or card.select_one("a")
            )
            if not title_el:
                continue
            text = title_el.get_text(strip=True)
            text = re.sub(r"^\d+", "", text).strip()
            if text and len(text) >= 2:
                items.append({"title": text, "platform": "baidu"})
        return items
    except Exception as e:
        print(f"[baidu] Error: {e}")
        return []


def _extract_article_date(text: str) -> str:
    """Extract a date string (YYYY-MM-DD) from article snippet text. Returns '' if not found."""
    import re
    from datetime import date, timedelta
    # Match full date: "2026年06月21日"
    m = re.search(r"(\d{4})年(\d{1,2})月(\d{1,2})日", text)
    if m:
        return f"{int(m.group(1)):04d}-{int(m.group(2)):02d}-{int(m.group(3)):02d}"
    # Relative dates
    today = date.today()
    if re.search(r"今天", text):
        return today.isoformat()
    if re.search(r"昨天", text):
        return (today - timedelta(days=1)).isoformat()
    m = re.search(r"(\d+)天前", text)
    if m:
        return (today - timedelta(days=int(m.group(1)))).isoformat()
    if re.search(r"\d+小时前|\d+分钟前", text):
        return today.isoformat()
    return ""


def _in_date_range(article_date: str, start_date: str, end_date: str) -> bool:
    """Check if article_date (YYYY-MM-DD) is within [start_date, end_date]."""
    if not article_date or not start_date or not end_date:
        return True  # can't filter, keep it
    return start_date <= article_date <= end_date


async def fetch_zhihu(client: httpx.AsyncClient) -> list[dict]:
    """Fetch hot topics from Zhihu hot list API (public, no auth needed)."""
    try:
        resp = await client.get(
            "https://api.zhihu.com/topstory/hot-list?limit=50",
            timeout=15.0,
            headers={**HEADERS, "Referer": "https://www.zhihu.com/hot"},
        )
        resp.raise_for_status()
        data = resp.json()
        items = []
        for item in data.get("data", []):
            target = item.get("target", {})
            title = target.get("title", "").strip()
            if not title:
                title = target.get("title_area", {}).get("text", "").strip()
            if title:
                items.append({"title": title, "platform": "zhihu"})
        return items
    except Exception as e:
        print(f"[zhihu] Error: {e}")
        return []


async def fetch_douyin(client: httpx.AsyncClient) -> list[dict]:
    """Fetch hot topics from Douyin hot search API (public, no auth needed)."""
    try:
        resp = await client.get(
            "https://www.iesdouyin.com/web/api/v2/hotsearch/billboard/word/",
            timeout=15.0,
            headers={**HEADERS, "Referer": "https://www.douyin.com/"},
        )
        resp.raise_for_status()
        data = resp.json()
        items = []
        for item in data.get("word_list", []):
            word = item.get("word", "").strip()
            if word:
                items.append({"title": word, "platform": "douyin"})
        return items
    except Exception as e:
        print(f"[douyin] Error: {e}")
        return []


async def fetch_wechat_account(client: httpx.AsyncClient, platform_key: str, account_name: str,
                                start_date: str = "", end_date: str = "") -> list[dict]:
    """Fetch recent articles from a WeChat Official Account via Sogou search.
    Filters by date range if start_date/end_date provided (format: YYYY-MM-DD)."""
    try:
        url = f"https://weixin.sogou.com/weixin?type=2&query={account_name}&ie=utf8"
        resp = await client.get(url, timeout=15.0)
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "html.parser")
        items = []

        for li in soup.select(".news-list li") or soup.select("li"):
            title_el = li.select_one("h3 a") or li.select_one("a")
            if not title_el:
                continue
            title = title_el.get_text(strip=True)
            if not title or len(title) < 5 or title in ("首页", "下一页", "上一页"):
                continue

            # Extract date from the snippet and filter by range
            full_text = li.get_text(" ", strip=True)
            article_date = _extract_article_date(full_text)
            if not _in_date_range(article_date, start_date, end_date):
                continue

            items.append({
                "title": title,
                "platform": platform_key,
            })
        return items[:10]
    except Exception as e:
        print(f"[wechat:{platform_key}] Error: {e}")
        return []


async def fetch_all_aggregated(start_date: str = "", end_date: str = "", timeout: float = 30.0) -> list[dict]:
    """Fetch hot topics from all available platforms."""
    async with httpx.AsyncClient(headers=HEADERS) as client:
        tasks = [fetch_weibo(client), fetch_zhihu(client), fetch_douyin(client), fetch_baidu(client)]
        tasks += [fetch_wechat_account(client, k, v, start_date, end_date) for k, v in WECHAT_ACCOUNTS.items()]
        results = await asyncio.gather(*tasks, return_exceptions=True)

    platform_keys = ["weibo", "zhihu", "douyin", "baidu"] + list(WECHAT_ACCOUNTS.keys())
    all_items = []
    for platform, result in zip(platform_keys, results):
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
    return len(set(na) & set(nb)) / len(set(na) | set(nb))


def merge_and_dedup(raw_items: list[dict], similarity_threshold: float = 0.45) -> list[dict]:
    """Merge duplicate topics across platforms, compute overlap weight."""
    clusters: list[dict] = []

    for item in raw_items:
        matched = False
        for cluster in clusters:
            if _title_similarity(item["title"], cluster["title"]) >= similarity_threshold:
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

    # Sort: cross-platform items first, then single-source items
    result.sort(key=lambda x: (-x["source_count"], x["title"]))
    return result


async def fetch_hotspots(start_date: str, end_date: str) -> dict:
    """Main entry: fetch hotspots, returning two separate groups."""
    raw_items = await fetch_all_aggregated(start_date, end_date)
    merged = merge_and_dedup(raw_items)

    # Split into social (weibo/baidu) and wechat groups
    WECHAT_KEYS = set(WECHAT_ACCOUNTS.keys())
    social_items = [m for m in merged if not any(p in WECHAT_KEYS for p in m["platforms"])]
    wechat_items = [m for m in merged if any(p in WECHAT_KEYS for p in m["platforms"])]

    # Social: sort by overlap, take top 50
    social_items.sort(key=lambda x: (-x["source_count"], x["title"]))
    social_items = social_items[:50]

    # WeChat: take top 6 per account, sort by account order
    wechat_sorted = []
    for key, name in WECHAT_ACCOUNTS.items():
        account_items = [w for w in wechat_items if key in w["platforms"]][:6]
        wechat_sorted.extend(account_items)

    return {
        "status": "ok",
        "social": {
            "label": "🔥 微博 · 知乎 · 抖音 · 百度热榜",
            "total": len(social_items),
            "topics": social_items,
        },
        "wechat": {
            "label": "📰 官方公众号",
            "total": len(wechat_sorted),
            "topics": wechat_sorted,
        },
        "note": "社会热点来自微博+知乎+抖音+百度（仅实时数据，不支持历史查询）；公众号文章已按日期过滤",
    }
