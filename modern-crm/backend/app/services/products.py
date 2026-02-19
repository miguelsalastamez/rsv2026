from sqlalchemy.orm import Session
from datetime import datetime
from ..models.products import Service, Product, PricingModel
from ..schemas import products as product_schema
from ..schemas import sales as sales_schema

class ProductService:
    @staticmethod
    def create_service(db: Session, service_in: product_schema.ServiceCreate) -> Service:
        db_service = Service(**service_in.model_dump())
        db.add(db_service)
        db.commit()
        db.refresh(db_service)
        return db_service

    @staticmethod
    def get_services(db: Session, skip: int = 0, limit: int = 100):
        return db.query(Service).offset(skip).limit(limit).all()

    @staticmethod
    def calculate_event_price(db: Session, event_in: sales_schema.EventCreate) -> float:
        """
        Lógica maestra de cotización (Réplica mejorada de Reservas.Events):
        Calcula el precio base + extras basado en el modelo de precios del servicio.
        """
        if not event_in.service_id:
            return event_in.precio_lista

        service = db.query(Service).filter(Service.id == event_in.service_id).first()
        if not service:
            return event_in.precio_lista

        total = 0.0
        
        # 1. Calcular Precio Base según el modelo
        if service.pricing_model == PricingModel.FIXED:
            total = service.base_price
        elif service.pricing_model == PricingModel.PER_QUANTITY:
            total = service.base_price * event_in.invitados
        elif service.pricing_model == PricingModel.PER_HOUR:
            # Calcular duración en horas
            if event_in.hora_inicio and event_in.hora_fin:
                duration_hours = (datetime.combine(datetime.min, event_in.hora_fin) - 
                                 datetime.combine(datetime.min, event_in.hora_inicio)).seconds / 3600
                total = service.base_price * duration_hours
            else:
                total = service.base_price # Fallback a base si no hay horas
        
        # 2. Sumar Extras (Repeaters)
        # event_in.selected_extras: [{"extra_id_in_config": 0, "quantity": 5}, ...]
        for selected in event_in.selected_extras:
            extra_idx = selected.get("extra_id_in_config")
            if extra_idx is not None and extra_idx < len(service.extras_config):
                extra = service.extras_config[extra_idx]
                qty = selected.get("quantity", 1)
                
                extra_price = extra.get("price", 0.0)
                extra_type = extra.get("type", "per_order")
                
                if extra_type == "per_order":
                    total += extra_price
                elif extra_type == "per_quantity":
                    total += extra_price * qty
                elif extra_type == "per_item": # Por día/evento (similar a fixed extra)
                    total += extra_price
                    
        return total

    @staticmethod
    def create_product(db: Session, product_in: product_schema.ProductCreate) -> Product:
        db_product = Product(**product_in.model_dump())
        db.add(db_product)
        db.commit()
        db.refresh(db_product)
        return db_product
