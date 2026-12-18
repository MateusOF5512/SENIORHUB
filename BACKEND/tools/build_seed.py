"""Gera basededados.json. Rode uma vez; o app lê só o JSON."""

from __future__ import annotations

import json
import uuid
from pathlib import Path

NS = uuid.UUID("6f9c2a10-4b7e-4d1a-9c33-0a5e8b7d2f41")
ROOT = Path(__file__).resolve().parents[2]


def uid(key: str) -> str:
    return str(uuid.uuid5(NS, key))


GROUPS = {
    "saude": "Saúde e reabilitação",
    "cuidados": "Cuidados e assistência",
    "transporte": "Transporte e mobilidade",
    "atividades": "Atividades e qualidade de vida",
    "domestico": "Serviços domésticos e apoio",
}

CATEGORIES = [
    ("fisioterapia", "Fisioterapia", "saude", "Movimento, equilíbrio e reabilitação em casa ou no consultório."),
    ("enfermagem", "Enfermagem", "saude", "Cuidados de enfermagem e acompanhamento de rotina."),
    ("terapia-ocupacional", "Terapia ocupacional", "saude", "Autonomia nas atividades do dia a dia."),
    ("fonoaudiologia", "Fonoaudiologia", "saude", "Comunicação, voz e deglutição."),
    ("nutricao", "Nutrição", "saude", "Orientação alimentar para a rotina da pessoa idosa."),
    ("psicologia", "Psicologia", "saude", "Acolhimento e acompanhamento psicológico."),
    ("atendimento-domiciliar", "Atendimento domiciliar especializado", "saude", "Visitas de saúde na residência."),
    ("podologia", "Podologia", "saude", "Cuidados com os pés e a marcha."),
    ("cuidador-de-idosos", "Cuidador de idosos", "cuidados", "Presença contínua para higiene, rotina e segurança."),
    ("acompanhante-de-idosos", "Acompanhante de idosos", "cuidados", "Companhia em casa, consultas e compromissos."),
    ("acompanhamento-hospitalar", "Acompanhamento hospitalar", "cuidados", "Presença durante internação ou pronto atendimento."),
    ("auxiliar-de-cuidados", "Auxiliar de cuidados pessoais", "cuidados", "Apoio na higiene, vestir-se e na rotina."),
    ("companhia", "Companhia e assistência cotidiana", "cuidados", "Companhia, conversa e apoio na organização do dia."),
    ("motorista", "Motorista particular", "transporte", "Deslocamentos com horário combinado."),
    ("transporte-consultas", "Transporte para consultas médicas", "transporte", "Ida e volta para consultas e exames."),
    ("transporte-adaptado", "Transporte adaptado", "transporte", "Veículo com apoio para quem usa cadeira ou andador."),
    ("deslocamentos", "Acompanhamento em deslocamentos", "transporte", "Alguém junto no trajeto, do portão ao destino."),
    ("personal", "Personal trainer especializado", "atividades", "Exercício orientado para a terceira idade."),
    ("atividades-fisicas", "Atividades físicas supervisionadas", "atividades", "Caminhada, alongamento e prática acompanhada."),
    ("recreacao", "Recreação e atividades sociais", "atividades", "Jogos, encontros e tempo em companhia."),
    ("passeios", "Acompanhamento em passeios", "atividades", "Saídas leves, praça, mercado ou orla."),
    ("oficinas-cognitivas", "Oficinas e atividades cognitivas", "atividades", "Memória, leitura e atividades em grupo pequeno."),
    ("servicos-domesticos", "Serviços domésticos", "domestico", "Organização e limpeza leve da casa."),
    ("refeicoes", "Preparação de refeições", "domestico", "Compras leves e preparo das refeições do dia."),
    ("compras", "Compras e acompanhamento em estabelecimentos", "domestico", "Mercado, farmácia e banco com companhia."),
    ("reparos", "Pequenos reparos e manutenção residencial", "domestico", "Ajustes simples para a casa seguir funcional."),
    ("adaptacao-residencial", "Adaptação residencial para idosos", "domestico", "Barras, tapetes e mudanças pequenas de circulação."),
    ("suporte-tecnologico", "Suporte tecnológico e auxílio com dispositivos", "domestico", "Celular, videochamada e aparelhos do dia a dia."),
]


def category_id(slug: str) -> str:
    return uid(f"cat-{slug}")


def build_categories() -> list[dict]:
    items = []
    for slug, name, group, description in CATEGORIES:
        items.append(
            {
                "id": category_id(slug),
                "slug": slug,
                "name": name,
                "group": group,
                "group_label": GROUPS[group],
                "description": description,
            }
        )
    return items


CLIENTS = [
    ("ana", "Ana Luiza Faria", "ana.faria@exemplo.seniorhub.test", "(48) 90000-0001", "Florianópolis", "SC", "2026-01-08T10:00:00-03:00", "ana.avif"),
    ("paulo", "Paulo Henrique Dias", "paulo.dias@exemplo.seniorhub.test", "(48) 90000-0002", "São José", "SC", "2026-02-14T11:30:00-03:00", None),
    ("helena", "Helena Duarte", "helena.duarte@exemplo.seniorhub.test", "(48) 90000-0003", "Palhoça", "SC", "2026-03-02T09:15:00-03:00", None),
]

FAKE_PHOTO_DIR = "/imagens/imagem-fakes"


def photo_url(filename: str | None) -> str | None:
    if not filename:
        return None
    return f"{FAKE_PHOTO_DIR}/{filename}"

ELDERLY = [
    ("maria", "ana", "Maria Faria", "1948-03-12", "Mãe", "Florianópolis", "SC", "Rua das Gaivotas, 120, Agronômica", "(48) 90000-0001", "Prefere atendimento de manhã e explicações diretas.", False, True, False, True, "Chamar pelo primeiro nome.", "2026-01-09T10:00:00-03:00"),
    ("joao", "ana", "João Faria", "1942-07-02", "Pai", "Florianópolis", "SC", "Rua das Gaivotas, 120, Agronômica", "(48) 90000-0001", "Usa bengala dentro de casa. Gosta de rádio pela manhã.", True, True, False, True, "Rotina calma, sem pressa.", "2026-01-09T10:20:00-03:00"),
    ("antonio", "paulo", "Antônio Dias", "1954-01-20", "Pai", "São José", "SC", "Avenida Central, 840, Kobrasol", "(48) 90000-0002", "Sai para consultas com acompanhante.", False, True, False, False, "Confirmar o horário no dia anterior.", "2026-02-16T15:00:00-03:00"),
    ("lucia", "helena", "Lúcia Duarte", "1945-11-09", "Mãe", "Palhoça", "SC", "Rua do Sol, 55, Centro", "(48) 90000-0003", "Mora sozinha e recebe visitas combinadas.", True, False, True, True, "Atendimento domiciliar.", "2026-03-04T08:40:00-03:00"),
    ("rosa", "ana", "Rosa Faria", "1950-05-30", "Tia", "Biguaçu", "SC", "Rua do Porto, 18, Centro", "(48) 90000-0105", "Gosta de passeios curtos e de conversa.", False, True, False, False, "Atividades leves à tarde.", "2026-04-01T16:10:00-03:00"),
]


def build_people() -> tuple[list[dict], list[dict]]:
    clients = []
    for key, name, email, phone, city, state, created, photo in CLIENTS:
        row = {
            "id": uid(f"client-{key}"),
            "name": name,
            "email": email,
            "phone": phone,
            "city": city,
            "state": state,
            "created_at": created,
        }
        url = photo_url(photo)
        if url:
            row["photo_url"] = url
        clients.append(row)
    elderly = []
    for row in ELDERLY:
        key, client, name, birth, rel, city, state, address, contact, notes, mobility, companion, special, home, prefs, created = row
        elderly.append(
            {
                "id": uid(f"elderly-{key}"),
                "client_id": uid(f"client-{client}"),
                "full_name": name,
                "birth_date": birth,
                "relationship": rel,
                "city": city,
                "state": state,
                "address": address,
                "reference_contact": contact,
                "notes": notes,
                "mobility_aid": mobility,
                "needs_companion": companion,
                "special_care": special,
                "home_care": home,
                "preferences": prefs,
                "created_at": created,
            }
        )
    return clients, elderly


PROS = [
    (
        "joao",
        "João Pereira",
        "Fisioterapeuta",
        [
            "fisioterapia",
            "enfermagem",
            "terapia-ocupacional",
            "atendimento-domiciliar",
            "personal",
            "atividades-fisicas",
            "deslocamentos",
            "nutricao",
        ],
        ["Mobilidade", "Equilíbrio", "Exercício guiado", "Visitas em casa"],
        "Florianópolis",
        "Norte da ilha",
        True,
        True,
        "disponivel",
        140,
        "hora",
        True,
        12,
        "2025-11-02T09:00:00-03:00",
        "Manhãs, segunda a sexta",
        ["Agronômica", "Centro", "Ingleses"],
        "joao.jpg",
    ),
    (
        "guilherme",
        "Guilherme Oliveira",
        "Enfermeiro",
        [
            "enfermagem",
            "fisioterapia",
            "atendimento-domiciliar",
            "acompanhamento-hospitalar",
            "cuidador-de-idosos",
            "auxiliar-de-cuidados",
            "podologia",
        ],
        ["Visita de rotina", "Curativos simples", "Plantão hospitalar", "Cuidados em casa"],
        "São José",
        "Kobrasol",
        True,
        True,
        "disponivel",
        160,
        "hora",
        False,
        9,
        "2025-10-18T09:00:00-03:00",
        "Tardes, segunda a sábado",
        ["Kobrasol", "Campinas", "Barreiros"],
        "guilherme.avif",
    ),
    (
        "jorge",
        "Jorge Martins",
        "Terapeuta ocupacional",
        [
            "terapia-ocupacional",
            "adaptacao-residencial",
            "auxiliar-de-cuidados",
            "atendimento-domiciliar",
            "cuidador-de-idosos",
            "servicos-domesticos",
            "reparos",
            "fisioterapia",
            "psicologia",
        ],
        ["Autonomia", "Rotina da casa", "Adaptação do lar", "Organização leve"],
        "Palhoça",
        "Centro",
        True,
        True,
        "disponivel",
        130,
        "hora",
        False,
        7,
        "2025-09-12T09:00:00-03:00",
        "Manhãs, terça a quinta",
        ["Palhoça", "São José"],
        "jorge.jpg",
    ),
    (
        "enzo",
        "Enzo Carvalho",
        "Fonoaudiólogo",
        [
            "fonoaudiologia",
            "oficinas-cognitivas",
            "psicologia",
            "recreacao",
            "companhia",
            "atendimento-domiciliar",
        ],
        ["Comunicação", "Voz", "Estimulação cognitiva", "Conversa guiada"],
        "Florianópolis",
        "Centro",
        False,
        True,
        "agenda_limitada",
        150,
        "hora",
        False,
        11,
        "2025-08-20T09:00:00-03:00",
        "Consultório à tarde",
        ["Centro", "Trindade"],
        "enzo.jpg",
    ),
    (
        "marcelo",
        "Marcelo Nunes",
        "Nutricionista",
        ["nutricao", "refeicoes", "compras", "servicos-domesticos", "companhia", "fisioterapia"],
        ["Rotina alimentar", "Cardápio semanal", "Mercado", "Preparo de refeições"],
        "Biguaçu",
        "Centro",
        True,
        True,
        "disponivel",
        120,
        "hora",
        False,
        6,
        "2025-12-01T09:00:00-03:00",
        "Manhãs, segunda e quarta",
        ["Biguaçu", "São José"],
        "marcelo.avif",
    ),
    (
        "paulo",
        "Paulo Santos",
        "Psicólogo",
        [
            "psicologia",
            "companhia",
            "recreacao",
            "oficinas-cognitivas",
            "acompanhante-de-idosos",
            "atividades-fisicas",
            "fisioterapia",
            "fonoaudiologia",
            "nutricao",
        ],
        ["Acolhimento familiar", "Companhia", "Atividades leves", "Escuta"],
        "Florianópolis",
        "Trindade",
        False,
        True,
        "agenda_limitada",
        180,
        "hora",
        False,
        14,
        "2025-06-15T09:00:00-03:00",
        "Consultório, terça e quinta",
        ["Trindade", "Centro"],
        "paulo.jpg",
    ),
    (
        "antonio",
        "Antônio Lima",
        "Podólogo",
        [
            "podologia",
            "reparos",
            "adaptacao-residencial",
            "atendimento-domiciliar",
            "suporte-tecnologico",
            "enfermagem",
        ],
        ["Cuidados com os pés", "Pequenos ajustes em casa", "Visitas domiciliares"],
        "Palhoça",
        "Pedra Branca",
        True,
        True,
        "disponivel",
        110,
        "servico",
        False,
        18,
        "2025-05-03T09:00:00-03:00",
        "Visitas sob reserva",
        ["Palhoça", "São José"],
        "antonio.webp",
    ),
    (
        "camila",
        "Camila Rodrigues",
        "Cuidadora",
        [
            "cuidador-de-idosos",
            "auxiliar-de-cuidados",
            "companhia",
            "refeicoes",
            "enfermagem",
            "acompanhamento-hospitalar",
            "atendimento-domiciliar",
            "fonoaudiologia",
            "nutricao",
            "fisioterapia",
        ],
        ["Rotina diurna", "Higiene", "Companhia", "Plantão em casa"],
        "Florianópolis",
        "Agronômica",
        True,
        True,
        "disponivel",
        180,
        "diaria",
        True,
        10,
        "2026-01-05T09:00:00-03:00",
        "Plantões de 8 horas",
        ["Agronômica", "Centro", "Trindade"],
        "camila.webp",
    ),
    (
        "vitoria",
        "Vitória Castro",
        "Acompanhante",
        [
            "acompanhante-de-idosos",
            "passeios",
            "deslocamentos",
            "compras",
            "transporte-consultas",
            "motorista",
            "companhia",
            "recreacao",
        ],
        ["Consultas", "Passeios", "Mercado e farmácia", "Companhia em trajetos"],
        "São José",
        "Kobrasol",
        False,
        True,
        "disponivel",
        90,
        "hora",
        False,
        5,
        "2026-01-20T09:00:00-03:00",
        "Manhãs e tardes",
        ["São José", "Biguaçu", "Florianópolis"],
        "vitoria.jpg",
    ),
    (
        "helena",
        "Helena Rocha",
        "Motorista",
        [
            "motorista",
            "transporte-consultas",
            "transporte-adaptado",
            "deslocamentos",
            "acompanhante-de-idosos",
            "acompanhamento-hospitalar",
        ],
        ["Consultas", "Compromissos", "Transporte adaptado", "Ida e volta com apoio"],
        "Florianópolis",
        "Continente",
        False,
        True,
        "disponivel",
        70,
        "hora",
        True,
        16,
        "2025-09-01T09:00:00-03:00",
        "Segunda a sexta, horário comercial",
        ["Florianópolis", "São José", "Palhoça"],
        "helena.avif",
    ),
    (
        "maria",
        "Maria Eduarda Barbosa",
        "Apoio doméstico",
        [
            "servicos-domesticos",
            "suporte-tecnologico",
            "refeicoes",
            "compras",
            "auxiliar-de-cuidados",
            "adaptacao-residencial",
            "companhia",
        ],
        ["Organização leve", "Celular e videochamada", "Refeições simples", "Apoio no dia a dia"],
        "Palhoça",
        "Centro",
        True,
        True,
        "disponivel",
        85,
        "hora",
        True,
        8,
        "2026-01-28T09:00:00-03:00",
        "Manhãs e início da tarde",
        ["Palhoça", "Biguaçu"],
        "maria.avif",
    ),
]


REMOTE_PROS = frozenset({"enzo", "paulo", "maria", "marcelo", "guilherme", "jorge"})
REMOTE_JOB_SLUGS = frozenset({"nutricao", "psicologia", "fonoaudiologia", "oficinas-cognitivas", "companhia"})


def build_professionals() -> list[dict]:
    people = []
    for row in PROS:
        (
            key,
            name,
            profession,
            slugs,
            specialties,
            city,
            region,
            home,
            present,
            availability,
            price,
            unit,
            featured,
            years,
            created,
            schedule,
            regions,
            photo,
        ) = row
        label = profession.split()[0]
        people.append(
            {
                "id": uid(f"pro-{key}"),
                "name": name,
                "photo_url": photo_url(photo),
                "profession": profession,
                "category_ids": [category_id(slug) for slug in slugs],
                "specialties": specialties,
                "city": city,
                "state": "SC",
                "region": region,
                "bio": (
                    f"{name.split()[0]} atende famílias da Grande Florianópolis como {profession.lower()}. "
                    "Perfil fictício, criado para demonstrar a busca do SeniorHub. "
                    f"A região de referência é {region}."
                ),
                "experience": f"Atuação demonstrativa de {years} anos com famílias que contratam {label.lower()} para pessoas idosas.",
                "years_active": years,
                "services": specialties + [profession],
                "education": [f"Formação demonstrativa em {profession.lower()}."],
                "certifications": ["Certificado demonstrativo. Nenhum registro profissional real."],
                "courses": ["Curso demonstrativo de comunicação com famílias."],
                "regions_served": regions,
                "home_visit": home,
                "in_person": present,
                "remote_visit": key in REMOTE_PROS,
                "availability": availability,
                "schedule": schedule,
                "reference_price": price,
                "price_unit": unit,
                "featured": featured,
                "created_at": created,
            }
        )
    return people


REVIEWS = [
    ("joao", 5), ("joao", 5), ("joao", 4), ("joao", 5),
    ("camila", 5), ("camila", 5), ("camila", 4),
    ("helena", 5), ("helena", 4), ("helena", 4),
    ("maria", 5), ("maria", 5), ("maria", 5),
    ("guilherme", 5), ("guilherme", 3),
    ("jorge", 4), ("enzo", 5), ("marcelo", 4), ("paulo", 5), ("antonio", 4),
    ("vitoria", 5), ("vitoria", 4),
]

COMMENTS = [
    "Chegou no horário combinado e explicou o que faria.",
    "Comunicação clara com a família durante a visita.",
    "Organização boa e postura respeitosa.",
    "A pessoa idosa ficou à vontade com a presença.",
    "Retornou as dúvidas da família no mesmo dia.",
    "Pontualidade e calma no atendimento.",
    "Deixou a rotina do dia mais simples.",
    "Perfil fictício: comentário só para demonstrar a nota.",
]

AUTHORS = ["Camila R.", "Eduardo S.", "Lívia M.", "Renata P.", "Tiago A.", "Beatriz N.", "Hugo F.", "Sandra L."]


def build_reviews() -> list[dict]:
    items = []
    for index, (key, rating) in enumerate(REVIEWS, start=1):
        items.append(
            {
                "id": uid(f"review-{index}"),
                "professional_id": uid(f"pro-{key}"),
                "author_name": AUTHORS[index % len(AUTHORS)],
                "rating": rating,
                "comment": COMMENTS[index % len(COMMENTS)],
                "created_at": f"2026-{(index % 9) + 1:02d}-{(index % 27) + 1:02d}T14:00:00-03:00",
            }
        )
    return items


JOBS = [
    ("01", "ana", "Fisioterapia em casa para Maria", "fisioterapia", "Mobilidade", "ana", ["maria"], 1, "Florianópolis", "SC", "Rua das Gaivotas, 120, Agronômica", True, "Visitas em casa, sem alterar a rotina do fim de semana.", ["seg", "qua", "sex"], "08:30–10:00", "4h30 por semana", "3 vezes por semana", "2026-05-04", "2 meses", 140, "Pix", "hora", "Experiência com pessoas idosas.", "Horário estável.", "aberta", "2026-04-02T09:00:00-03:00"),
    ("02", "ana", "Cuidador diurno para João", "cuidador-de-idosos", "Rotina diurna", "ana", ["joao"], 1, "Florianópolis", "SC", "Rua das Gaivotas, 120, Agronômica", True, "Companhia durante o dia, refeições e caminhada curta.", ["seg", "ter", "qua", "qui", "sex"], "08:00–16:00", "40h por semana", "Dias úteis", "2026-04-20", "Contínuo", 180, "Transferência", "diaria", "Referências de famílias.", "Intervalo para almoço.", "aberta", "2026-04-06T11:00:00-03:00"),
    ("03", "paulo", "Motorista para consultas do Antônio", "transporte-consultas", "Consultas", "paulo", ["antonio"], 1, "São José", "SC", "Avenida Central, 840, Kobrasol", False, "Levar e buscar em consultas já marcadas.", ["ter", "qui"], "13:00–17:00", "Sob demanda", "2 tardes por semana", "2026-04-28", "3 meses", 60, "Dinheiro", "hora", "Pontualidade.", "Ajuda até a recepção.", "aberta", "2026-04-08T15:20:00-03:00"),
    ("04", "helena", "Enfermagem domiciliar para Lúcia", "enfermagem", "Visita de rotina", "helena", ["lucia"], 1, "Palhoça", "SC", "Rua do Sol, 55, Centro", True, "Visitas combinadas na residência.", ["seg", "qua"], "09:00–11:00", "4h por semana", "2 vezes por semana", "2026-05-11", "1 mês", 160, "Pix", "hora", "Comunicação direta com a filha.", "", "aberta", "2026-04-10T08:10:00-03:00"),
    ("05", "ana", "Companhia à tarde para Rosa", "companhia", "Companhia", "ana", ["rosa"], 1, "Biguaçu", "SC", "Rua do Porto, 18, Centro", False, "Tardes de conversa e passeio curto no bairro.", ["ter", "qui"], "14:00–17:00", "6h por semana", "2 tardes", "2026-06-02", "1 mês", 80, "Pix", "hora", "Paciência e conversa.", "", "pausada", "2026-03-18T17:00:00-03:00"),
    ("06", "ana", "Orientação alimentar para Maria", "nutricao", "Rotina alimentar", "ana", ["maria"], 1, "Florianópolis", "SC", "Rua das Gaivotas, 120, Agronômica", True, "Encontro em casa para organizar as refeições da semana.", ["sex"], "10:00–11:30", "1h30", "Semanal", "2026-05-08", "6 encontros", 120, "Pix", "hora", "", "Cardápio simples.", "aberta", "2026-04-12T10:40:00-03:00"),
    ("07", "paulo", "Transporte adaptado para Antônio", "transporte-adaptado", "Cadeira de rodas", "paulo", ["antonio"], 1, "São José", "SC", "Avenida Central, 840, Kobrasol", False, "Trajeto até o centro de reabilitação.", ["qua"], "09:00–12:00", "3h", "Semanal", "2026-02-04", "Encerrado", 95, "Transferência", "hora", "Veículo com rampa.", "", "preenchida", "2026-01-20T09:30:00-03:00"),
    ("08", "helena", "Terapia ocupacional para Lúcia", "terapia-ocupacional", "Autonomia", "helena", ["lucia"], 1, "Palhoça", "SC", "Rua do Sol, 55, Centro", True, "Ajustar a rotina da cozinha e do banheiro.", ["qui"], "15:00–16:30", "1h30", "Semanal", "2026-05-14", "2 meses", 130, "Pix", "hora", "", "", "aberta", "2026-04-14T13:00:00-03:00"),
    ("09", "ana", "Acompanhamento hospitalar do João", "acompanhamento-hospitalar", "Internação", "ana", ["joao"], 1, "Florianópolis", "SC", "Hospital fictício, Centro", False, "Presença durante o período de exames. Vaga cancelada.", ["seg", "ter", "qua"], "08:00–20:00", "12h", "Plantão", "2026-03-01", "Cancelada", 220, "Transferência", "diaria", "", "", "cancelada", "2026-02-25T08:00:00-03:00"),
    ("10", "ana", "Oficina de memória com Rosa", "oficinas-cognitivas", "Memória", "ana", ["rosa"], 1, "Biguaçu", "SC", "Rua do Porto, 18, Centro", True, "Encontros curtos de leitura e jogos.", ["qua"], "15:00–16:00", "1h", "Semanal", "2026-05-20", "8 encontros", 100, "Pix", "hora", "Experiência com grupos pequenos.", "", "aberta", "2026-04-16T16:45:00-03:00"),
    ("11", "paulo", "Cuidador de fim de semana", "cuidador-de-idosos", "Fim de semana", "paulo", ["antonio"], 1, "São José", "SC", "Avenida Central, 840, Kobrasol", True, "Sábados, com almoço incluso na rotina.", ["sab"], "09:00–15:00", "6h", "Semanal", "2026-05-02", "2 meses", 180, "Pix", "diaria", "", "Almoço na casa.", "aberta", "2026-04-18T12:15:00-03:00"),
    ("12", "helena", "Podologia para Lúcia", "podologia", "Cuidados com os pés", "helena", ["lucia"], 1, "Palhoça", "SC", "Rua do Sol, 55, Centro", True, "Atendimento em casa, uma vez por mês.", ["sex"], "11:00–12:00", "1h", "Mensal", "2026-05-29", "3 meses", 110, "Dinheiro", "servico", "", "", "aberta", "2026-04-19T09:50:00-03:00"),
]


def build_jobs() -> list[dict]:
    items = []
    for row in JOBS:
        (
            key, client, title, slug, specialty, _owner, elders, count, city, state, address, home, notes,
            days, schedule, workload, frequency, start, duration, value, payment, unit, requirements, benefits,
            status, created,
        ) = row
        remote_visit = slug in REMOTE_JOB_SLUGS
        in_person = not home or remote_visit
        items.append(
            {
                "id": uid(f"job-{key}"),
                "client_id": uid(f"client-{client}"),
                "title": title,
                "category_id": category_id(slug),
                "specialty": specialty,
                "description": notes + " Conteúdo fictício para demonstrar a listagem de oportunidades do SeniorHub.",
                "professional_type": specialty,
                "elderly_ids": [uid(f"elderly-{elder}") for elder in elders],
                "elderly_count": count,
                "city": city,
                "state": state,
                "address": address,
                "home_visit": home,
                "in_person": in_person,
                "remote_visit": remote_visit,
                "attendance_notes": notes,
                "weekdays": days,
                "schedule": schedule,
                "workload": workload,
                "frequency": frequency,
                "start_date": start,
                "duration": duration,
                "estimated_value": value,
                "payment_method": payment,
                "price_unit": unit,
                "requirements": requirements,
                "benefits": benefits,
                "status": status,
                "created_at": created,
                "updated_at": created,
            }
        )
    return items


FAVORITES = [
    ("ana", "joao", "2026-04-03T10:00:00-03:00"),
    ("ana", "camila", "2026-04-04T10:00:00-03:00"),
    ("ana", "maria", "2026-04-11T10:00:00-03:00"),
    ("paulo", "helena", "2026-04-09T10:00:00-03:00"),
    ("helena", "jorge", "2026-04-15T10:00:00-03:00"),
]


def build_favorites() -> list[dict]:
    return [
        {
            "id": uid(f"fav-{client}-{pro}"),
            "client_id": uid(f"client-{client}"),
            "professional_id": uid(f"pro-{pro}"),
            "created_at": created,
        }
        for client, pro, created in FAVORITES
    ]


def main() -> None:
    clients, elderly = build_people()
    data = {
        "clients": clients,
        "elderly": elderly,
        "professionals": build_professionals(),
        "categories": build_categories(),
        "jobs": build_jobs(),
        "favorites": build_favorites(),
        "reviews": build_reviews(),
    }
    target = ROOT / "basededados.json"
    target.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"clients={len(clients)} elderly={len(elderly)} professionals={len(data['professionals'])} "
        f"categories={len(data['categories'])} jobs={len(data['jobs'])} reviews={len(data['reviews'])} "
        f"favorites={len(data['favorites'])}"
    )


if __name__ == "__main__":
    main()
