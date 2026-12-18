import json
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app
from app.repositories.store import JsonStore

CAT = "11111111-1111-4111-8111-111111111111"
CLIENT = "22222222-2222-4222-8222-222222222222"
ELDER = "33333333-3333-4333-8333-333333333333"
PRO_A = "44444444-4444-4444-8444-444444444441"
PRO_B = "44444444-4444-4444-8444-444444444442"


def seed(path: Path) -> None:
    data = {
        "clients": [
            {
                "id": CLIENT,
                "name": "Ana Teste",
                "email": "ana@exemplo.seniorhub.test",
                "phone": "(48) 90000-0001",
                "city": "Florianópolis",
                "state": "SC",
                "created_at": "2026-01-01T10:00:00-03:00",
            }
        ],
        "elderly": [
            {
                "id": ELDER,
                "client_id": CLIENT,
                "full_name": "Maria Teste",
                "birth_date": "1948-03-12",
                "relationship": "Mãe",
                "city": "Florianópolis",
                "state": "SC",
                "address": "Rua das Gaivotas, 120",
                "reference_contact": "(48) 90000-0001",
                "notes": "Manhãs.",
                "mobility_aid": False,
                "needs_companion": True,
                "special_care": False,
                "home_care": True,
                "preferences": "Calma.",
                "created_at": "2026-01-02T10:00:00-03:00",
            }
        ],
        "categories": [
            {
                "id": CAT,
                "slug": "fisioterapia",
                "name": "Fisioterapia",
                "group": "saude",
                "group_label": "Saúde e reabilitação",
                "description": "Movimento.",
            }
        ],
        "professionals": [
            {
                "id": PRO_A,
                "name": "Clara Teste",
                "profession": "Fisioterapeuta",
                "category_ids": [CAT],
                "specialties": ["Mobilidade"],
                "city": "Florianópolis",
                "state": "SC",
                "region": "Centro",
                "bio": "Atendimento demonstrativo em casa.",
                "experience": "Dez anos.",
                "years_active": 10,
                "services": ["Mobilidade"],
                "education": ["Formação demonstrativa."],
                "certifications": ["Certificado demonstrativo."],
                "courses": ["Curso demonstrativo."],
                "regions_served": ["Centro"],
                "home_visit": True,
                "in_person": True,
                "remote_visit": False,
                "availability": "disponivel",
                "schedule": "Manhãs",
                "reference_price": 140,
                "price_unit": "hora",
                "featured": True,
                "created_at": "2026-02-01T10:00:00-03:00",
            },
            {
                "id": PRO_B,
                "name": "Otto Teste",
                "profession": "Podólogo",
                "category_ids": [CAT],
                "specialties": ["Pés"],
                "city": "Palhoça",
                "state": "SC",
                "region": "Centro",
                "bio": "Atendimento demonstrativo no consultório.",
                "experience": "Quatro anos.",
                "years_active": 4,
                "services": ["Pés"],
                "education": ["Formação demonstrativa."],
                "certifications": ["Certificado demonstrativo."],
                "courses": ["Curso demonstrativo."],
                "regions_served": ["Palhoça"],
                "home_visit": False,
                "in_person": True,
                "remote_visit": True,
                "availability": "indisponivel",
                "schedule": "Tardes",
                "reference_price": 80,
                "price_unit": "servico",
                "featured": False,
                "created_at": "2026-03-01T10:00:00-03:00",
            },
        ],
        "reviews": [
            {
                "id": "55555555-5555-4555-8555-555555555551",
                "professional_id": PRO_A,
                "author_name": "Camila R.",
                "rating": 5,
                "comment": "Pontual.",
                "created_at": "2026-03-02T10:00:00-03:00",
            },
            {
                "id": "55555555-5555-4555-8555-555555555552",
                "professional_id": PRO_B,
                "author_name": "Eduardo S.",
                "rating": 3,
                "comment": "Ok.",
                "created_at": "2026-03-03T10:00:00-03:00",
            },
        ],
        "jobs": [],
        "favorites": [],
    }
    path.write_text(json.dumps(data), encoding="utf-8")


def job_payload(**overrides):
    payload = {
        "client_id": CLIENT,
        "title": "Fisioterapia em casa",
        "category_id": CAT,
        "specialty": "Mobilidade",
        "description": "Visitas em casa três vezes por semana para marcha.",
        "professional_type": "Fisioterapeuta",
        "elderly_ids": [ELDER],
        "elderly_count": 1,
        "city": "Florianópolis",
        "state": "SC",
        "address": "Rua das Gaivotas, 120",
        "home_visit": True,
        "in_person": False,
        "remote_visit": False,
        "attendance_notes": "Manhã.",
        "weekdays": ["seg", "qua"],
        "schedule": "08:30–10:00",
        "workload": "3h",
        "frequency": "2 vezes por semana",
        "start_date": "2026-05-04",
        "duration": "2 meses",
        "estimated_value": 140,
        "payment_method": "Pix",
        "price_unit": "hora",
        "requirements": "",
        "benefits": "",
    }
    payload.update(overrides)
    return payload


def test_filters_and_writes(tmp_path: Path):
    path = tmp_path / "basededados.json"
    seed(path)
    app = create_app(path)
    client = TestClient(app)

    listed = client.get("/api/v1/professionals", params={"city": "Florianopolis", "min_rating": 4, "sort": "price_asc"})
    assert listed.status_code == 200
    body = listed.json()
    assert body["total"] == 1
    assert body["items"][0]["name"] == "Clara Teste"
    assert body["items"][0]["rating_avg"] == 5

    missing = client.get("/api/v1/professionals/nao-existe")
    assert missing.status_code == 404
    assert missing.json()["code"] == "not_found"

    created = client.post("/api/v1/jobs", json=job_payload())
    assert created.status_code == 201, created.text
    job_id = created.json()["id"]
    assert created.json()["elderly"][0]["full_name"] == "Maria"
    assert created.json()["status"] == "aberta"

    updated = client.put(f"/api/v1/jobs/{job_id}", json=job_payload(title="Fisioterapia revisada"))
    assert updated.status_code == 200
    assert updated.json()["title"] == "Fisioterapia revisada"

    paused = client.patch(f"/api/v1/jobs/{job_id}/status", json={"status": "cancelada"})
    assert paused.status_code == 200
    assert paused.json()["status"] == "cancelada"

    removed = client.delete(f"/api/v1/jobs/{job_id}")
    assert removed.status_code == 204

    person = client.post(
        f"/api/v1/clients/{CLIENT}/elderly",
        json={
            "full_name": "Rosa Teste",
            "birth_date": "1950-05-30",
            "relationship": "Tia",
            "city": "Biguaçu",
            "state": "sc",
            "address": "Rua do Porto, 18",
            "reference_contact": "",
            "notes": "",
            "mobility_aid": False,
            "needs_companion": True,
            "special_care": False,
            "home_care": False,
            "preferences": "Tarde.",
        },
    )
    assert person.status_code == 201, person.text
    elderly_id = person.json()["id"]
    assert person.json()["age"] == 76
    assert person.json()["state"] == "SC"

    edited = client.put(
        f"/api/v1/elderly/{elderly_id}",
        json={
            "full_name": "Rosa Faria Teste",
            "birth_date": "1950-05-30",
            "relationship": "Tia",
            "city": "Biguaçu",
            "state": "SC",
            "address": "Rua do Porto, 18",
            "reference_contact": "",
            "notes": "Atualizado",
            "mobility_aid": False,
            "needs_companion": True,
            "special_care": False,
            "home_care": False,
            "preferences": "",
        },
    )
    assert edited.status_code == 200
    assert edited.json()["notes"] == "Atualizado"

    deleted = client.delete(f"/api/v1/elderly/{elderly_id}")
    assert deleted.status_code == 204

    favorite = client.post(f"/api/v1/clients/{CLIENT}/favorites", json={"professional_id": PRO_A})
    assert favorite.status_code == 201
    again = client.post(f"/api/v1/clients/{CLIENT}/favorites", json={"professional_id": PRO_A})
    assert again.status_code == 409
    listed_fav = client.get(f"/api/v1/clients/{CLIENT}/favorites")
    assert listed_fav.status_code == 200
    assert len(listed_fav.json()) == 1
    gone = client.delete(f"/api/v1/clients/{CLIENT}/favorites/{PRO_A}")
    assert gone.status_code == 204

    persisted = client.post("/api/v1/jobs", json=job_payload(title="Vaga que fica no arquivo"))
    assert persisted.status_code == 201
    reloaded = JsonStore(path)
    titles = [job["title"] for job in reloaded.read()["jobs"]]
    assert titles == ["Vaga que fica no arquivo"]
    assert not path.with_suffix(path.suffix + ".tmp").exists()
