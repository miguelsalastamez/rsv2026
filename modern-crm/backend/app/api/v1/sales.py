from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List
from app.core.database import SessionLocal
from app.models.sales import Event, Client, EventStatus
from app.services.sales import SalesService
from app.services.pdf_service import PDFContractService
from app.schemas import sales as sales_schema

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/leads", response_model=List[sales_schema.Lead])
def get_leads(db: Session = Depends(get_db)):
    return SalesService.get_all_leads(db=db)

@router.post("/events", response_model=sales_schema.Event)
def create_event(event: sales_schema.EventCreate, db: Session = Depends(get_db)):
    return SalesService.create_event(db=db, event_in=event)

@router.post("/leads", response_model=sales_schema.Event)
def create_lead(lead: sales_schema.LeadCreate, db: Session = Depends(get_db)):
    """
    Crea un lead completo: busca/crea el cliente y registra el evento.
    Ideal para cotizaciones rápidas o manuales.
    """
    return SalesService.process_lead_unification(db=db, lead_in=lead)

@router.get("/events/{event_id}/contract")
def download_event_contract(event_id: int, db: Session = Depends(get_db)):
    """
    Genera y descarga el contrato en PDF para un evento específico.
    """
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Evento no encontrado")
    
    # Preparar datos para el PDF
    event_data = {
        "folio": f"CTR-{event.id:04d}",
        "client_name": event.client.nombre if event.client else "Sin Nombre",
        "client_email": event.client.email if event.client else "sin@email.com",
        "client_phone": event.client.telefono if event.client else "N/A",
        "event_type": event.tipo_evento or "Evento General",
        "event_date": event.fecha_evento.strftime("%d/%m/%Y") if event.fecha_evento else "Por definir",
        "location": event.salon or event.direccion or "Sin ubicación",
        "guests": event.invitados,
        "start_time": event.hora_inicio.strftime("%H:%M") if event.hora_inicio else "00:00",
        "end_time": event.hora_fin.strftime("%H:%M") if event.hora_fin else "00:00",
        "list_price": event.precio_lista,
        "total_price": event.precio_real,
        "discounts": event.precio_lista - event.precio_real
    }
    
    pdf_buffer = PDFContractService.generate_event_contract(event_data)
    
    return StreamingResponse(
        pdf_buffer, 
        media_type="application/pdf", 
        headers={"Content-Disposition": f"attachment; filename=Contrato_{event_data['folio']}.pdf"}
    )

@router.post("/contracts/{event_id}", response_model=sales_schema.Contract)
def create_contract(event_id: int, folio: str, db: Session = Depends(get_db)):
    try:
        return SalesService.convert_to_contract(db=db, event_id=event_id, folio=folio)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
