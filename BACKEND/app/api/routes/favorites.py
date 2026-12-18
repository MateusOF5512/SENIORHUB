from typing import Annotated

from fastapi import APIRouter, Depends, Response

from app.api.deps import get_account
from app.schemas.models import FavoriteCreate, FavoriteOut
from app.services.records import AccountService

router = APIRouter()


@router.get("", response_model=list[FavoriteOut])
def list_favorites(client_id: str, account: Annotated[AccountService, Depends(get_account)]):
    return account.list_favorites(client_id)


@router.post("", response_model=FavoriteOut, status_code=201)
def add_favorite(client_id: str, payload: FavoriteCreate, account: Annotated[AccountService, Depends(get_account)]):
    return account.add_favorite(client_id, payload.professional_id)


@router.delete("/{professional_id}", status_code=204)
def remove_favorite(client_id: str, professional_id: str, account: Annotated[AccountService, Depends(get_account)]):
    account.remove_favorite(client_id, professional_id)
    return Response(status_code=204)
