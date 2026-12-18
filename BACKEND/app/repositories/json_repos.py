from __future__ import annotations

from app.repositories.store import JsonStore


class JsonCollection:
    collection = ""

    def __init__(self, store: JsonStore) -> None:
        self.store = store

    def list(self) -> list[dict]:
        return list(self.store.read()[self.collection])

    def get(self, record_id: str) -> dict | None:
        return next((item for item in self.list() if item.get("id") == record_id), None)

    def add(self, record: dict) -> dict:
        def mutate(data: dict) -> None:
            data[self.collection].append(record)

        self.store.update(mutate)
        return record

    def save(self, record_id: str, record: dict) -> dict | None:
        found = False

        def mutate(data: dict) -> None:
            nonlocal found
            items = data[self.collection]
            for index, item in enumerate(items):
                if item.get("id") == record_id:
                    items[index] = record
                    found = True
                    return

        self.store.update(mutate)
        return record if found else None

    def remove(self, record_id: str) -> bool:
        removed = False

        def mutate(data: dict) -> None:
            nonlocal removed
            items = data[self.collection]
            kept = [item for item in items if item.get("id") != record_id]
            removed = len(kept) != len(items)
            data[self.collection] = kept

        self.store.update(mutate)
        return removed


class JsonProfessionalRepository(JsonCollection):
    collection = "professionals"


class JsonCategoryRepository(JsonCollection):
    collection = "categories"


class JsonReviewRepository(JsonCollection):
    collection = "reviews"


class JsonClientRepository(JsonCollection):
    collection = "clients"


class JsonElderlyRepository(JsonCollection):
    collection = "elderly"

    def list_for_client(self, client_id: str) -> list[dict]:
        return [item for item in self.list() if item.get("client_id") == client_id]


class JsonJobRepository(JsonCollection):
    collection = "jobs"


class JsonFavoriteRepository(JsonCollection):
    collection = "favorites"

    def list_for_client(self, client_id: str) -> list[dict]:
        return [item for item in self.list() if item.get("client_id") == client_id]

    def find(self, client_id: str, professional_id: str) -> dict | None:
        return next(
            (
                item
                for item in self.list()
                if item.get("client_id") == client_id and item.get("professional_id") == professional_id
            ),
            None,
        )

    def remove(self, client_id: str, professional_id: str) -> bool:
        removed = False

        def mutate(data: dict) -> None:
            nonlocal removed
            items = data["favorites"]
            kept = [
                item
                for item in items
                if not (item.get("client_id") == client_id and item.get("professional_id") == professional_id)
            ]
            removed = len(kept) != len(items)
            data["favorites"] = kept

        self.store.update(mutate)
        return removed
