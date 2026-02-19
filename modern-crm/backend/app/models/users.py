from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, Enum, Float, JSON, Text
from sqlalchemy.orm import relationship
import enum
from .base import Base, TimestampMixin

class UserRole(enum.Enum):
    # Roles Globales (Plataforma)
    SUPER_ADMIN = "super_admin"
    SUPER_FINANCE = "super_finance"
    SUPER_MANAGER = "super_manager"
    SUPER_SALES = "super_sales"
    
    # Roles de Tienda (Proveedores)
    STORE_ADMIN = "store_admin"
    STORE_FINANCE = "store_finance"
    STORE_MANAGER = "store_manager"
    STORE_SALES = "store_sales"
    
    # Cliente
    CLIENT = "client"

class Store(Base, TimestampMixin):
    """
    Representa una 'Tienda' o Proveedor dentro del Marketplace.
    """
    __tablename__ = "stores"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    slug = Column(String(100), unique=True, index=True)
    is_active = Column(Boolean, default=True)
    commission_rate = Column(Float, default=0.0) # Comisión que paga la tienda a la plataforma

    # --- Configuración de Branding & Personalización ---
    logo_url = Column(String(255), nullable=True) # URL del logotipo de la tienda
    payment_policies = Column(Text, nullable=True) # Políticas de pago dinámicas
    legal_clauses = Column(JSON, nullable=True) # Repetidor de cláusulas legales (JSONB)
    email_templates = Column(JSON, nullable=True) # Plantillas personalizadas de correo
    whatsapp_settings = Column(JSON, nullable=True) # Configuración de mensajes de WhatsApp

    # Configuración de Negocio (Defaults)
    timezone = Column(String(50), default="America/Mexico_City")
    currency = Column(String(3), default="MXN")

    users = relationship("User", back_populates="store")
    services = relationship("Service", back_populates="store")

class User(Base, TimestampMixin):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255))
    role = Column(Enum(UserRole), default=UserRole.CLIENT)
    is_active = Column(Boolean, default=True)
    
    # Relación con Tienda (Multi-tenancy)
    # Los Super Admins pueden tener store_id = None
    store_id = Column(Integer, ForeignKey("stores.id"), nullable=True)
    store = relationship("Store", back_populates="users")

    # --- Afiliación ---
    affiliate_profile = relationship("Affiliate", back_populates="user", uselist=False)
