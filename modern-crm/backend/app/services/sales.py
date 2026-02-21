from sqlalchemy.orm import Session
from ..models.sales import Client, Event, Contract, EventStatus
from ..schemas import sales as sales_schema
from datetime import datetime

class SalesService:
    @staticmethod
    def create_client(db: Session, client_in: sales_schema.ClientCreate) -> Client:
        db_client = Client(**client_in.model_dump())
        db.add(db_client)
        db.commit()
        db.refresh(db_client)
        return db_client

    @staticmethod
    def create_event(db: Session, event_in: sales_schema.EventCreate) -> Event:
        db_event = Event(**event_in.model_dump())
        db.add(db_event)
        db.commit()
        db.refresh(db_event)
        return db_event

    @staticmethod
    def convert_to_contract(db: Session, event_id: int, folio: str) -> Contract:
        """
        Traduce la regla de negocio: 'Un contrato solo existe vinculado a un evento'.
        Congela el monto total basado en el precio_real del evento.
        """
        db_event = db.query(Event).filter(Event.id == event_id).first()
        if not db_event:
            raise ValueError("Evento no encontrado")
            
        # Actualizar status del evento
        db_event.status = EventStatus.VENDIDO
        
        db_contract = Contract(
            event_id=event_id,
            folio=folio,
            fecha_firma=datetime.utcnow(),
            monto_total=db_event.precio_real,
            saldo_pendiente=db_event.precio_real
        )
        
        db.add(db_contract)
        db.commit()
        db.refresh(db_contract)
        
        # --- Automatización Fase 4: Cálculo de Comisiones ---
        try:
            from .affiliates import AffiliateService
            AffiliateService.calculate_event_commission(db=db, event_id=event_id)
        except Exception as e:
            # No bloqueamos la creación del contrato si falla el cálculo de comisión (logger.error)
            print(f"Error calculando comisión: {e}")
            
        return db_contract

    @staticmethod
    def process_lead_unification(db: Session, lead_in: sales_schema.LeadCreate) -> Event:
        """
        Lógica de Unificación (Observación del Usuario):
        1. Busca si el cliente ya existe por email.
        2. Si existe, vincula el nuevo evento a ese cliente.
        3. Si no existe, crea un nuevo cliente y luego el evento.
        """
        existing_client = db.query(Client).filter(Client.email == lead_in.email).first()
        
        if existing_client:
            # Cliente encontrado, vinculamos el evento directamente
            client_id = existing_client.id
            # Si el cliente no tiene padrino y el lead trae un affiliate_id, se lo asignamos
            if not existing_client.padrino_id and lead_in.affiliate_id:
                existing_client.padrino_id = lead_in.affiliate_id
                db.add(existing_client)
        else:
            # Cliente nuevo, lo creamos primero con su respectivo padrino (afiliado)
            new_client = Client(
                nombre=lead_in.nombre,
                email=lead_in.email,
                telefono=lead_in.telefono,
                padrino_id=lead_in.affiliate_id # Atribución de por vida desde el día 1
            )
            db.add(new_client)
            db.commit()
            db.refresh(new_client)
            client_id = new_client.id
            
        # Creamos el evento asociado al cliente (nuevo o existente)
        db_event = Event(
            client_id=client_id,
            tipo_evento=lead_in.tipo_evento,
            fecha_evento=lead_in.fecha_evento,
            invitados=lead_in.invitados,
            direccion=lead_in.direccion,
            status=EventStatus.NUEVO,
            precio_lista=lead_in.precio_lista,
            precio_real=lead_in.precio_lista, # Por defecto, el precio real inicia como el de lista
            created_by_affiliate_id=lead_in.affiliate_id # Atribución de origen del evento
        )
        db.add(db_event)
        db.commit()
        db.refresh(db_event)
        return db_event

    @staticmethod
    def get_client_by_email(db: Session, email: str) -> Client:
        return db.query(Client).filter(Client.email == email).first()
