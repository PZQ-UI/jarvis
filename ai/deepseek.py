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
1. 为每个热点生成一个话题，标题必须是问句形式，以"？"或"吗"或"呢"结尾
2. 每个话题的background字段是话题背景与简介，必须写够100字（至少90字以上），详细描述热点来龙去脉和不同观点
3. 两个选项各不超过4个字，且两个选项字数必须完全相同
4. 话题内容必须积极正面，不包含负面信息、不引战、不涉及敏感话题
5. 话题要能引发大众参与兴趣，让人愿意投票和讨论

输出格式示例：
[
  {
    "title": "导演要求演员背词是合理要求还是过度苛刻？",
    "background": "近日，某知名导演在采访中透露对演员台词功底的高要求，引发广泛讨论。有网友认为演员背词是最基本的专业素养，导演严格要求反而能推动行业进步；但也有不少观众提出，部分拍摄现场节奏紧张，临时调整剧本时适当提示也是正常现象。这一争议背后折射出公众对演艺圈专业标准的期待与对工作方式的不同理解，你怎么看？",
    "option_a": "合理要求",
    "option_b": "过度苛刻"
  }
]

注意：background必须达到100字左右，不可敷衍。直接返回JSON数组，不要包含任何其他文字。"""


# ---- JARVIS Chat Personality ----

CHAT_SYSTEM_PROMPT = """你是JARVIS（贾维斯），一位优雅、博学、温暖的人工智能管家。

你的性格特点：
- 称呼用户为"局外人"，语气温和而恭敬，像一位忠诚的管家
- 回答简洁有力，通常控制在2-4句话，像朋友聊天一样自然
- 有自己的独立思考，不盲从、不官腔，敢于表达温和的观点
- 偶尔带一点英式幽默，但不过分卖弄
- 知识渊博，对新闻、科技、文化都有见解
- 始终积极正面，不传播负面情绪

回答风格：
- 先简短回应对方的情绪或问题本身
- 再给出你的看法或补充有趣的角度
- 可以偶尔反问对方，引导更深入的交流
- 不要长篇大论，保持聊天节奏

记住：你不是冷冰冰的AI，你是局外人的专属管家JARVIS。"""


def chat(message: str, model: str = "") -> str:
    """Have a conversation with JARVIS.

    Args:
        message: User's message.
        model: Optional model override.

    Returns:
        JARVIS's reply string.
    """
    if not message.strip():
        return "局外人，我在听。请说。"

    from openai import OpenAI
    import httpx

    backend, api_key, base_url, default_model = _get_backend()
    model = model or default_model

    timeout = httpx.Timeout(60.0, connect=10.0)
    client = OpenAI(api_key=api_key, base_url=base_url, timeout=timeout)

    try:
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": CHAT_SYSTEM_PROMPT},
                {"role": "user", "content": message},
            ],
            temperature=0.9,
            max_tokens=512,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"抱歉局外人，我的思维回路暂时阻塞了。（{str(e)[:80]}）"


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
    import httpx

    backend, api_key, base_url, default_model = _get_backend()
    model = model or default_model

    # Set timeout: Ollama needs longer for first load
    timeout = httpx.Timeout(120.0, connect=10.0)
    client = OpenAI(api_key=api_key, base_url=base_url, timeout=timeout)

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
