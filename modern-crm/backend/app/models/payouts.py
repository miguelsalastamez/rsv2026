from sqlalchemy import Column, Integer, String, ForeignKey, Float, DateTime
from sqlalchemy.orm import relationship
from .base import Base, TimestampMixin
from datetime import datetime

class PayoutRequest(Base, TimestampMixin):
    """
    Solicitud de retiro de comisiones acumuladas por un afiliado.
    """
    __tablename__ = "payout_requests"

    id = Column(Integer, primary_key=True, index=True)
    affiliate_id = Column(Integer, ForeignKey("affiliates.id"))
    
    amount = Column(Float, nullable=False)
    currency = Column(String(3), default="MXN")
    
    # Estatus: pending, approved, rejected, paid
    status = Column(String(50), default="pending")
    
    # Detalles de transferencia
    bank_name = Column(String(100))
    account_number = Column(String(50)) # CLABE
    
    processed_at = Column(DateTime, nullable=True)
    notes = Column(String(255), nullable=True)

    affiliate = relationship("Affiliate")
