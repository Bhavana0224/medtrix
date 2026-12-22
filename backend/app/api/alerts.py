from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.database import get_db
from app.models import Alert, AlertStatus, Role
from app.schemas import AlertResponse, AlertStatusUpdate


router = APIRouter(prefix="/alerts", tags=["alerts"])


@router.get("", response_model=list[AlertResponse])
def list_alerts(
    status: AlertStatus | None = None,
    db: Session = Depends(get_db),
    _user=Depends(require_roles(Role.ADMINISTRATOR, Role.DOCTOR, Role.NURSE)),
):
    query = db.query(Alert)
    if status is not None:
        query = query.filter(Alert.status == status)
    return query.order_by(Alert.triggered_at.desc()).all()


@router.patch("/{alert_id}/status", response_model=AlertResponse)
def update_alert_status(
    alert_id: str,
    payload: AlertStatusUpdate,
    db: Session = Depends(get_db),
    user=Depends(require_roles(Role.ADMINISTRATOR, Role.DOCTOR, Role.NURSE)),
):
    alert = db.get(Alert, alert_id)
    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.status = payload.status
    alert.assigned_to_id = user.id
    if payload.status == AlertStatus.ACKNOWLEDGED:
        alert.acknowledged_at = datetime.utcnow()
    db.commit()
    db.refresh(alert)
    return alert
