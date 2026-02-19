from sqlalchemy import Column, String, Float, ForeignKey, DateTime, Integer, Text, Boolean
from sqlalchemy.orm import relationship
from .base import Base, TimestampMixin

class PaymentType(Base, TimestampMixin):
    __tablename__ = "payment_methods"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), nullable=False) # Efectivo, Transferencia, Tarjeta

class PaymentReceived(Base, TimestampMixin):
    __tablename__ = "payments_received"

    id = Column(Integer, primary_key=True, index=True)
    contract_id = Column(Integer, ForeignKey("contracts.id"))
    
    # Multi-tenancy
    store_id = Column(Integer, ForeignKey("stores.id"))
    
    monto = Column(Float, nullable=False)
    fecha_pago = Column(DateTime)
    folio_recibo = Column(String(50))
    metodo_pago_id = Column(Integer, ForeignKey("payment_methods.id"))
    comentarios = Column(Text)
    
    contract = relationship("Contract", back_populates="payments_received")

class PaymentScheduled(Base, TimestampMixin):
    """Programación de cobros al cliente (PPC)"""
    __tablename__ = "payments_scheduled"

    id = Column(Integer, primary_key=True, index=True)
    contract_id = Column(Integer, ForeignKey("contracts.id"))
    
    # Multi-tenancy
    store_id = Column(Integer, ForeignKey("stores.id"))
    
    monto_esperado = Column(Float, nullable=False)
    fecha_limite = Column(DateTime)
    pagado = Column(Boolean, default=False)

class Supplier(Base, TimestampMixin):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(255), nullable=False)
    email = Column(String(255))
    telefono = Column(String(50))
    especialidad = Column(String(100)) # Banquetes, Música, etc.
    
    costs = relationship("SupplierCost", back_populates="supplier")

class SupplierCost(Base, TimestampMixin):
    """Costos programados asociados a un contrato (CPP)"""
    __tablename__ = "supplier_costs"

    id = Column(Integer, primary_key=True, index=True)
    contract_id = Column(Integer, ForeignKey("contracts.id"))
    supplier_id = Column(Integer, ForeignKey("suppliers.id"))
    
    # Multi-tenancy
    store_id = Column(Integer, ForeignKey("stores.id"))
    
    monto = Column(Float, nullable=False)
    monto_pagado = Column(Float, default=0.0)
    descripcion = Column(Text)
    
    # Vinculación con Orden de Compra (COM)
    purchase_order_id = Column(Integer, ForeignKey("purchase_orders.id"), nullable=True)
    
    contract = relationship("Contract", back_populates="supplier_costs")
    supplier = relationship("Supplier", back_populates="costs")
    purchase_order = relationship("PurchaseOrder", back_populates="costs")

class PurchaseOrder(Base, TimestampMixin):
    """Órdenes de Compra (COM)"""
    __tablename__ = "purchase_orders"

    id = Column(Integer, primary_key=True, index=True)
    folio = Column(String(50), unique=True, index=True) # COM-XXXX
    status = Column(String(50), default="pendiente") # pendiente, autorizada, pagada
    total = Column(Float, default=0.0)
    
    costs = relationship("SupplierCost", back_populates="purchase_order")
