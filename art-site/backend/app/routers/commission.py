from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.db import get_session
from app.models import CommissionRequest
from app.schemas import CommissionRequestCreate, CommissionRequestUpdate
from app.dependencies import require_admin

router = APIRouter(prefix="/api/commissions", tags=["commissions"])

@router.get("")
def get_commissions(session: Session = Depends(get_session), _: bool = Depends(require_admin)):
    # Logic to retrieve commission requests from the database
    statement = select(CommissionRequest).order_by(CommissionRequest.created_at.desc())
    commissions = session.exec(statement).all()
    return commissions

@router.get("/{commission_id}")
def get_commission(commission_id: int, session: Session = Depends(get_session), _: bool = Depends(require_admin)):
    # Logic to retrieve a specific commission request by ID
    commission = session.get(CommissionRequest, commission_id)
    if not commission:
        raise HTTPException(status_code=404, detail="Commission request not found")
    return commission

@router.post("")
def create_commission(commission: CommissionRequestCreate, session: Session = Depends(get_session)):
    # Logic to create a new commission request in the database
    db_commission = CommissionRequest(**commission.model_dump())
    session.add(db_commission)
    session.commit()
    session.refresh(db_commission)
    return db_commission

@router.patch("/{commission_id}")
def update_commission(commission_id: int, status_update: CommissionRequestUpdate, session: Session = Depends(get_session), _: bool = Depends(require_admin)):
    # Logic to update the status of an existing commission request in the database
    db_commission = session.get(CommissionRequest, commission_id)
    if not db_commission:
        raise HTTPException(status_code=404, detail="Commission request not found")
    for key, value in status_update.model_dump(exclude_unset=True).items():
        if value is None and key in ("status", "commission_type"):
            continue
        setattr(db_commission, key, value)
    session.commit()
    session.refresh(db_commission)
    return db_commission

@router.delete("/{commission_id}")
def delete_commission(commission_id: int, session: Session = Depends(get_session), _: bool = Depends(require_admin)):
    # Logic to delete a commission request from the database
    db_commission = session.get(CommissionRequest, commission_id)
    if not db_commission:
        raise HTTPException(status_code=404, detail="Commission request not found")
    session.delete(db_commission)
    session.commit()
    return {"detail": "Commission request deleted successfully"}