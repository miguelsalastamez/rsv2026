from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ...core.database import get_db
from ...models.affiliates import AffiliateType
from ...schemas import affiliates as affiliate_schema
from ...services.affiliates import AffiliateService
from ...core.security import RoleChecker
from ...models.users import UserRole

router = APIRouter()

# Solo Super Admin puede promover a afiliados o cambiar configuraciones
admin_only = RoleChecker([UserRole.SUPER_ADMIN])

@router.post("/promote/{user_id}", response_model=affiliate_schema.Affiliate)
def promote_user(
    user_id: int,
    type: AffiliateType,
    commission_rate: float = 0.05,
    db: Session = Depends(get_db),
    # _: bool = Depends(admin_only) 
):
    """
    Promueve a un usuario a Afiliado (B2B, B2C o Interno).
    Verifica automáticamente el cupo de 'Afiliados Fundadores'.
    """
    try:
        affiliate = AffiliateService.promote_to_affiliate(
            db=db,
            user_id=user_id,
            affiliate_type=type,
            commission_rate=commission_rate
        )
        return affiliate
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/me", response_model=affiliate_schema.Affiliate)
def get_my_affiliate_profile(
    db: Session = Depends(get_db),
    # current_user = Depends(get_current_user)
):
    # Placeholder: Obtener el perfil del usuario autenticado
    # Por ahora manual para pruebas
    from ...models.affiliates import Affiliate
    affiliate = db.query(Affiliate).first()
    if not affiliate:
        raise HTTPException(status_code=404, detail="Perfil de afiliado no encontrado")
    return affiliate

from ...models.affiliates import Affiliate, AffiliateCommission
from ...models.payouts import PayoutRequest

@router.get("/me/commissions", response_model=List[affiliate_schema.AffiliateCommission])
def get_my_commissions(
    db: Session = Depends(get_db),
    # current_user = Depends(get_current_user)
):
    """Obtiene el historial de comisiones del afiliado actual."""
    # Placeholder: Usar el primero para pruebas
    affiliate = db.query(Affiliate).first()
    if not affiliate:
        raise HTTPException(status_code=404, detail="Perfil no encontrado")
        
    return db.query(AffiliateCommission).filter(
        AffiliateCommission.affiliate_id == affiliate.id
    ).order_by(AffiliateCommission.created_at.desc()).all()

@router.post("/me/payouts", response_model=affiliate_schema.PayoutRequest)
def request_payout(
    payout_in: affiliate_schema.PayoutRequestCreate,
    db: Session = Depends(get_db),
    # current_user = Depends(get_current_user)
):
    """Solicita el retiro de comisiones acumuladas."""
    # Placeholder: Usar el primero para pruebas
    affiliate = db.query(Affiliate).first()
    if not affiliate:
        raise HTTPException(status_code=404, detail="Perfil no encontrado")
    
    # Validar saldo (simplificado: suma de todas las comisiones 'earned' - payouts previos)
    # Por ahora solo registramos la solicitud
    db_payout = PayoutRequest(
        affiliate_id=affiliate.id,
        amount=payout_in.amount,
        bank_name=payout_in.bank_name,
        account_number=payout_in.account_number,
        notes=payout_in.notes,
        status="pending"
    )
    
    db.add(db_payout)
    db.commit()
    db.refresh(db_payout)
    return db_payout

@router.get("/stats", response_model=dict)
def get_affiliate_stats(db: Session = Depends(get_db)):
    """Muestra estadísticas de cupos para afiliados fundadores."""
    max_founders = AffiliateService.get_max_founders(db)
    current_founders = AffiliateService.count_active_founders(db)
    return {
        "max_founder_spots": max_founders,
        "active_founders": current_founders,
        "remaining_spots": max_founders - current_founders
    }
