from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ...core.database import get_db
from ...services.sales import SalesService
from ...schemas import sales as sales_schema

router = APIRouter()

@router.post("/wordpress-lead", response_model=sales_schema.Event)
def receive_wordpress_lead(lead: sales_schema.LeadCreate, db: Session = Depends(get_db)):
    """
    Webhook que recibe prospectos de WordPress (Reservas.Events).
    Aplica la unificación con la base de datos de Clientes de Tercer Octante.
    """
    try:
        return SalesService.process_lead_unification(db=db, lead_in=lead)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al procesar lead: {str(e)}")
