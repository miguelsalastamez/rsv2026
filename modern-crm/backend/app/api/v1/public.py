from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...core.database import SessionLocal
from ...models.users import Store
from ...schemas.marketplace import StorePublic
from ...models.sales import Event, EventStatus
from datetime import date
router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/stores/{slug}", response_model=StorePublic)
def get_public_store(slug: str, db: Session = Depends(get_db)):
    """
    Obtiene los detalles públicos de una tienda por su slug.
    Permite el acceso a invitados para ver servicios y generar leads.
    """
    store = db.query(Store).filter(Store.slug == slug).first()
    if not store:
        raise HTTPException(status_code=404, detail="Tienda no encontrada")
    return store

@router.get("/services/{service_id}/availability", response_model=List[date])
def get_service_availability(service_id: int, db: Session = Depends(get_db)):
    """
    Obtiene las fechas bloqueadas para un servicio específico.
    Filtra los eventos que no estén cancelados o perdidos.
    """
    # Buscamos eventos para este servicio que ocupen espacio
    events = db.query(Event).filter(
        Event.service_id == service_id,
        Event.status.notin_([EventStatus.CANCELADO, EventStatus.PERDIDO])
    ).all()
    
    # Extraemos solo las fechas
    blocked_dates = [event.fecha_evento.date() for event in events if event.fecha_evento]
    
    return blocked_dates
