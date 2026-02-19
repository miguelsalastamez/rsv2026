from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Any, Dict
from datetime import datetime
from ..models.products import ServiceType, PricingModel

# Base Schema
class BaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

# Product Schemas
class ProductBase(BaseSchema):
    name: str
    sku: Optional[str] = None
    stock: int = 0
    unit_price: float = 0.0
    is_active: bool = True

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    id: int
    created_at: datetime
    updated_at: datetime

# Service Schemas
class ServiceBase(BaseSchema):
    name: str
    description: Optional[str] = None
    service_type: ServiceType = ServiceType.OTHER
    default_duration_minutes: int = 30
    min_slot_increment: int = 30
    base_price: float = 0.0
    pricing_model: PricingModel = PricingModel.FIXED
    extras_config: List[Dict[str, Any]] = []
    packages_config: List[Dict[str, Any]] = []
    is_active: bool = True

class ServiceCreate(ServiceBase):
    pass

class Service(ServiceBase):
    id: int
    created_at: datetime
    updated_at: datetime
