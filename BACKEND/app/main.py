import logging
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import categories, clients, elderly, favorites, jobs, professionals
from app.core.config import get_settings
from app.core.errors import ApiError
from app.repositories.store import JsonStore

logger = logging.getLogger("seniorhub")


def create_app(data_file: Path | None = None) -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.project_name, version="1.0.0", docs_url="/docs", redoc_url="/redoc")
    app.state.store = JsonStore(data_file or settings.data_path)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    prefix = settings.api_v1_prefix
    app.include_router(professionals.router, prefix=f"{prefix}/professionals", tags=["professionals"])
    app.include_router(categories.router, prefix=f"{prefix}/categories", tags=["categories"])
    app.include_router(jobs.router, prefix=f"{prefix}/jobs", tags=["jobs"])
    app.include_router(clients.router, prefix=f"{prefix}/clients", tags=["clients"])
    app.include_router(elderly.router, prefix=f"{prefix}/clients/{{client_id}}/elderly", tags=["elderly"])
    app.include_router(elderly.item_router, prefix=f"{prefix}/elderly", tags=["elderly"])
    app.include_router(favorites.router, prefix=f"{prefix}/clients/{{client_id}}/favorites", tags=["favorites"])

    @app.exception_handler(ApiError)
    async def api_error(_: Request, exc: ApiError) -> JSONResponse:
        return JSONResponse(status_code=exc.status, content={"code": exc.code, "message": exc.message})

    @app.exception_handler(RequestValidationError)
    async def validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
        parts = []
        for error in exc.errors():
            loc = [str(item) for item in error.get("loc", []) if item != "body"]
            field = ".".join(loc) or "dados"
            parts.append(f"{field}: {error.get('msg', 'valor inválido')}")
        message = "Revise os campos. " + " ".join(parts[:4])
        return JSONResponse(status_code=422, content={"code": "validation_error", "message": message})

    @app.exception_handler(Exception)
    async def unexpected(_: Request, exc: Exception) -> JSONResponse:
        logger.exception("Erro interno", exc_info=exc)
        return JSONResponse(status_code=500, content={"code": "internal_error", "message": "Erro interno."})

    return app


app = create_app()
