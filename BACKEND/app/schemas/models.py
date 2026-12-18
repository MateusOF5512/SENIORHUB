from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

Availability = Literal["disponivel", "agenda_limitada", "indisponivel"]
PriceUnit = Literal["hora", "diaria", "servico"]
JobStatus = Literal["aberta", "pausada", "cancelada", "preenchida"]
SortKey = Literal["relevance", "rating", "price_asc", "price_desc", "recent"]
Weekday = Literal["seg", "ter", "qua", "qui", "sex", "sab", "dom"]


class Page(BaseModel):
    total: int
    page: int
    page_size: int


class CategoryOut(BaseModel):
    id: str
    slug: str
    name: str
    group: str
    group_label: str
    description: str
    professional_count: int = 0


class ReviewOut(BaseModel):
    id: str
    author_name: str
    rating: int
    comment: str
    created_at: str


class ProfessionalCard(BaseModel):
    id: str
    name: str
    photo_url: str | None = None
    profession: str
    specialties: list[str]
    category_ids: list[str]
    category_group: str
    category_name: str
    city: str
    state: str
    region: str
    summary: str
    rating_avg: float
    review_count: int
    reference_price: float | None
    price_unit: str | None
    availability: str
    home_visit: bool
    in_person: bool
    remote_visit: bool
    featured: bool
    demonstrative: bool = True


class ProfessionalPage(Page):
    items: list[ProfessionalCard]


class ProfessionalDetail(ProfessionalCard):
    bio: str
    experience: str
    years_active: int
    services: list[str]
    education: list[str]
    certifications: list[str]
    courses: list[str]
    regions_served: list[str]
    schedule: str
    categories: list[CategoryOut]
    reviews: list[ReviewOut]


class ElderlyPublic(BaseModel):
    id: str
    full_name: str
    age: int | None
    relationship: str
    city: str


class ElderlyOut(BaseModel):
    id: str
    client_id: str
    full_name: str
    birth_date: str
    age: int | None
    relationship: str
    city: str
    state: str
    address: str
    reference_contact: str
    notes: str
    mobility_aid: bool
    needs_companion: bool
    special_care: bool
    home_care: bool
    preferences: str
    created_at: str


class ElderlyWrite(BaseModel):
    full_name: str = Field(min_length=3, max_length=120)
    birth_date: str
    relationship: str = Field(min_length=2, max_length=60)
    city: str = Field(min_length=2, max_length=80)
    state: str = Field(min_length=2, max_length=2)
    address: str = Field(min_length=5, max_length=180)
    reference_contact: str = Field(default="", max_length=80)
    notes: str = Field(default="", max_length=500)
    mobility_aid: bool = False
    needs_companion: bool = False
    special_care: bool = False
    home_care: bool = False
    preferences: str = Field(default="", max_length=300)


class ClientPublic(BaseModel):
    id: str
    name: str
    city: str
    state: str


class ClientOut(ClientPublic):
    email: str
    phone: str
    photo_url: str | None = None
    created_at: str


class ClientWrite(BaseModel):
    name: str = Field(min_length=3, max_length=120)
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=160)
    phone: str = Field(min_length=8, max_length=30)
    city: str = Field(min_length=2, max_length=80)
    state: str = Field(min_length=2, max_length=2)


class ActivityOut(BaseModel):
    type: str
    label: str
    at: str


class DashboardOut(BaseModel):
    elderly_count: int
    jobs_count: int
    open_jobs_count: int
    favorites_count: int
    recent_activity: list[ActivityOut]


class JobCard(BaseModel):
    id: str
    client_id: str
    title: str
    category_id: str
    category_name: str
    category_group: str
    city: str
    state: str
    summary: str
    professional_type: str
    frequency: str
    schedule: str
    estimated_value: float
    price_unit: str
    created_at: str
    elderly_count: int
    status: str
    home_visit: bool
    in_person: bool
    remote_visit: bool


class JobPage(Page):
    items: list[JobCard]


class JobDetail(JobCard):
    specialty: str
    description: str
    address: str
    attendance_notes: str
    weekdays: list[str]
    workload: str
    start_date: str
    duration: str
    payment_method: str
    requirements: str
    benefits: str
    updated_at: str
    elderly: list[ElderlyPublic]


class JobWrite(BaseModel):
    client_id: str
    title: str = Field(min_length=6, max_length=140)
    category_id: str
    specialty: str = Field(min_length=2, max_length=80)
    description: str = Field(min_length=20, max_length=2000)
    professional_type: str = Field(min_length=2, max_length=80)
    elderly_ids: list[str] = Field(min_length=1)
    elderly_count: int = Field(ge=1, le=10)
    city: str = Field(min_length=2, max_length=80)
    state: str = Field(min_length=2, max_length=2)
    address: str = Field(min_length=5, max_length=180)
    home_visit: bool = False
    in_person: bool = True
    remote_visit: bool = False
    attendance_notes: str = Field(default="", max_length=500)
    weekdays: list[Weekday] = Field(min_length=1)
    schedule: str = Field(min_length=2, max_length=80)
    workload: str = Field(min_length=1, max_length=40)
    frequency: str = Field(min_length=2, max_length=60)
    start_date: str
    duration: str = Field(min_length=2, max_length=80)
    estimated_value: float = Field(gt=0, le=100000)
    payment_method: str = Field(min_length=2, max_length=60)
    price_unit: PriceUnit
    requirements: str = Field(default="", max_length=500)
    benefits: str = Field(default="", max_length=500)


class JobStatusUpdate(BaseModel):
    status: JobStatus


class FavoriteCreate(BaseModel):
    professional_id: str


class FavoriteOut(BaseModel):
    id: str
    client_id: str
    professional_id: str
    created_at: str
    professional: ProfessionalCard
