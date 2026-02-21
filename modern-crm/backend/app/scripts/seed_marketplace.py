import json
from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine
from app.models.base import Base
from app.models.users import Store, User, UserRole
from app.models.products import Service, ServiceType, PricingModel

def seed_marketplace():
    db = SessionLocal()
    try:
        # Create a dummy admin user if not exists
        admin = db.query(User).filter(User.email == "admin@reservas.events").first()
        if not admin:
            admin = User(
                email="admin@reservas.events",
                hashed_password="hashedpassword",
                full_name="Marketplace Admin",
                role=UserRole.SUPER_ADMIN,
                is_active=True
            )
            db.add(admin)
            db.flush()
            
        # Create Posadas Saltillo Store
        store = db.query(Store).filter(Store.slug == "posadas-saltillo").first()
        if not store:
            store = Store(
                name="Posadas Saltillo",
                slug="posadas-saltillo",
                logo_url="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=500&q=80"
            )
            db.add(store)
            db.flush()

        # Create Jardin Los Olivos Store
        store2 = db.query(Store).filter(Store.slug == "jardin-los-olivos").first()
        if not store2:
            store2 = Store(
                name="Jardín Los Olivos",
                slug="jardin-los-olivos",
                logo_url="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=500&q=80"
            )
            db.add(store2)
            db.flush()

        
        # Add the main service (Paquete todo incluido)
        service = db.query(Service).filter(Service.name == "Paquetes todo incluido para Posadas").first()
        if not service:
            service = Service(
                name="Paquetes todo incluido para Posadas",
                description="Disfruta de una experiencia inigualable. Ofrecemos acceso exclusivo a zonas privadas, servicio de catering premium y atención personalizada.",
                service_type=ServiceType.PACKAGE,
                base_price=240.0,
                pricing_model=PricingModel.FIXED,
                is_active=True,
                store_id=store.id,
                extras_config=[
                    {
                        "id": "var1",
                        "type": "simple_add",
                        "name": "Meseros",
                        "description": "Personal de servicio para eventos",
                        "price": 850.0,
                        "unit": "uni",
                        "pricing_type": "per_booking"
                    },
                    {
                        "id": "var2",
                        "type": "quantity",
                        "name": "Meseros Premium",
                        "description": "Atención personalizada y bilingüe",
                        "price": 850.0,
                        "unit": "hr",
                        "min": 1,
                        "max": 10,
                        "pricing_type": "per_booking"
                    },
                    {
                        "id": "var3",
                        "type": "select",
                        "name": "Servicio de Staff",
                        "description": "Personal de apoyo por horas",
                        "options": [
                            {"label": "3 Horas de Servicio", "price": 800.0},
                            {"label": "5 Horas de Servicio", "price": 1200.0},
                            {"label": "8 Horas de Servicio", "price": 1800.0}
                        ],
                        "pricing_type": "per_booking"
                    },
                    {
                        "id": "var4",
                        "type": "radio",
                        "name": "Tipo de Menú",
                        "description": "Selecciona el estilo de tu banquete",
                        "options": [
                            {"label": "Menú Formal (3 Tiempos)", "price": 0.0},
                            {"label": "Menú Informal (Buffet)", "price": 0.0}
                        ],
                        "pricing_type": "per_booking"
                    }
                ]
            )
            db.add(service)

        # Add advanced service for Jardin Los Olivos
        service2 = db.query(Service).filter(Service.name == "Boda Premium en Jardín").first()
        if not service2:
            service2 = Service(
                name="Boda Premium en Jardín",
                description="La mejor experiencia para tu boda al aire libre con opciones totalmente personalizables.",
                service_type=ServiceType.VENUE,
                base_price=1200.0, # Base Price (per booking)
                pricing_model=PricingModel.FIXED,
                is_active=True,
                store_id=store2.id,
                extras_config=[
                    {
                        "id": "jl_var1",
                        "type": "radio",
                        "name": "Tipo de Banquete",
                        "description": "Selecciona el nivel de catering",
                        "options": [
                            {"label": "Básico (1 Tiempo)", "price": 350.0},
                            {"label": "Premium (3 Tiempos)", "price": 750.0},
                            {"label": "VIP (5 Tiempos + Maridaje)", "price": 1250.0}
                        ],
                        "pricing_type": "per_person" # Multiplied by guests
                    },
                    {
                        "id": "jl_var2",
                        "type": "select",
                        "name": "Cena de Desvelados",
                        "description": "Comida extra para la madrugada",
                        "options": [
                            {"label": "Ninguna", "price": 0},
                            {"label": "Chilaquiles", "price": 150.0},
                            {"label": "Tacos al Pastor", "price": 200.0}
                        ],
                        "pricing_type": "per_person" # Multiplied by guests
                    },
                    {
                        "id": "jl_var3",
                        "type": "box",
                        "name": "Barra Libre Nacional",
                        "description": "Bebidas ilimitadas durante el evento",
                        "price": 450.0,
                        "pricing_type": "per_person_per_day" # Multiplied by guests AND days
                    },
                    {
                        "id": "jl_var4",
                        "type": "box",
                        "name": "Pista de Baile Iluminada",
                        "description": "Instalación de pista LED",
                        "price": 5000.0,
                        "pricing_type": "per_booking" # Flat fee per reservation
                    },
                    {
                        "id": "jl_var5",
                        "type": "quantity",
                        "name": "Salas Lounge Extra",
                        "description": "Salas para 10 personas cada una",
                        "price": 1200.0,
                        "min": 0,
                        "max": 5,
                        "pricing_type": "per_booking_per_day" # Multiplied by days
                    }
                ]
            )
            db.add(service2)
            
        db.commit()
        print("Marketplace seeded successfully!")
            
    except Exception as e:
        print(f"Error seeding marketplace: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_marketplace()
