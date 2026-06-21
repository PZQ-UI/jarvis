"""SQLite database for storing hot topics and generation history."""
import sqlite3
import json
import logging
from datetime import datetime
from pathlib import Path

DB_DIR = Path(__file__).parent / "data"
DB_PATH = DB_DIR / "jarvis.db"

# Ensure the data directory exists once at module load time
DB_DIR.mkdir(parents=True, exist_ok=True)


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_connection()
    try:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS fetch_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                start_date TEXT NOT NULL,
                end_date TEXT NOT NULL,
                total_count INTEGER NOT NULL,
                topics_json TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS generation_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                selected_topics_json TEXT NOT NULL,
                generated_topics_json TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            )
        """)
        conn.commit()
    finally:
        conn.close()


def save_fetch_result(start_date: str, end_date: str, topics: list[dict]) -> int:
    init_db()  # safety: ensure tables exist
    conn = get_connection()
    try:
        cursor = conn.execute(
            "INSERT INTO fetch_history (start_date, end_date, total_count, topics_json) VALUES (?, ?, ?, ?)",
            (start_date, end_date, len(topics), json.dumps(topics, ensure_ascii=False))
        )
        conn.commit()
        row_id = cursor.lastrowid
        return row_id
    except Exception:
        logging.error("Failed to save fetch result", exc_info=True)
        raise
    finally:
        conn.close()


def save_generation_result(selected_topics: list[dict], generated_topics: list[dict]) -> int:
    init_db()  # safety: ensure tables exist
    conn = get_connection()
    try:
        cursor = conn.execute(
            "INSERT INTO generation_history (selected_topics_json, generated_topics_json) VALUES (?, ?)",
            (json.dumps(selected_topics, ensure_ascii=False),
             json.dumps(generated_topics, ensure_ascii=False))
        )
        conn.commit()
        row_id = cursor.lastrowid
        return row_id
    except Exception:
        logging.error("Failed to save generation result", exc_info=True)
        raise
    finally:
        conn.close()


def get_fetch_history(limit: int = 20) -> list[dict]:
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT * FROM fetch_history ORDER BY created_at DESC LIMIT ?", (limit,)
        ).fetchall()
        return [dict(r) for r in rows]
    except Exception:
        logging.error("Failed to get fetch history", exc_info=True)
        raise
    finally:
        conn.close()


def get_fetch_by_date_range(start_date: str, end_date: str) -> dict | None:
    """Look up cached fetch results for a given date range.
    Returns the most recent matching result, or None if not found.
    """
    import json
    conn = get_connection()
    try:
        row = conn.execute(
            """SELECT * FROM fetch_history
               WHERE start_date = ? AND end_date = ?
               ORDER BY created_at DESC LIMIT 1""",
            (start_date, end_date)
        ).fetchone()
        if row:
            topics = json.loads(row["topics_json"])
            return {
                "status": "ok",
                "total": row["total_count"],
                "date_range": {"start": start_date, "end": end_date},
                "topics": topics,
                "cached": True,
            }
        return None
    except Exception:
        logging.error("Failed to get fetch by date range", exc_info=True)
        return None
    finally:
        conn.close()
