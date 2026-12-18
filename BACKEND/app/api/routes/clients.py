from typing import Annotated

from fastapi import APIRouter, Depends

from app.api.deps import get_account
from app.schemas.models import ClientOut, ClientPublic, ClientWrite, DashboardOut
from app.services.records import AccountService

router = APIRouter()


@router.get("", response_model=list[ClientPublic])
def list_clients(account: Annotated[AccountService, Depends(get_account)]):
    return account.list_clients()


@router.post("", response_model=ClientOut, status_code=201)
def create_client(payload: ClientWrite, account: Annotated[AccountService, Depends(get_account)]):
    return account.create_client(payload.model_dump())


@router.get("/{client_id}", response_model=ClientOut)
def get_client(client_id: str, account: Annotated[AccountService, Depends(get_account)]):
    return account.get_client(client_id)


@router.put("/{client_id}", response_model=ClientOut)
def update_client(client_id: str, payload: ClientWrite, account: Annotated[AccountService, Depends(get_account)]):
    return account.update_client(client_id, payload.model_dump())


@router.get("/{client_id}/dashboard", response_model=DashboardOut)
def client_dashboard(client_id: str, account: Annotated[AccountService, Depends(get_account)]):
    return account.dashboard(client_id)
