from fastapi import Request

from app.repositories.json_repos import (
    JsonCategoryRepository,
    JsonClientRepository,
    JsonElderlyRepository,
    JsonFavoriteRepository,
    JsonJobRepository,
    JsonProfessionalRepository,
    JsonReviewRepository,
)
from app.repositories.store import JsonStore
from app.services.catalog import CatalogService
from app.services.records import AccountService, JobService


def get_store(request: Request) -> JsonStore:
    return request.app.state.store


def get_catalog(request: Request) -> CatalogService:
    store = get_store(request)
    return CatalogService(
        JsonCategoryRepository(store),
        JsonProfessionalRepository(store),
        JsonReviewRepository(store),
    )


def get_account(request: Request) -> AccountService:
    store = get_store(request)
    catalog = get_catalog(request)
    return AccountService(
        JsonClientRepository(store),
        JsonElderlyRepository(store),
        JsonJobRepository(store),
        JsonFavoriteRepository(store),
        catalog,
    )


def get_jobs(request: Request) -> JobService:
    store = get_store(request)
    return JobService(
        JsonJobRepository(store),
        JsonClientRepository(store),
        JsonElderlyRepository(store),
        JsonCategoryRepository(store),
    )
