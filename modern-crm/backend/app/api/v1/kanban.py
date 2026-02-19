from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.models.sales import Lead, Event, EventStatus
from app.schemas.kanban import KanbanData, KanbanColumn, KanbanItem
from typing import List

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=KanbanData)
def get_kanban_board(db: Session = Depends(get_db)):
    """
    Retorna los datos del tablero Kanban agrupados por estado.
    """
    # Definición de las columnas
    column_defs = [
        {"cid": "nuevo", "title": "Nuevos (Leads)", "statuses": ["active", EventStatus.NUEVO]},
        {"cid": "cotizado", "title": "Cotizados", "statuses": [EventStatus.CON_PRESUPUESTO]},
        {"cid": "por-cerrar", "title": "Por Cerrar", "statuses": [EventStatus.POR_CERRAR]},
        {"cid": "cerrado", "title": "Vendido / Cerrado", "statuses": [EventStatus.VENDIDO]}
    ]

    columns = []

    for col_def in column_defs:
        items = []
        
        # Obtener Leads que coincidan con el estado (si aplica)
        if "active" in col_def["statuses"]:
            leads = db.query(Lead).filter(Lead.status == "active").all()
            for l in leads:
                items.append(KanbanItem(
                    id=l.id,
                    title=l.nombre or "Prospecto sin nombre",
                    subtitle=l.email,
                    status="nuevo",
                    type="lead",
                    date=l.created_at
                ))

        # Obtener Eventos
        event_statuses = [s for s in col_def["statuses"] if isinstance(s, EventStatus)]
        if event_statuses:
            events = db.query(Event).filter(Event.status.in_(event_statuses)).all()
            for e in events:
                items.append(KanbanItem(
                    id=e.id,
                    title=f"{e.tipo_evento} - {e.client.nombre if e.client else 'S/N'}",
                    subtitle=e.salon or "Sin salón asignado",
                    status=col_def["cid"],
                    type="event",
                    amount=e.precio_real,
                    date=e.fecha_evento
                ))
        
        columns.append(KanbanColumn(
            id=col_def["cid"],
            title=col_def["title"],
            items=items
        ))

    return KanbanData(columns=columns)

@router.post("/update-status")
def update_item_status(item_id: int, item_type: str, new_status: str, db: Session = Depends(get_db)):
    """
    Actualiza el estado de un lead o evento al moverlo en el Kanban.
    """
    if item_type == "lead":
        item = db.query(Lead).filter(Lead.id == item_id).first()
        if item:
            item.status = "active" if new_status == "nuevo" else "converted"
    else:
        item = db.query(Event).filter(Event.id == item_id).first()
        if item:
            # Mapeo de columnas Kanban a EventStatus
            status_map = {
                "nuevo": EventStatus.NUEVO,
                "cotizado": EventStatus.CON_PRESUPUESTO,
                "por-cerrar": EventStatus.POR_CERRAR,
                "cerrado": EventStatus.VENDIDO
            }
            if new_status in status_map:
                item.status = status_map[new_status]
    
    db.commit()
    return {"status": "success"}
