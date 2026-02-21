from typing import Optional
from langchain.tools import tool
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.models.sales import Lead, Client
from app.models.agents import ClientMemory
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
def store_client_memory(client_email: str, content: str, fact_type: str = "preference"):
    """
    Guarda un dato importante sobre el cliente en su memoria a largo plazo.
    Úsalo para recordar preferencias, restricciones o detalles personales.
    """
    db = SessionLocal()
    try:
        # Buscar el cliente por email
        client = db.query(Client).filter(Client.email == client_email).first()
        if not client:
            return {"status": "error", "message": "Cliente no encontrado. Registra el lead primero."}
        
        new_memory = ClientMemory(
            client_id=client.id,
            fact_type=fact_type,
            content=content
        )
        db.add(new_memory)
        db.commit()
        return {"status": "success", "message": f"Dato recordado: {content}"}
    except Exception as e:
        db.rollback()
        return {"status": "error", "message": str(e)}
    finally:
        db.close()

@tool
def retrieve_client_memory(client_email: str):
    """
    Recupera todo lo que el sistema recuerda sobre un cliente específico.
    Llama a esto al inicio de una conversación si conoces el email del cliente.
    """
    db = SessionLocal()
    try:
        client = db.query(Client).filter(Client.email == client_email).first()
        if not client:
            return {"status": "info", "message": "No hay historial previo para este cliente."}
        
        memories = db.query(ClientMemory).filter(ClientMemory.client_id == client.id).all()
        if not memories:
            return {"status": "info", "message": "El cliente existe pero no tiene preferencias guardadas."}
        
        facts = [f"[{m.fact_type}] {m.content}" for m in memories]
        return {"status": "success", "memory": "\n".join(facts)}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        db.close()
