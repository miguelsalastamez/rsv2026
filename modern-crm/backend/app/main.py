from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import time

from .api.v1 import (
    sales as sales_router, 
    finance as finance_router, 
    webhooks as webhooks_router, 
    products as products_router, 
    stores as stores_router, 
    affiliates as affiliates_router, 
    agents as agents_router, 
    kanban as kanban_router,
    analytics as analytics_router,
    public as public_router
)
from .core.config import settings as app_settings
from .core.database import engine
from .models.base import Base
# Import all models to register them with Base
from .models import users, affiliates, products, sales, finance, settings, payouts, agents

app = FastAPI(
    title=app_settings.PROJECT_NAME,
    description="API de vanguardia para la gestión de eventos e integración con IA",
    version=app_settings.VERSION
)

# Crear tablas al iniciar (para desarrollo local sin Alembic)
Base.metadata.create_all(bind=engine)

# Configuración de CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registro de Routers
app.include_router(sales_router.router, prefix=f"{app_settings.API_V1_STR}/sales", tags=["sales"])
app.include_router(finance_router.router, prefix=f"{app_settings.API_V1_STR}/finance", tags=["finance"])
app.include_router(webhooks_router.router, prefix=f"{app_settings.API_V1_STR}/webhooks", tags=["webhooks"])
app.include_router(products_router.router, prefix=f"{app_settings.API_V1_STR}/products", tags=["products"])
app.include_router(stores_router.router, prefix=f"{app_settings.API_V1_STR}/stores", tags=["stores"])
app.include_router(affiliates_router.router, prefix=f"{app_settings.API_V1_STR}/affiliates", tags=["affiliates"])
app.include_router(agents_router.router, prefix=f"{app_settings.API_V1_STR}/agents", tags=["ai-concierge"])
app.include_router(kanban_router.router, prefix=f"{app_settings.API_V1_STR}/kanban", tags=["kanban"])
app.include_router(analytics_router.router, prefix=f"{app_settings.API_V1_STR}/analytics", tags=["analytics"])
app.include_router(public_router.router, prefix=f"{app_settings.API_V1_STR}/public", tags=["public"])

@app.get("/health")
async def health_check():
    return {
        "status": "online",
        "timestamp": time.time(),
        "system": app_settings.PROJECT_NAME,
        "version": app_settings.VERSION
    }

@app.get("/")
async def root():
    return {"message": "Bienvenido al ecosistema de IA de Tercer Octante & Reservas.Events"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
