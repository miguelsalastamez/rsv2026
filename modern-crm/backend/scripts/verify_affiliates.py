import sys
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime

# Añadir el path base para importar app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.models.base import Base
from app.models.users import User, Store
from app.models.products import Service, Product
from app.models.sales import Event, Client, Lead, Contract, EventStatus
from app.models.finance import PaymentReceived, PaymentScheduled, Supplier, SupplierCost, PurchaseOrder
from app.models.settings import GlobalConfig
from app.models.affiliates import Affiliate, AffiliateType, AffiliateCommission
from app.services.affiliates import AffiliateService
from app.services.sales import SalesService
from app.schemas import sales as sales_schema

# Configuración de DB para prueba local (SQLite)
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_affiliates.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def verify():
    # Crear tablas
    Base.metadata.drop_all(bind=engine) # Limpiar previa
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    print("--- Verificando Módulo de Afiliados (Affiliate OS) ---")
    
    # 1. Configurar cupos limitados (Founder Status)
    config = GlobalConfig(key="max_founder_affiliates", value=2, description="Límite de fundadores")
    db.add(config)
    db.commit()
    print(f"Límite de fundadores configurado a: {config.value}")
    
    # 2. Crear 3 usuarios y promoverlos
    users = []
    for i in range(1, 4):
        u = User(email=f"affiliate{i}@test.com", hashed_password="pw", full_name=f"Afiliado {i}")
        db.add(u)
        db.commit()
        db.refresh(u)
        users.append(u)
        
        aff = AffiliateService.promote_to_affiliate(db, u.id, AffiliateType.B2C_SOCIAL)
        print(f"Usuario {i} promovido. ¿Es Fundador (Lifetime)?: {aff.is_lifetime}")

    # Validar que solo los primeros 2 son fundadores
    affs = db.query(Affiliate).all()
    assert affs[0].is_lifetime == True
    assert affs[1].is_lifetime == True
    assert affs[2].is_lifetime == False
    print("✅ Lógica de Cupos Fundadores: Correcta.")

    # 3. Verificar Atribución Lead-to-Cash
    padrino = affs[0] # El primer fundador
    lead_data = sales_schema.LeadCreate(
        nombre="Cliente VIP",
        email="cliente@vip.com",
        telefono="123456",
        tipo_evento="Boda",
        fecha_evento=datetime.now(),
        invitados=200,
        precio_lista=50000,
        affiliate_id=padrino.id # Atribuido al fundador
    )
    
    print(f"\nProcesando lead atribuido al Afiliado ID: {padrino.id}...")
    event = SalesService.process_lead_unification(db, lead_data)
    
    # Validar que el cliente tiene el padrino_id
    client = db.query(Client).filter(Client.id == event.client_id).first()
    assert client.padrino_id == padrino.id
    assert event.created_by_affiliate_id == padrino.id
    print(f"✅ Atribución Persistente: Cliente '{client.nombre}' vinculado al Padrino {client.padrino_id}")

    # 4. Verificar Modo Concierge (Venta Asistida)
    vendedor_interno = AffiliateService.promote_to_affiliate(db, users[2].id, AffiliateType.INTERNAL_SALES)
    print(f"\nSimulando Venta Asistida por vendedor interno (ID: {vendedor_interno.id})...")
    
    # El vendedor asiste a un nuevo cliente
    concierge_lead = sales_schema.LeadCreate(
        nombre="Cliente Asistido",
        email="asistido@test.com",
        tipo_evento="XV Años",
        affiliate_id=vendedor_interno.id # El vendedor actúa como origen
    )
    
    assisted_event = SalesService.process_lead_unification(db, concierge_lead)
    assert assisted_event.created_by_affiliate_id == vendedor_interno.id
    print(f"✅ Modo Concierge: Evento creado y atribuido al vendedor interno.")

    print("\n--- Verificación de Módulo de Afiliados Exitosa! ---")

if __name__ == "__main__":
    verify()
