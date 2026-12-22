from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.database import get_db
from app.models import Role, Ward
from app.schemas import WardResponse


router = APIRouter(prefix="/wards", tags=["wards"])


@router.get("", response_model=list[WardResponse])
def list_wards(
    db: Session = Depends(get_db),
    _user=Depends(require_roles(Role.ADMINISTRATOR, Role.DOCTOR, Role.NURSE)),
):
    return db.query(Ward).order_by(Ward.name).all()
