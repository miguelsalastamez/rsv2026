from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import time

from .api.v1 import sales, finance, webhooks, products, stores, affiliates, agents, kanban
from .core.config import settings
from .core.database import engine
from .models.base import Base
# Import all models to register them with Base
from .models import users, affiliates, products, sales, finance, settings

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="API de vanguardia para la gestión de eventos e integración con IA",
    version=settings.VERSION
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
app.include_router(sales.router, prefix=f"{settings.API_V1_STR}/sales", tags=["sales"])
app.include_router(finance.router, prefix=f"{settings.API_V1_STR}/finance", tags=["finance"])
app.include_router(webhooks.router, prefix=f"{settings.API_V1_STR}/webhooks", tags=["webhooks"])
app.include_router(products.router, prefix=f"{settings.API_V1_STR}/products", tags=["products"])
app.include_router(stores.router, prefix=f"{settings.API_V1_STR}/stores", tags=["stores"])
app.include_router(affiliates.router, prefix=f"{settings.API_V1_STR}/affiliates", tags=["affiliates"])
app.include_router(agents.router, prefix=f"{settings.API_V1_STR}/agents", tags=["ai-concierge"])
app.include_router(kanban.router, prefix=f"{settings.API_V1_STR}/kanban", tags=["kanban"])

@app.get("/health")
async def health_check():
    return {
        "status": "online",
        "timestamp": time.time(),
        "system": settings.PROJECT_NAME,
        "version": settings.VERSION
    }

@app.get("/")
async def root():
    return {"message": "Bienvenido al ecosistema de IA de Tercer Octante & Reservas.Events"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
