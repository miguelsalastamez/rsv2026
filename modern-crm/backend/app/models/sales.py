from sqlalchemy import Column, String, Float, ForeignKey, DateTime, Integer, Enum, Text, Time, JSON
from sqlalchemy.orm import relationship
from .base import Base, TimestampMixin
import enum

class EventStatus(str, enum.Enum):
    NUEVO = "nuevo"
    CON_PRESUPUESTO = "con-presupuesto"
    POR_CERRAR = "por-cerrar"
    VENDIDO = "vendido"
    PERDIDO = "perdido"
    CANCELADO = "cancelado"

class Client(Base, TimestampMixin):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    apellido = Column(String(100))
    email = Column(String(255), unique=True, index=True)
    telefono = Column(String(50))
    razon_social = Column(String(255))
    rfc = Column(String(20))
    
    # --- Atribución de Afiliados ---
    padrino_id = Column(Integer, ForeignKey("affiliates.id"), nullable=True) # Atribución persistente
    
    events = relationship("Event", back_populates="client")

class Lead(Base, TimestampMixin):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    external_id = Column(String(50)) # ID de WordPress/CCT
    source = Column(String(50), default="wordpress")
    status = Column(String(50), default="active")
    
    # Atribución inicial
    affiliate_id = Column(Integer, ForeignKey("affiliates.id"), nullable=True)
    
    # Datos del lead
    nombre = Column(String(100))
    email = Column(String(255))
    telefono = Column(String(50))
    comentarios = Column(Text)

class Event(Base, TimestampMixin):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"))
    
    # --- Atribución del Cierre (Modo Concierge) ---
    created_by_affiliate_id = Column(Integer, ForeignKey("affiliates.id"), nullable=True)
    
    tipo_evento = Column(String(50)) # Bodas, XV años, etc.
    fecha_evento = Column(DateTime)
    invitados = Column(Integer, default=0)
    status = Column(Enum(EventStatus), default=EventStatus.NUEVO)
    
    # Ubicación y logistica
    direccion = Column(Text)
    salon = Column(String(100))
    
    # Vinculación con el Motor de Servicios
    service_id = Column(Integer, ForeignKey("services.id"))
    service = relationship("Service", back_populates="events")
    
    # Horario dinámico (Bloque de tiempo seleccionado)
    hora_inicio = Column(Time)
    hora_fin = Column(Time) # Calculado automáticamente según la duración del servicio
    
    # Finanzas del evento
    precio_lista = Column(Float, default=0.0)
    precio_real = Column(Float, default=0.0) # Con descuentos
    
    # Extras seleccionados (Replicando el carrito de Reservas.Events)
    # Ejemplo: [{"extra_id": 1, "quantity": 10, "unit_price": 50}, ...]
    selected_extras = Column(JSON, default=list)
    
    client = relationship("Client", back_populates="events")
    contract = relationship("Contract", back_populates="event", uselist=False)

class Contract(Base, TimestampMixin):
    __tablename__ = "contracts"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"), unique=True)
    folio = Column(String(50), unique=True, index=True) # CTR-XXXX
    fecha_firma = Column(DateTime)
    monto_total = Column(Float, nullable=False)
    saldo_pendiente = Column(Float, default=0.0)
    
    event = relationship("Event", back_populates="contract")
    payments_received = relationship("PaymentReceived", back_populates="contract")
    supplier_costs = relationship("SupplierCost", back_populates="contract")
