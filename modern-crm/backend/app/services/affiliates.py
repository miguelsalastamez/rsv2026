from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from ..models.affiliates import Affiliate, AffiliateType, AffiliateStatus, AffiliateCommission
from ..models.settings import GlobalConfig
from ..models.users import User
from ..models.sales import Event, Client
from typing import Optional

class AffiliateService:
    # ... existing methods ...

    @staticmethod
    def calculate_event_commission(db: Session, event_id: int):
        """
        Calcula y registra la comisión para un evento vendido.
        Aplica reglas VB6: Fines de semana, Metas Mensuales y Estatus Fundador.
        """
        event = db.query(Event).filter(Event.id == event_id).first()
        if not event or not event.client or not event.client.padrino_id:
            return None

        affiliate = db.query(Affiliate).filter(Affiliate.id == event.client.padrino_id).first()
        if not affiliate:
            return None

        # 1. Determinar si es fin de semana (Viernes=4, Sábado=5 en Python iso)
        # weekday() es 0=Lunes, 6=Domingo. Viernes=4, Sábado=5.
        is_weekend = event.fecha_evento.weekday() in [4, 5]
        
        # 2. Obtener Tasa Base
        rate = affiliate.commission_rate_weekend if is_weekend else affiliate.commission_rate
        
        # 3. Lógica de Meta Mensual (iNumCtrMeta)
        # Contar ventas del afiliado en el mes actual
        current_month = datetime.now().month
        current_year = datetime.now().year
        
        sales_this_month = db.query(AffiliateCommission).filter(
            AffiliateCommission.affiliate_id == affiliate.id,
            extract('month', AffiliateCommission.created_at) == current_month,
            extract('year', AffiliateCommission.created_at) == current_year
        ).count()
        
        is_after_meta = False
        if sales_this_month >= affiliate.meta_count_threshold:
            rate += affiliate.commission_rate_after_meta
            is_after_meta = True

        # 4. Calcular Monto
        commission_amount = event.precio_real * rate

        # 5. Crear Registro
        db_commission = AffiliateCommission(
            affiliate_id=affiliate.id,
            event_id=event.id,
            amount=commission_amount,
            rate_applied=rate,
            is_weekend=is_weekend,
            is_after_meta=is_after_meta,
            is_lifetime_sale=affiliate.is_lifetime,
            status="pending" # Se acredita (earned) cuando se valide el pago > X%
        )
        
        db.add(db_commission)
        db.commit()
        db.refresh(db_commission)
        return db_commission
    @staticmethod
    def get_max_founders(db: Session) -> int:
        """Obtiene el límite de afiliados fundadores de la configuración global."""
        config = db.query(GlobalConfig).filter(GlobalConfig.key == "max_founder_affiliates").first()
        return config.value if config else 100 # Default a 100 si no existe

    @staticmethod
    def count_active_founders(db: Session) -> int:
        """Cuenta cuántos afiliados vitalicios existen actualmente."""
        return db.query(Affiliate).filter(Affiliate.is_lifetime == True).count()

    @staticmethod
    def promote_to_affiliate(
        db: Session, 
        user_id: int, 
        affiliate_type: AffiliateType,
        commission_rate: float = 0.05
    ) -> Affiliate:
        """
        Promueve a un usuario a Afiliado.
        Verifica automáticamente si califica para el 'Estatus Fundador'.
        """
        # 1. Verificar si ya es afiliado
        existing = db.query(Affiliate).filter(Affiliate.user_id == user_id).first()
        if existing:
            return existing

        # 2. Lógica de Estatus Fundador (Cupos Limitados)
        max_founders = AffiliateService.get_max_founders(db)
        current_founders = AffiliateService.count_active_founders(db)
        
        is_lifetime = False
        if current_founders < max_founders:
            is_lifetime = True

        # 3. Crear el perfil de afiliado
        db_affiliate = Affiliate(
            user_id=user_id,
            type=affiliate_type,
            status=AffiliateStatus.ACTIVE,
            is_lifetime=is_lifetime,
            commission_rate=commission_rate
        )
        
        db.add(db_affiliate)
        db.commit()
        db.refresh(db_affiliate)
        return db_affiliate

    @staticmethod
    def apply_attribution(db: Session, client_id: int, affiliate_id: int):
        """
        Vincula un cliente a un afiliado (Padrino) si no tiene uno todavía.
        Esta es la base de la 'Atribución de por Vida'.
        """
        from ..models.sales import Client
        client = db.query(Client).filter(Client.id == client_id).first()
        if client and not client.padrino_id:
            client.padrino_id = affiliate_id
            db.add(client)
            db.commit()
