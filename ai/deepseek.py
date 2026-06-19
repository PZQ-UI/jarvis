"""AI client for generating debate topics — supports DeepSeek API and local Ollama."""
from __future__ import annotations

import json
import os
import re
import time


# ---- Backend detection ----

def _get_backend() -> tuple[str, str, str]:
    """Detect which AI backend to use.

    Returns: (backend_name, api_key, base_url, model)
    - DeepSeek if DEEPSEEK_API_KEY is set
    - Ollama if available locally
    """
    deepseek_key = os.getenv("DEEPSEEK_API_KEY", "").strip()
    if deepseek_key and deepseek_key != "sk-your-deepseek-api-key":
        return (
            "deepseek",
            deepseek_key,
            os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com/v1"),
            "deepseek-chat",
        )

    # Fallback to Ollama
    ollama_host = os.getenv("OLLAMA_HOST", "http://localhost:11434/v1")
    return (
        "ollama",
        "ollama",  # Ollama doesn't require a real API key
        ollama_host,
        os.getenv("OLLAMA_MODEL", "qwen2.5:7b"),
    )


# ---- System Prompt ----

SYSTEM_PROMPT = """你是一位资深的话题策划专家，擅长根据新闻热点设计引人参与的热议话题。

你的任务：根据用户提供的每个热点，生成一个适合大众讨论的热议话题。

严格要求：
1. 为每个热点生成一个话题，以问句结尾
2. 每个话题包含：话题标题（问句）、话题背景与简介（约100字）、两个相互对立的选项
3. 两个选项各不超过4个字，且字数必须相同
4. 话题内容必须积极正面，不包含负面信息、不引战、不涉及敏感话题
5. 话题要能引发大众参与兴趣，让人愿意投票和讨论

输出格式（JSON数组）：
[
  {
    "title": "话题问句标题",
    "background": "约100字的话题背景与简介，介绍热点来龙去脉，引出讨论点",
    "option_a": "选项A（≤4字）",
    "option_b": "选项B（≤4字，与A字数相同）"
  }
]

直接返回JSON数组，不要包含任何其他文字。"""


# ---- Topic Generation ----

def generate_topics(hotspots: list[dict], model: str = "") -> list[dict]:
    """Generate debate topics from selected hotspots.

    Auto-detects backend: DeepSeek API (if key set) or local Ollama (free).

    Args:
        hotspots: List of selected hotspot dicts with 'title' and 'platform_display'.
        model: Optional model override (e.g. 'qwen2.5:7b', 'deepseek-r1:8b').

    Returns:
        List of generated topic dicts with title, background, option_a, option_b.
    """
    if not hotspots:
        return []

    from openai import APIStatusError, APITimeoutError, APIConnectionError, RateLimitError
    from openai import OpenAI

    backend, api_key, base_url, default_model = _get_backend()
    model = model or default_model

    client = OpenAI(api_key=api_key, base_url=base_url)

    hotspot_texts = []
    for i, h in enumerate(hotspots, 1):
        sources = "、".join(h.get("platform_display", []))
        hotspot_texts.append(f"{i}. {h['title']}（来源：{sources}）")

    user_message = "请为以下热点生成热议话题：\n\n" + "\n".join(hotspot_texts)

    last_error = None
    for attempt in range(2):
        try:
            response = client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_message},
                ],
                temperature=0.8,
                max_tokens=4096,
            )
            break
        except (RateLimitError, APITimeoutError, APIConnectionError) as e:
            last_error = e
            if attempt == 0:
                time.sleep(2)
            continue
        except APIStatusError as e:
            if e.status_code >= 500:
                last_error = e
                if attempt == 0:
                    time.sleep(2)
                    continue
            raise
    else:
        raise last_error

    raw = response.choices[0].message.content.strip()
    # Robustly extract JSON from markdown code fences
    match = re.search(r"```(?:json)?\s*\n?(.*?)\n?```", raw, re.DOTALL)
    if match:
        raw = match.group(1).strip()
    topics = json.loads(raw)
    return topics


def get_backend_info() -> dict:
    """Return info about the current AI backend for display."""
    backend, api_key, base_url, model = _get_backend()
    return {
        "backend": backend,
        "model": model,
        "free": backend == "ollama",
    }
