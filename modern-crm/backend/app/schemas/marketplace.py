from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Any
from .sales import BaseSchema

class ServicePublic(BaseSchema):
    id: int
    name: str
    description: Optional[str] = None
    service_type: str
    base_price: float
    extras_config: Optional[Any] = None
    packages_config: Optional[Any] = None

class StorePublic(BaseSchema):
    id: int
    name: str
    slug: str
    logo_url: Optional[str] = None
    services: List[ServicePublic] = []
