from __future__ import annotations

import unicodedata
from datetime import date, datetime


def fold(value: str | None) -> str:
    text = unicodedata.normalize("NFD", value or "")
    text = "".join(char for char in text if not unicodedata.combining(char))
    return text.casefold().strip()


def parse_date(value: str) -> date:
    return date.fromisoformat(value)


def age_from(birth: str, today: date | None = None) -> int | None:
    try:
        born = parse_date(birth)
    except ValueError:
        return None
    today = today or date.today()
    years = today.year - born.year - ((today.month, today.day) < (born.month, born.day))
    return years if years >= 0 else None


def now_iso() -> str:
    return datetime.now().astimezone().isoformat(timespec="seconds")


def clip(text: str, size: int = 180) -> str:
    clean = " ".join((text or "").split())
    if len(clean) <= size:
        return clean
    return clean[: size - 1].rstrip() + "…"
