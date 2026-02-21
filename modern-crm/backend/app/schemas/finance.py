from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, List

# Base Schema
class BaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

# Payment Schemas
class PaymentReceivedBase(BaseSchema):
    monto: float
    fecha_pago: Optional[datetime] = None
    folio_recibo: Optional[str] = None
    metodo_pago_id: Optional[int] = None
    comentarios: Optional[str] = None

class PaymentReceivedCreate(PaymentReceivedBase):
    contract_id: int

class PaymentReceived(PaymentReceivedBase):
    id: int
    contract_id: int
    created_at: datetime

# Scheduled Payment Schemas (PPC)
class PaymentScheduledBase(BaseSchema):
    monto_esperado: float
    fecha_limite: Optional[datetime] = None
    pagado: bool = False

class PaymentScheduledCreate(PaymentScheduledBase):
    contract_id: int

class PaymentScheduled(PaymentScheduledBase):
    id: int
    contract_id: int
    created_at: datetime

# Supplier Schemas
class SupplierBase(BaseSchema):
    nombre: str
    email: Optional[str] = None
    telefono: Optional[str] = None
    especialidad: Optional[str] = None

class SupplierCreate(SupplierBase):
    pass

class Supplier(SupplierBase):
    id: int
    created_at: datetime

# Supplier Cost Schemas
class SupplierCostBase(BaseSchema):
    monto_pactado: float
    monto_pagado: float = 0.0
    descripcion: Optional[str] = None

class SupplierCostCreate(SupplierCostBase):
    contract_id: int
    supplier_id: int
    purchase_order_id: Optional[int] = None

class SupplierCost(SupplierCostBase):
    id: int
    contract_id: int
    supplier_id: int
    purchase_order_id: Optional[int] = None
    created_at: datetime

# Purchase Order Schemas
class PurchaseOrderBase(BaseSchema):
    folio: str
    status: str = "pendiente"

class PurchaseOrderCreate(PurchaseOrderBase):
    pass

class PurchaseOrder(PurchaseOrderBase):
    id: int
    created_at: datetime
    updated_at: datetime
