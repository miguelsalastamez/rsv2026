import sys
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Añadir el path base para importar app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.models.base import Base
from app.models.users import Store
from app.models.products import Service, Product
from app.models.sales import Event, Client, Contract
from app.models.finance import PaymentReceived, PaymentScheduled, Supplier, SupplierCost, PurchaseOrder

# Configuración de DB para prueba local (SQLite)
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_branding.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def verify():
    # Crear tablas
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    print("--- Verificando Motor de Branding ---")
    
    # 1. Crear una tienda con configuración
    test_store = Store(
        name="Eventos Elite",
        slug="eventos-elite",
        logo_url="https://ejemplo.com/logo-elite.png",
        payment_policies="Anticipo del 50%, resto 15 días antes del evento.",
        legal_clauses=[
            {"title": "Cancelación", "content": "No hay devoluciones para cancelaciones tardías."},
            {"title": "Daños", "content": "El cliente se hace responsable por daños al equipo."}
        ],
        email_templates={
            "welcome": "¡Bienvenido a Eventos Elite! Estamos listos para tu evento."
        },
        whatsapp_settings={
            "reminder": "Hola {cliente}, te recordamos tu evento de mañana."
        }
    )
    
    db.add(test_store)
    db.commit()
    db.refresh(test_store)
    
    print(f"Tienda '{test_store.name}' creada con ID: {test_store.id}")
    
    # 2. Recuperar y validar
    retrieved = db.query(Store).filter(Store.slug == "eventos-elite").first()
    
    assert retrieved.logo_url == "https://ejemplo.com/logo-elite.png"
    assert len(retrieved.legal_clauses) == 2
    assert retrieved.currency == "MXN" # Default
    
    print("✅ Verificación Exitosa: Los campos de Brandy y Legal persisten correctamente.")
    print(f"Logotipo: {retrieved.logo_url}")
    print(f"Cláusulas legales: {len(retrieved.legal_clauses)}")

if __name__ == "__main__":
    verify()
