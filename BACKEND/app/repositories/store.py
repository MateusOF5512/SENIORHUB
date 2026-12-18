from __future__ import annotations

import json
import os
import threading
from copy import deepcopy
from pathlib import Path
from typing import Callable

EMPTY: dict = {
    "clients": [],
    "elderly": [],
    "professionals": [],
    "categories": [],
    "jobs": [],
    "favorites": [],
    "reviews": [],
}


class JsonStore:
    """Documento JSON com trava no processo e troca atômica do arquivo."""

    def __init__(self, path: Path) -> None:
        self.path = path
        self._lock = threading.RLock()
        self._data = self._load()

    def _load(self) -> dict:
        if not self.path.exists():
            return deepcopy(EMPTY)
        raw = json.loads(self.path.read_text(encoding="utf-8"))
        data = deepcopy(EMPTY)
        if isinstance(raw, dict):
            for key in EMPTY:
                value = raw.get(key, [])
                data[key] = value if isinstance(value, list) else []
        return data

    def read(self) -> dict:
        with self._lock:
            return deepcopy(self._data)

    def update(self, mutator: Callable[[dict], None]) -> None:
        with self._lock:
            mutator(self._data)
            self._flush()

    def _flush(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.path.with_suffix(self.path.suffix + ".tmp")
        tmp.write_text(json.dumps(self._data, ensure_ascii=False, indent=2), encoding="utf-8")
        os.replace(tmp, self.path)
