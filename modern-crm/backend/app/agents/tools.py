from typing import Optional
from langchain.tools import tool
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.models.sales import Lead
import logging

logger = logging.getLogger(__name__)

@tool
def create_lead(nombre: str, email: str, telefono: Optional[str] = None, comentarios: Optional[str] = None):
    """
    Registra un nuevo prospecto (Lead) en el sistema. 
    Llama a esta herramienta cuando el usuario proporcione su información de contacto.
    """
    db = SessionLocal()
    try:
        new_lead = Lead(
            nombre=nombre,
            email=email,
            telefono=telefono,
            comentarios=comentarios,
            source="ai-concierge"
        )
        db.add(new_lead)
        db.commit()
        db.refresh(new_lead)
        return {"status": "success", "lead_id": new_lead.id, "message": "Lead registrado correctamente"}
    except Exception as e:
        logger.error(f"Error creating lead: {e}")
        db.rollback()
        return {"status": "error", "message": str(e)}
    finally:
        db.close()

@tool
def search_services(tipo_evento: str):
    """
    Busca servicios o salones disponibles para un tipo de evento específico.
    """
    # Por ahora es un stub que devuelve opciones predefinidas basándonos en la marca
    options = [
        {"name": "Salón Neon VIP", "capacity": 200, "base_price": 45000},
        {"name": "Terraza Glow", "capacity": 100, "base_price": 25000},
        {"name": "Jardín de los Espejos", "capacity": 500, "base_price": 85000}
    ]
    return {"status": "success", "results": options}
