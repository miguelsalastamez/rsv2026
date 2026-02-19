from sqlalchemy import Column, Integer, String, JSON
from .base import Base, TimestampMixin

class GlobalConfig(Base, TimestampMixin):
    """
    Configuración global del sistema CRM (Variables de negocio dinámicas).
    """
    __tablename__ = "global_configs"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, index=True, nullable=False) # ej. "max_founder_affiliates"
    value = Column(JSON, nullable=False) # Guardamos el valor en JSON para soportar diversos tipos
    description = Column(String(255), nullable=True)
