from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Query, Response

from app.api.deps import get_jobs
from app.schemas.models import JobDetail, JobPage, JobStatusUpdate, JobWrite
from app.services.records import JobService

router = APIRouter()


def _filters(
    client_id: str | None = None,
    category: str | None = None,
    city: str | None = None,
    attendance: Literal["domiciliar", "presencial", "remoto"] | None = None,
    frequency: str | None = None,
    pay_min: Annotated[float | None, Query(ge=0)] = None,
    pay_max: Annotated[float | None, Query(ge=0)] = None,
    published_after: str | None = None,
    status: Literal["aberta", "pausada", "cancelada", "preenchida"] | None = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=50)] = 12,
) -> dict:
    return {
        "client_id": client_id or None,
        "category": category or None,
        "city": city or None,
        "attendance": attendance,
        "frequency": frequency or None,
        "pay_min": pay_min,
        "pay_max": pay_max,
        "published_after": published_after or None,
        "status": status,
        "page": page,
        "page_size": page_size,
    }


@router.get("", response_model=JobPage)
def list_jobs(jobs: Annotated[JobService, Depends(get_jobs)], filters: Annotated[dict, Depends(_filters)]):
    return jobs.search(filters)


@router.post("", response_model=JobDetail, status_code=201)
def create_job(payload: JobWrite, jobs: Annotated[JobService, Depends(get_jobs)]):
    return jobs.create(payload.model_dump())


@router.get("/{job_id}", response_model=JobDetail)
def get_job(job_id: str, jobs: Annotated[JobService, Depends(get_jobs)]):
    return jobs.get(job_id)


@router.put("/{job_id}", response_model=JobDetail)
def update_job(job_id: str, payload: JobWrite, jobs: Annotated[JobService, Depends(get_jobs)]):
    return jobs.update(job_id, payload.model_dump())


@router.patch("/{job_id}/status", response_model=JobDetail)
def update_job_status(job_id: str, payload: JobStatusUpdate, jobs: Annotated[JobService, Depends(get_jobs)]):
    return jobs.set_status(job_id, payload.status)


@router.delete("/{job_id}", status_code=204)
def delete_job(job_id: str, jobs: Annotated[JobService, Depends(get_jobs)]):
    jobs.delete(job_id)
    return Response(status_code=204)
