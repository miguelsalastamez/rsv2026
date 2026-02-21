from pydantic import BaseModel, EmailStr, ConfigDict
from datetime import datetime, time
from typing import Optional, List, Dict, Any
from ..models.sales import EventStatus

# Base Schema
class BaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

# Client Schemas
class ClientBase(BaseSchema):
    nombre: str
    apellido: Optional[str] = None
    email: Optional[EmailStr] = None
    telefono: Optional[str] = None
    razon_social: Optional[str] = None
    rfc: Optional[str] = None

class ClientCreate(ClientBase):
    padrino_id: Optional[int] = None

class Client(ClientBase):
    id: int
    created_at: datetime
    updated_at: datetime

# Event Schemas
class EventBase(BaseSchema):
    tipo_evento: str
    fecha_evento: Optional[datetime] = None
    hora_inicio: Optional[time] = None
    hora_fin: Optional[time] = None
    invitados: int = 0
    direccion: Optional[str] = None
    salon: Optional[str] = None
    service_id: Optional[int] = None
    precio_lista: float = 0.0
    precio_real: float = 0.0
    status: EventStatus = EventStatus.NUEVO
    selected_extras: List[Dict[str, Any]] = [] # Replicate cart items

class EventCreate(EventBase):
    client_id: int
    created_by_affiliate_id: Optional[int] = None

class Event(EventBase):
    id: int
    client_id: int
    created_at: datetime
    updated_at: datetime

# Contract Schemas
class ContractBase(BaseSchema):
    folio: str
    fecha_firma: Optional[datetime] = None
    monto_total: float
    saldo_pendiente: float = 0.0

class ContractCreate(ContractBase):
    event_id: int

class Contract(ContractBase):
    id: int
    event_id: int
    created_at: datetime
    updated_at: datetime
# Lead Schemas
class LeadCreate(BaseSchema):
    nombre: str
    email: EmailStr
    telefono: Optional[str] = None
    tipo_evento: str
    fecha_evento: Optional[datetime] = None
    invitados: int = 0
    direccion: Optional[str] = None
    precio_lista: float = 0.0
    comentarios: Optional[str] = None
    external_id: Optional[str] = None
    source: str = "wordpress"
    affiliate_id: Optional[int] = None # Nuevo campo de atribución

class Lead(LeadCreate):
    id: int
    created_at: datetime
    updated_at: datetime
