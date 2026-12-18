from __future__ import annotations

from uuid import uuid4

from app.core.errors import ApiError
from app.repositories.protocols import (
    ClientRepository,
    ElderlyRepository,
    FavoriteRepository,
    JobRepository,
    ReadRepository,
)
from app.services.catalog import CatalogService, public_elderly, validate_past_date
from app.services.textutil import age_from, clip, fold, now_iso, parse_date


class AccountService:
    def __init__(
        self,
        clients: ClientRepository,
        elderly: ElderlyRepository,
        jobs: JobRepository,
        favorites: FavoriteRepository,
        catalog: CatalogService,
    ) -> None:
        self.clients = clients
        self.elderly = elderly
        self.jobs = jobs
        self.favorites = favorites
        self.catalog = catalog

    def list_clients(self) -> list[dict]:
        people = self.clients.list()
        people.sort(key=lambda item: fold(item["name"]))
        return [{"id": item["id"], "name": item["name"], "city": item["city"], "state": item["state"]} for item in people]

    def get_client(self, client_id: str) -> dict:
        client = self._require_client(client_id)
        return self._client_out(client)

    def create_client(self, payload: dict) -> dict:
        email = payload["email"].casefold()
        if any(item["email"].casefold() == email for item in self.clients.list()):
            raise ApiError(409, "conflict", "Já existe uma conta demonstrativa com este e-mail.")
        record = {
            **payload,
            "state": payload["state"].upper(),
            "id": str(uuid4()),
            "created_at": now_iso(),
        }
        self.clients.add(record)
        return self._client_out(record)

    def update_client(self, client_id: str, payload: dict) -> dict:
        current = self._require_client(client_id)
        email = payload["email"].casefold()
        for item in self.clients.list():
            if item["id"] != client_id and item["email"].casefold() == email:
                raise ApiError(409, "conflict", "Já existe uma conta demonstrativa com este e-mail.")
        record = {**current, **payload, "state": payload["state"].upper()}
        saved = self.clients.save(client_id, record)
        if saved is None:
            raise ApiError(404, "not_found", "Cliente não encontrado.")
        return self._client_out(saved)

    def dashboard(self, client_id: str) -> dict:
        self._require_client(client_id)
        elderly = self.elderly.list_for_client(client_id)
        jobs = [job for job in self.jobs.list() if job.get("client_id") == client_id]
        favorites = self.favorites.list_for_client(client_id)
        activity = []
        for person in elderly:
            activity.append(
                {"type": "familiar", "label": f"Cadastro de {person['full_name'].split()[0]}", "at": person["created_at"]}
            )
        for job in jobs:
            activity.append({"type": "vaga", "label": job["title"], "at": job.get("updated_at") or job["created_at"]})
        for favorite in favorites:
            pro = self.catalog.professionals.get(favorite["professional_id"])
            name = pro["name"] if pro else "Profissional"
            activity.append({"type": "favorito", "label": f"Favorito: {name}", "at": favorite["created_at"]})
        activity.sort(key=lambda item: item["at"], reverse=True)
        return {
            "elderly_count": len(elderly),
            "jobs_count": len(jobs),
            "open_jobs_count": sum(1 for job in jobs if job.get("status") == "aberta"),
            "favorites_count": len(favorites),
            "recent_activity": activity[:8],
        }

    def list_elderly(self, client_id: str) -> list[dict]:
        self._require_client(client_id)
        people = self.elderly.list_for_client(client_id)
        people.sort(key=lambda item: fold(item["full_name"]))
        return [self._elderly_out(item) for item in people]

    def get_elderly(self, elderly_id: str) -> dict:
        person = self.elderly.get(elderly_id)
        if person is None:
            raise ApiError(404, "not_found", "Cadastro não encontrado.")
        return self._elderly_out(person)

    def create_elderly(self, client_id: str, payload: dict) -> dict:
        self._require_client(client_id)
        validate_past_date(payload["birth_date"], "Data de nascimento")
        record = {
            **payload,
            "state": payload["state"].upper(),
            "client_id": client_id,
            "id": str(uuid4()),
            "created_at": now_iso(),
        }
        self.elderly.add(record)
        return self._elderly_out(record)

    def update_elderly(self, elderly_id: str, payload: dict) -> dict:
        current = self.elderly.get(elderly_id)
        if current is None:
            raise ApiError(404, "not_found", "Cadastro não encontrado.")
        validate_past_date(payload["birth_date"], "Data de nascimento")
        record = {**current, **payload, "state": payload["state"].upper(), "client_id": current["client_id"]}
        saved = self.elderly.save(elderly_id, record)
        if saved is None:
            raise ApiError(404, "not_found", "Cadastro não encontrado.")
        return self._elderly_out(saved)

    def delete_elderly(self, elderly_id: str) -> None:
        current = self.elderly.get(elderly_id)
        if current is None:
            raise ApiError(404, "not_found", "Cadastro não encontrado.")
        for job in self.jobs.list():
            ids = job.get("elderly_ids", [])
            if elderly_id in ids:
                updated = {**job, "elderly_ids": [item for item in ids if item != elderly_id], "updated_at": now_iso()}
                self.jobs.save(job["id"], updated)
        self.elderly.remove(elderly_id)

    def list_favorites(self, client_id: str) -> list[dict]:
        self._require_client(client_id)
        items = []
        for favorite in self.favorites.list_for_client(client_id):
            try:
                professional = self.catalog.get_professional(favorite["professional_id"])
            except ApiError:
                continue
            card = {key: professional[key] for key in professional if key in _CARD_KEYS}
            items.append(
                {
                    "id": favorite["id"],
                    "client_id": favorite["client_id"],
                    "professional_id": favorite["professional_id"],
                    "created_at": favorite["created_at"],
                    "professional": card,
                }
            )
        items.sort(key=lambda item: item["created_at"], reverse=True)
        return items

    def add_favorite(self, client_id: str, professional_id: str) -> dict:
        self._require_client(client_id)
        self.catalog.require_professional(professional_id)
        if self.favorites.find(client_id, professional_id):
            raise ApiError(409, "conflict", "Este profissional já está nos favoritos.")
        record = {
            "id": str(uuid4()),
            "client_id": client_id,
            "professional_id": professional_id,
            "created_at": now_iso(),
        }
        self.favorites.add(record)
        match = next(item for item in self.list_favorites(client_id) if item["id"] == record["id"])
        return match

    def remove_favorite(self, client_id: str, professional_id: str) -> None:
        self._require_client(client_id)
        if not self.favorites.remove(client_id, professional_id):
            raise ApiError(404, "not_found", "Favorito não encontrado.")

    def _require_client(self, client_id: str) -> dict:
        client = self.clients.get(client_id)
        if client is None:
            raise ApiError(404, "not_found", "Cliente não encontrado.")
        return client

    def _client_out(self, client: dict) -> dict:
        return {
            "id": client["id"],
            "name": client["name"],
            "email": client["email"],
            "phone": client["phone"],
            "city": client["city"],
            "state": client["state"],
            "photo_url": client.get("photo_url"),
            "created_at": client["created_at"],
        }

    def _elderly_out(self, person: dict) -> dict:
        return {
            "id": person["id"],
            "client_id": person["client_id"],
            "full_name": person["full_name"],
            "birth_date": person["birth_date"],
            "age": age_from(person.get("birth_date", "")),
            "relationship": person["relationship"],
            "city": person["city"],
            "state": person["state"],
            "address": person.get("address", ""),
            "reference_contact": person.get("reference_contact", ""),
            "notes": person.get("notes", ""),
            "mobility_aid": bool(person.get("mobility_aid")),
            "needs_companion": bool(person.get("needs_companion")),
            "special_care": bool(person.get("special_care")),
            "home_care": bool(person.get("home_care")),
            "preferences": person.get("preferences", ""),
            "created_at": person["created_at"],
        }


_CARD_KEYS = {
    "id",
    "name",
    "profession",
    "specialties",
    "category_ids",
    "city",
    "state",
    "region",
    "summary",
    "rating_avg",
    "review_count",
    "reference_price",
    "price_unit",
    "availability",
    "home_visit",
    "in_person",
    "featured",
    "demonstrative",
}


class JobService:
    def __init__(self, jobs: JobRepository, clients: ClientRepository, elderly: ElderlyRepository, categories: ReadRepository) -> None:
        self.jobs = jobs
        self.clients = clients
        self.elderly = elderly
        self.categories = categories

    def search(self, params: dict) -> dict:
        items = [self._card(job) for job in self.jobs.list() if self._matches(job, params)]
        items.sort(key=lambda job: job["created_at"], reverse=True)
        page = max(int(params.get("page") or 1), 1)
        size = min(max(int(params.get("page_size") or 12), 1), 50)
        start = (page - 1) * size
        return {"items": items[start : start + size], "total": len(items), "page": page, "page_size": size}

    def get(self, job_id: str) -> dict:
        job = self.jobs.get(job_id)
        if job is None:
            raise ApiError(404, "not_found", "Vaga não encontrada.")
        people = []
        for person in self.elderly.list():
            if person["id"] in job.get("elderly_ids", []):
                people.append(public_elderly(person))
        return {**self._card(job), **self._detail_fields(job), "elderly": people}

    def create(self, payload: dict) -> dict:
        self._validate(payload)
        now = now_iso()
        record = {**payload, "state": payload["state"].upper(), "id": str(uuid4()), "status": "aberta", "created_at": now, "updated_at": now}
        self.jobs.add(record)
        return self.get(record["id"])

    def update(self, job_id: str, payload: dict) -> dict:
        current = self.jobs.get(job_id)
        if current is None:
            raise ApiError(404, "not_found", "Vaga não encontrada.")
        if payload["client_id"] != current["client_id"]:
            raise ApiError(422, "invalid_reference", "A vaga permanece na conta que a publicou.")
        self._validate(payload)
        record = {
            **current,
            **payload,
            "state": payload["state"].upper(),
            "id": current["id"],
            "status": current["status"],
            "created_at": current["created_at"],
            "updated_at": now_iso(),
        }
        saved = self.jobs.save(job_id, record)
        if saved is None:
            raise ApiError(404, "not_found", "Vaga não encontrada.")
        return self.get(job_id)

    def set_status(self, job_id: str, status: str) -> dict:
        current = self.jobs.get(job_id)
        if current is None:
            raise ApiError(404, "not_found", "Vaga não encontrada.")
        record = {**current, "status": status, "updated_at": now_iso()}
        self.jobs.save(job_id, record)
        return self.get(job_id)

    def delete(self, job_id: str) -> None:
        if not self.jobs.remove(job_id):
            raise ApiError(404, "not_found", "Vaga não encontrada.")

    def _validate(self, payload: dict) -> None:
        if self.clients.get(payload["client_id"]) is None:
            raise ApiError(404, "not_found", "Cliente não encontrado.")
        if not any(category["id"] == payload["category_id"] for category in self.categories.list()):
            raise ApiError(422, "invalid_reference", "Categoria não encontrada.")
        try:
            parse_date(payload["start_date"])
        except ValueError as exc:
            raise ApiError(422, "validation_error", "Data de início inválida. Use AAAA-MM-DD.") from exc
        if payload["elderly_count"] < len(payload["elderly_ids"]):
            raise ApiError(422, "validation_error", "A quantidade de idosos não pode ser menor que as pessoas selecionadas.")
        if not any([payload.get("home_visit"), payload.get("in_person"), payload.get("remote_visit")]):
            raise ApiError(422, "validation_error", "Marque pelo menos uma forma de atendimento.")
        owned = {person["id"]: person for person in self.elderly.list_for_client(payload["client_id"])}
        for elderly_id in payload["elderly_ids"]:
            if elderly_id not in owned:
                raise ApiError(422, "invalid_reference", "A pessoa selecionada não está nesta conta.")

    def _matches(self, job: dict, params: dict) -> bool:
        if params.get("client_id") and job.get("client_id") != params["client_id"]:
            return False
        if params.get("category"):
            category = params["category"]
            known = next(
                (item for item in self.categories.list() if item["id"] == category or fold(item["slug"]) == fold(category)),
                None,
            )
            if known is None or job.get("category_id") != known["id"]:
                return False
        if params.get("city") and fold(params["city"]) not in fold(job.get("city", "")):
            return False
        if params.get("status") and job.get("status") != params["status"]:
            return False
        if params.get("frequency") and fold(params["frequency"]) not in fold(job.get("frequency", "")):
            return False
        attendance = params.get("attendance")
        if attendance == "domiciliar" and not job.get("home_visit"):
            return False
        if attendance == "presencial" and not job.get("in_person", not job.get("home_visit")):
            return False
        if attendance == "remoto" and not job.get("remote_visit"):
            return False
        if params.get("pay_min") is not None and job.get("estimated_value", 0) < params["pay_min"]:
            return False
        if params.get("pay_max") is not None and job.get("estimated_value", 0) > params["pay_max"]:
            return False
        if params.get("published_after") and job.get("created_at", "") < params["published_after"]:
            return False
        return True

    def _card(self, job: dict) -> dict:
        category = next((item for item in self.categories.list() if item["id"] == job.get("category_id")), None)
        return {
            "id": job["id"],
            "client_id": job["client_id"],
            "title": job["title"],
            "category_id": job.get("category_id", ""),
            "category_name": category["name"] if category else "Categoria",
            "category_group": category["group"] if category else "domestico",
            "city": job.get("city", ""),
            "state": job.get("state", ""),
            "summary": clip(job.get("description", "")),
            "professional_type": job.get("professional_type", ""),
            "frequency": job.get("frequency", ""),
            "schedule": job.get("schedule", ""),
            "estimated_value": job.get("estimated_value", 0),
            "price_unit": job.get("price_unit", "hora"),
            "created_at": job.get("created_at", ""),
            "elderly_count": job.get("elderly_count", 0),
            "status": job.get("status", "aberta"),
            "home_visit": bool(job.get("home_visit")),
            "in_person": bool(job.get("in_person", not job.get("home_visit"))),
            "remote_visit": bool(job.get("remote_visit")),
        }

    def _detail_fields(self, job: dict) -> dict:
        return {
            "specialty": job.get("specialty", ""),
            "description": job.get("description", ""),
            "address": job.get("address", ""),
            "attendance_notes": job.get("attendance_notes", ""),
            "weekdays": job.get("weekdays", []),
            "workload": job.get("workload", ""),
            "start_date": job.get("start_date", ""),
            "duration": job.get("duration", ""),
            "payment_method": job.get("payment_method", ""),
            "requirements": job.get("requirements", ""),
            "benefits": job.get("benefits", ""),
            "updated_at": job.get("updated_at", job.get("created_at", "")),
        }
