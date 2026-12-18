from typing import Annotated

from fastapi import APIRouter, Depends

from app.api.deps import get_catalog
from app.api.routes.professionals import _filters
from app.schemas.models import CategoryOut, ProfessionalPage
from app.services.catalog import CatalogService

router = APIRouter()


@router.get("", response_model=list[CategoryOut])
def list_categories(catalog: Annotated[CatalogService, Depends(get_catalog)]):
    return catalog.list_categories()


@router.get("/{category_id}", response_model=CategoryOut)
def get_category(category_id: str, catalog: Annotated[CatalogService, Depends(get_catalog)]):
    return catalog.get_category(category_id)


@router.get("/{category_id}/professionals", response_model=ProfessionalPage)
def category_professionals(
    category_id: str,
    catalog: Annotated[CatalogService, Depends(get_catalog)],
    filters: Annotated[dict, Depends(_filters)],
):
    return catalog.search_professionals(filters, category_key=category_id)
