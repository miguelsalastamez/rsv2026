from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, Enum, Float, JSON
from sqlalchemy.orm import relationship
import enum
from .base import Base, TimestampMixin

class AffiliateType(enum.Enum):
    B2C_SOCIAL = "b2c_social"      # Amas de casa, planners, influencers
    B2B_CORPORATE = "b2b_corporate" # Maquiladoras, departamentos de compras
    INTERNAL_SALES = "internal"     # Vendedores de la empresa (Modo Concierge)

class AffiliateStatus(enum.Enum):
    PENDING = "pending"
    ACTIVE = "active"
    INACTIVE = "inactive"

class Affiliate(Base, TimestampMixin):
    """
    Perfil de Afiliado/Promotor. 
    Se vincula a un User pero mantiene su propia lógica comercial.
    """
    __tablename__ = "affiliates"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    type = Column(Enum(AffiliateType), default=AffiliateType.B2C_SOCIAL)
    status = Column(Enum(AffiliateStatus), default=AffiliateStatus.PENDING)
    
    # Estatus Especial
    is_lifetime = Column(Boolean, default=False) # Estatus Fundador (Comisión de por vida)
    
    # Datos Corporativos (Si aplica)
    company_name = Column(String(255), nullable=True)
    tax_id = Column(String(50), nullable=True) # RFC
    
    # Configuración de Comisiones
    commission_rate = Column(Float, default=0.0) # Porcentaje base (ej. 0.05 para 5%)
    
    # Relaciones
    user = relationship("User", back_populates="affiliate_profile")
    commissions = relationship("AffiliateCommission", back_populates="affiliate")

class AffiliateCommission(Base, TimestampMixin):
    """
    Registro de comisiones generadas por ventas/referidos.
    """
    __tablename__ = "affiliate_commissions"

    id = Column(Integer, primary_key=True, index=True)
    affiliate_id = Column(Integer, ForeignKey("affiliates.id"))
    event_id = Column(Integer, ForeignKey("events.id"))
    
    amount = Column(Float, nullable=False)
    status = Column(String(50), default="pending") # pending, earned, paid
    
    # Atribución
    is_lifetime_sale = Column(Boolean, default=False) # Indica si se generó por estatus vitalicio
    
    affiliate = relationship("Affiliate", back_populates="commissions")
