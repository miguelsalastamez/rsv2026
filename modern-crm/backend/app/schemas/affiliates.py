from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, List
from ..models.affiliates import AffiliateType, AffiliateStatus

class BaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

class AffiliateBase(BaseSchema):
    type: AffiliateType
    commission_rate: float = 0.05
    company_name: Optional[str] = None
    tax_id: Optional[str] = None

class AffiliateCreate(AffiliateBase):
    user_id: int

class AffiliateUpdate(BaseModel):
    type: Optional[AffiliateType] = None
    commission_rate: Optional[float] = None
    company_name: Optional[str] = None
    tax_id: Optional[str] = None
    status: Optional[AffiliateStatus] = None

class Affiliate(AffiliateBase):
    id: int
    user_id: int
    status: AffiliateStatus
    is_lifetime: bool
    created_at: datetime
    updated_at: datetime

class AffiliateCommissionBase(BaseSchema):
    amount: float
    status: str = "pending"
    is_lifetime_sale: bool = False

class AffiliateCommission(AffiliateCommissionBase):
    id: int
    affiliate_id: int
    event_id: int
    created_at: datetime
