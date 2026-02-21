from sqlalchemy import Column, Integer, String, Float, ForeignKey, JSON, Enum, Boolean
from sqlalchemy.orm import relationship
import enum
from .base import Base, TimestampMixin

class ServiceType(enum.Enum):
    VENUE = "venue"       # Salón
    MUSIC = "music"       # Música (Banda, Mariachi, etc)
    EQUIPMENT = "equipment" # Equipo (Audio, Sillas, etc)
    STAFF = "staff"       # Personal (Meseros, Staff)
    PACKAGE = "package"   # Paquete (Todo Incluido)
    OTHER = "other"       # Otros

class PricingModel(enum.Enum):
    FIXED = "fixed"           # Precio fijo por reserva
    PER_QUANTITY = "per_qty"   # Por cantidad (invitados/unidades)
    PER_HOUR = "per_hour"     # Por hora/bloque de tiempo
    PER_DAY = "per_day"       # Por día completo
    PER_QTY_HOUR = "per_qty_hour" # Cantidad x Hora

class Service(Base, TimestampMixin):
    __tablename__ = "services"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(String, nullable=True)
    service_type = Column(Enum(ServiceType), default=ServiceType.OTHER)
    
    # Configuración de Bloques de Tiempo
    default_duration_minutes = Column(Integer, default=30)
    min_slot_increment = Column(Integer, default=30)
    
    # Precios Base
    base_price = Column(Float, default=0.0)
    pricing_model = Column(Enum(PricingModel), default=PricingModel.FIXED)
    
    # Soporte para Repeaters / Configuración Versátil (HivePress style)
    extras_config = Column(JSON, default=list)
    packages_config = Column(JSON, default=list)
    
    # Multi-tenancy
    store_id = Column(Integer, ForeignKey("stores.id"))
    store = relationship("Store", back_populates="services")
    
    is_active = Column(Boolean, default=True)
    
    # Relaciones
    events = relationship("Event", back_populates="service")

class Product(Base, TimestampMixin):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    sku = Column(String(50), unique=True, index=True)
    stock = Column(Integer, default=0)
    unit_price = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)
    
    # También vinculable a tienda si es necesario en el futuro
    store_id = Column(Integer, ForeignKey("stores.id"), nullable=True)
