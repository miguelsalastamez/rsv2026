from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, List
from ..models.affiliates import AffiliateType, AffiliateStatus

class BaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

class AffiliateBase(BaseSchema):
    type: AffiliateType
    commission_rate: float = 0.05
    commission_rate_weekend: float = 0.07
    meta_count_threshold: int = 5
    commission_rate_after_meta: float = 0.02
    company_name: Optional[str] = None
    tax_id: Optional[str] = None

class AffiliateCreate(AffiliateBase):
    user_id: int

class AffiliateUpdate(BaseModel):
    type: Optional[AffiliateType] = None
    commission_rate: Optional[float] = None
    commission_rate_weekend: Optional[float] = None
    meta_count_threshold: Optional[int] = None
    commission_rate_after_meta: Optional[float] = None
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
    rate_applied: Optional[float] = None
    status: str = "pending"
    is_weekend: bool = False
    is_after_meta: bool = False
    is_lifetime_sale: bool = False

class AffiliateCommission(AffiliateCommissionBase):
    id: int
    affiliate_id: int
    event_id: int
    created_at: datetime

# --- Payouts ---

class PayoutRequestBase(BaseSchema):
    amount: float
    bank_name: str
    account_number: str
    notes: Optional[str] = None

class PayoutRequestCreate(PayoutRequestBase):
    pass

class PayoutRequest(PayoutRequestBase):
    id: int
    affiliate_id: int
    status: str
    currency: str
    processed_at: Optional[datetime] = None
    created_at: datetime
