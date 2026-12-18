from __future__ import annotations

from datetime import date

from app.core.errors import ApiError
from app.repositories.protocols import ReadRepository
from app.services.textutil import age_from, clip, fold, parse_date

GROUP_ORDER = ["saude", "cuidados", "transporte", "atividades", "domestico"]


class CatalogService:
    def __init__(self, categories: ReadRepository, professionals: ReadRepository, reviews: ReadRepository) -> None:
        self.categories = categories
        self.professionals = professionals
        self.reviews = reviews

    def list_categories(self) -> list[dict]:
        professionals = self.professionals.list()
        items = []
        for category in self.categories.list():
            count = sum(1 for pro in professionals if category["id"] in pro.get("category_ids", []))
            items.append({**self._category(category), "professional_count": count})
        items.sort(key=lambda item: (self._group_index(item["group"]), fold(item["name"])))
        return items

    def get_category(self, key: str) -> dict:
        category = self._resolve_category(key)
        if category is None:
            raise ApiError(404, "not_found", "Categoria não encontrada.")
        count = sum(1 for pro in self.professionals.list() if category["id"] in pro.get("category_ids", []))
        return {**self._category(category), "professional_count": count}

    def search_professionals(self, params: dict, category_key: str | None = None) -> dict:
        category_id = None
        if category_key:
            category = self._resolve_category(category_key)
            if category is None:
                raise ApiError(404, "not_found", "Categoria não encontrada.")
            category_id = category["id"]
        explicit = params.get("category")
        if explicit:
            category = self._resolve_category(str(explicit))
            if category is None:
                raise ApiError(422, "invalid_reference", "Categoria do filtro não encontrada.")
            if category_id and category_id != category["id"]:
                return self._page([], params)
            category_id = category["id"]
        ranked = [self._card(pro) for pro in self.professionals.list()]
        ranked = [card for card in ranked if self._matches(card, params, category_id)]
        sort = params.get("sort") or "relevance"
        if sort == "recent":
            created = {pro["id"]: pro.get("created_at", "") for pro in self.professionals.list()}
            ranked.sort(key=lambda card: created.get(card["id"], ""), reverse=True)
        else:
            ranked.sort(key=self._sorter(sort))
        return self._page(ranked, params)

    def featured(self, limit: int = 4) -> list[dict]:
        cards = [self._card(pro) for pro in self.professionals.list() if pro.get("featured")]
        cards.sort(key=lambda card: (-card["rating_avg"], -card["review_count"], fold(card["name"])))
        return cards[:limit]

    def get_professional(self, professional_id: str) -> dict:
        pro = self.professionals.get(professional_id)
        if pro is None:
            raise ApiError(404, "not_found", "Profissional não encontrado.")
        categories = []
        for category in self.categories.list():
            if category["id"] in pro.get("category_ids", []):
                categories.append({**self._category(category), "professional_count": 0})
        reviews = [
            {
                "id": review["id"],
                "author_name": review["author_name"],
                "rating": review["rating"],
                "comment": review["comment"],
                "created_at": review["created_at"],
            }
            for review in self.reviews.list()
            if review.get("professional_id") == professional_id
        ]
        reviews.sort(key=lambda review: review["created_at"], reverse=True)
        return {
            **self._card(pro),
            "bio": pro.get("bio", ""),
            "experience": pro.get("experience", ""),
            "years_active": pro.get("years_active", 0),
            "services": pro.get("services", []),
            "education": pro.get("education", []),
            "certifications": pro.get("certifications", []),
            "courses": pro.get("courses", []),
            "regions_served": pro.get("regions_served", []),
            "schedule": pro.get("schedule", ""),
            "categories": categories,
            "reviews": reviews,
        }

    def require_professional(self, professional_id: str) -> dict:
        pro = self.professionals.get(professional_id)
        if pro is None:
            raise ApiError(404, "not_found", "Profissional não encontrado.")
        return pro

    def _resolve_category(self, key: str) -> dict | None:
        folded = fold(key)
        for category in self.categories.list():
            if category["id"] == key or fold(category["slug"]) == folded:
                return category
        return None

    def _primary_category(self, category_ids: list[str]) -> tuple[str, str]:
        for category in self.categories.list():
            if category["id"] in category_ids:
                return category["group"], category["name"]
        return "domestico", "Serviço"

    def _card(self, pro: dict) -> dict:
        reviews = [review for review in self.reviews.list() if review.get("professional_id") == pro["id"]]
        avg = round(sum(review["rating"] for review in reviews) / len(reviews), 1) if reviews else 0
        group, name = self._primary_category(pro.get("category_ids", []))
        return {
            "id": pro["id"],
            "name": pro["name"],
            "photo_url": pro.get("photo_url"),
            "profession": pro["profession"],
            "specialties": pro.get("specialties", []),
            "category_ids": pro.get("category_ids", []),
            "category_group": group,
            "category_name": name,
            "city": pro.get("city", ""),
            "state": pro.get("state", ""),
            "region": pro.get("region", ""),
            "summary": clip(pro.get("bio", "")),
            "rating_avg": avg,
            "review_count": len(reviews),
            "reference_price": pro.get("reference_price"),
            "price_unit": pro.get("price_unit"),
            "availability": pro.get("availability", "disponivel"),
            "home_visit": bool(pro.get("home_visit")),
            "in_person": bool(pro.get("in_person")),
            "remote_visit": bool(pro.get("remote_visit")),
            "featured": bool(pro.get("featured")),
            "demonstrative": True,
        }

    def _matches(self, card: dict, params: dict, category_id: str | None) -> bool:
        if category_id and category_id not in card["category_ids"]:
            return False
        query = fold(params.get("q"))
        if query:
            category_names = [
                category["name"]
                for category in self.categories.list()
                if category["id"] in card["category_ids"]
            ]
            blob = " ".join(
                [
                    card["name"],
                    card["profession"],
                    card["city"],
                    card["region"],
                    card["summary"],
                    *card["specialties"],
                    *category_names,
                ]
            )
            if query not in fold(blob):
                return False
        specialty = fold(params.get("specialty"))
        if specialty and not any(specialty in fold(item) for item in card["specialties"]):
            return False
        city = fold(params.get("city"))
        if city and city not in fold(card["city"]):
            return False
        region = fold(params.get("region"))
        if region:
            pro = self.professionals.get(card["id"]) or {}
            served = fold(f"{card['region']} {' '.join(pro.get('regions_served', []))}")
            if region not in served:
                return False
        if params.get("price_min") is not None:
            price = card["reference_price"]
            if price is None or price < params["price_min"]:
                return False
        if params.get("price_max") is not None:
            price = card["reference_price"]
            if price is None or price > params["price_max"]:
                return False
        if params.get("min_rating") is not None and card["rating_avg"] < params["min_rating"]:
            return False
        if params.get("availability") and card["availability"] != params["availability"]:
            return False
        if params.get("home_visit") is True and not card["home_visit"]:
            return False
        if params.get("in_person") is True and not card["in_person"]:
            return False
        if params.get("remote_visit") is True and not card["remote_visit"]:
            return False
        if params.get("price_unit") and card["price_unit"] != params["price_unit"]:
            return False
        return True

    def _sorter(self, sort: str):
        def relevance(card: dict):
            return (-int(card["featured"]), -card["rating_avg"], -card["review_count"], fold(card["name"]))

        def rating(card: dict):
            return (-card["rating_avg"], -card["review_count"], fold(card["name"]))

        def price_asc(card: dict):
            price = card["reference_price"]
            return (price is None, price if price is not None else 0, fold(card["name"]))

        def price_desc(card: dict):
            price = card["reference_price"]
            return (price is None, -(price or 0), fold(card["name"]))

        if sort == "rating":
            return rating
        if sort == "price_asc":
            return price_asc
        if sort == "price_desc":
            return price_desc
        return relevance

    def _page(self, items: list[dict], params: dict) -> dict:
        page = max(int(params.get("page") or 1), 1)
        size = int(params.get("page_size") or 12)
        size = min(max(size, 1), 50)
        start = (page - 1) * size
        return {"items": items[start : start + size], "total": len(items), "page": page, "page_size": size}

    def _category(self, category: dict) -> dict:
        return {
            "id": category["id"],
            "slug": category["slug"],
            "name": category["name"],
            "group": category["group"],
            "group_label": category["group_label"],
            "description": category.get("description", ""),
        }

    def _group_index(self, group: str) -> int:
        try:
            return GROUP_ORDER.index(group)
        except ValueError:
            return len(GROUP_ORDER)


def validate_past_date(value: str, label: str) -> None:
    try:
        parsed = parse_date(value)
    except ValueError as exc:
        raise ApiError(422, "validation_error", f"{label} inválida. Use AAAA-MM-DD.") from exc
    if parsed > date.today():
        raise ApiError(422, "validation_error", f"{label} não pode estar no futuro.")


def public_elderly(person: dict) -> dict:
    parts = person.get("full_name", "").split()
    short = parts[0] if parts else person.get("full_name", "")
    return {
        "id": person["id"],
        "full_name": short,
        "age": age_from(person.get("birth_date", "")),
        "relationship": person.get("relationship", ""),
        "city": person.get("city", ""),
    }
