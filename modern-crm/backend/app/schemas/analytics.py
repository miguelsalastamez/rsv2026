from pydantic import BaseModel
from typing import List, Dict, Any

class AnalyticsSummary(BaseModel):
    total_leads: int
    total_revenue: float
    active_contracts: int
    conversion_rate: float
    avg_event_value: float

class FunnelStage(BaseModel):
    stage: str
    count: int
    value: float

class AffiliatePerformance(BaseModel):
    name: str
    leads_generated: int
    total_sales: float
    commission_earned: float

class AnalyticsData(BaseModel):
    summary: AnalyticsSummary
    funnel: List[FunnelStage]
    top_affiliates: List[AffiliatePerformance]
