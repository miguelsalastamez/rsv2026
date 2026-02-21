from sqlalchemy import Column, String, Integer, ForeignKey, Text, Float
from sqlalchemy.orm import relationship
from .base import Base, TimestampMixin

class ClientMemory(Base, TimestampMixin):
    __tablename__ = "client_memories"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=False)
    
    # Categoría: preferencia, restricción, historial, etc.
    fact_type = Column(String(50), default="preference")
    
    # El contenido de la memoria (ej. "Prefiere salones con jardín")
    content = Column(Text, nullable=False)
    
    # Para priorizar memorias si hay muchas
    importance_score = Column(Float, default=1.0)

    client = relationship("Client")
