from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from ...core.database import get_db
from ...models.sales import Lead, Event, Contract, Client
from ...models.affiliates import Affiliate
from ...models.users import User
from ...schemas.analytics import AnalyticsData, AnalyticsSummary, FunnelStage, AffiliatePerformance

router = APIRouter()

@router.get("/summary", response_model=AnalyticsData)
def get_analytics_summary(db: Session = Depends(get_db)):
    # Summary Metrics
    total_leads = db.query(Lead).count()
    
    # Simple revenue calculation from events and contracts
    total_revenue = db.query(func.sum(Event.precio_real)).scalar() or 0.0
    active_contracts = db.query(Contract).count() # Just count contracts for now
    
    # Conversion Rate (Vendido / Total Leads)
    sold_count = db.query(Event).filter(Event.status == "vendido").count()
    conv_rate = (sold_count / total_leads * 100) if total_leads > 0 else 0
    
    avg_val = (total_revenue / sold_count) if sold_count > 0 else 0

    summary = AnalyticsSummary(
        total_leads=total_leads,
        total_revenue=total_revenue,
        active_contracts=active_contracts,
        conversion_rate=round(conv_rate, 2),
        avg_event_value=round(avg_val, 2)
    )

    # Funnel Data
    funnel = [
        FunnelStage(stage="New", count=db.query(Lead).filter(Lead.status == "active").count(), value=0),
        FunnelStage(stage="Quoted", count=db.query(Event).filter(Event.status == "con-presupuesto").count(), value=0),
        FunnelStage(stage="Closing", count=db.query(Event).filter(Event.status == "por-cerrar").count(), value=0),
        FunnelStage(stage="Sold", count=db.query(Event).filter(Event.status == "vendido").count(), value=total_revenue)
    ]

    # Top Affiliates: User -> Affiliate -> Client -> Event
    affiliates_perf = db.query(
        User.full_name.label("name"),
        func.count(Client.id).label("leads"),
        func.sum(Event.precio_real).label("sales")
    ).join(Affiliate, User.id == Affiliate.user_id)\
     .join(Client, Affiliate.id == Client.padrino_id, isouter=True)\
     .join(Event, Client.id == Event.client_id, isouter=True)\
     .group_by(User.full_name)\
     .order_by(func.sum(Event.precio_real).desc().nulls_last())\
     .limit(5).all()

    top_affiliates = [
        AffiliatePerformance(
            name=row.name,
            leads_generated=row.leads,
            total_sales=row.sales or 0.0,
            commission_earned=(row.sales or 0.0) * 0.1 # Example 10%
        ) for row in affiliates_perf
    ]

    return AnalyticsData(
        summary=summary,
        funnel=funnel,
        top_affiliates=top_affiliates
    )
