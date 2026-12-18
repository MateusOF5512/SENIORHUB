from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.api.deps import get_catalog
from app.schemas.models import Availability, PriceUnit, ProfessionalCard, ProfessionalDetail, ProfessionalPage, SortKey
from app.services.catalog import CatalogService

router = APIRouter()


def _filters(
    q: Annotated[str | None, Query()] = None,
    category: Annotated[str | None, Query()] = None,
    specialty: Annotated[str | None, Query()] = None,
    city: Annotated[str | None, Query()] = None,
    region: Annotated[str | None, Query()] = None,
    price_min: Annotated[float | None, Query(ge=0)] = None,
    price_max: Annotated[float | None, Query(ge=0)] = None,
    min_rating: Annotated[float | None, Query(ge=0, le=5)] = None,
    availability: Availability | None = None,
    home_visit: bool | None = None,
    in_person: bool | None = None,
    remote_visit: bool | None = None,
    price_unit: PriceUnit | None = None,
    sort: SortKey = "relevance",
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=50)] = 12,
) -> dict:
    return {
        "q": q or None,
        "category": category or None,
        "specialty": specialty or None,
        "city": city or None,
        "region": region or None,
        "price_min": price_min,
        "price_max": price_max,
        "min_rating": min_rating,
        "availability": availability,
        "home_visit": home_visit,
        "in_person": in_person,
        "remote_visit": remote_visit,
        "price_unit": price_unit,
        "sort": sort,
        "page": page,
        "page_size": page_size,
    }


@router.get("", response_model=ProfessionalPage)
def list_professionals(catalog: Annotated[CatalogService, Depends(get_catalog)], filters: Annotated[dict, Depends(_filters)]):
    return catalog.search_professionals(filters)


@router.get("/search", response_model=ProfessionalPage)
def search_professionals(catalog: Annotated[CatalogService, Depends(get_catalog)], filters: Annotated[dict, Depends(_filters)]):
    return catalog.search_professionals(filters)


@router.get("/featured", response_model=list[ProfessionalCard])
def featured_professionals(catalog: Annotated[CatalogService, Depends(get_catalog)], limit: Annotated[int, Query(ge=1, le=12)] = 4):
    return catalog.featured(limit)


@router.get("/{professional_id}", response_model=ProfessionalDetail)
def get_professional(professional_id: str, catalog: Annotated[CatalogService, Depends(get_catalog)]):
    return catalog.get_professional(professional_id)
