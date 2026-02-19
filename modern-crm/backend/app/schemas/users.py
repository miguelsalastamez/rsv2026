from pydantic import BaseModel, HttpUrl, EmailStr
from typing import Optional, List, Dict, Any
from .sales import BaseSchema

class StoreBase(BaseSchema):
    name: str
    slug: str
    is_active: bool = True
    commission_rate: float = 0.0
    logo_url: Optional[str] = None
    payment_policies: Optional[str] = None
    legal_clauses: Optional[List[Dict[str, Any]]] = None # Lista de cláusulas (título, contenido)
    email_templates: Optional[Dict[str, Any]] = None # Diccionario de plantillas por tipo
    whatsapp_settings: Optional[Dict[str, Any]] = None
    timezone: str = "America/Mexico_City"
    currency: str = "MXN"

class StoreCreate(StoreBase):
    pass

class StoreUpdate(BaseModel):
    name: Optional[str] = None
    logo_url: Optional[str] = None
    payment_policies: Optional[str] = None
    legal_clauses: Optional[List[Dict[str, Any]]] = None
    email_templates: Optional[Dict[str, Any]] = None
    whatsapp_settings: Optional[Dict[str, Any]] = None
    timezone: Optional[str] = None
    currency: Optional[str] = None

class Store(StoreBase):
    id: int

    class Config:
        from_attributes = True

class UserBase(BaseSchema):
    email: EmailStr
    full_name: Optional[str] = None
    role: str
    is_active: bool = True
    store_id: Optional[int] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int

    class Config:
        from_attributes = True
