from typing import Annotated

from fastapi import APIRouter, Depends, Response

from app.api.deps import get_account
from app.schemas.models import ElderlyOut, ElderlyWrite
from app.services.records import AccountService

router = APIRouter()
item_router = APIRouter()


@router.get("", response_model=list[ElderlyOut])
def list_elderly(client_id: str, account: Annotated[AccountService, Depends(get_account)]):
    return account.list_elderly(client_id)


@router.post("", response_model=ElderlyOut, status_code=201)
def create_elderly(client_id: str, payload: ElderlyWrite, account: Annotated[AccountService, Depends(get_account)]):
    return account.create_elderly(client_id, payload.model_dump())


@item_router.get("/{elderly_id}", response_model=ElderlyOut)
def get_elderly(elderly_id: str, account: Annotated[AccountService, Depends(get_account)]):
    return account.get_elderly(elderly_id)


@item_router.put("/{elderly_id}", response_model=ElderlyOut)
def update_elderly(elderly_id: str, payload: ElderlyWrite, account: Annotated[AccountService, Depends(get_account)]):
    return account.update_elderly(elderly_id, payload.model_dump())


@item_router.delete("/{elderly_id}", status_code=204)
def delete_elderly(elderly_id: str, account: Annotated[AccountService, Depends(get_account)]):
    account.delete_elderly(elderly_id)
    return Response(status_code=204)
