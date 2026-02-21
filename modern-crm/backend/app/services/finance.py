from sqlalchemy.orm import Session
from ..models.finance import PaymentReceived, SupplierCost, Supplier, PurchaseOrder, PaymentScheduled
from ..models.sales import Contract
from ..schemas import finance as finance_schema
from datetime import datetime
from typing import List

class FinanceService:
    @staticmethod
    def schedule_payment(db: Session, payment_in: finance_schema.PaymentScheduledCreate) -> PaymentScheduled:
        """
        Programa un cobro futuro al cliente (PPC).
        """
        db_payment = PaymentScheduled(**payment_in.model_dump())
        db.add(db_payment)
        db.commit()
        db.refresh(db_payment)
        return db_payment

    @staticmethod
    def get_scheduled_payments(db: Session, contract_id: int) -> List[PaymentScheduled]:
        return db.query(PaymentScheduled).filter(PaymentScheduled.contract_id == contract_id).all()

    @staticmethod
    def register_payment(db: Session, payment_in: finance_schema.PaymentReceivedCreate) -> PaymentReceived:
        """
        Registra un pago recibido y actualiza el saldo del contrato.
        Réplica de la lógica de 'Cobranza' de Tercer Octante.
        """
        db_payment = PaymentReceived(**payment_in.model_dump())
        db.add(db_payment)
        
        # Actualizar saldo en el contrato
        db_contract = db.query(Contract).filter(Contract.id == payment_in.contract_id).first()
        if db_contract:
            db_contract.saldo_pendiente -= payment_in.monto
            
        db.commit()
        db.refresh(db_payment)
        return db_payment

    @staticmethod
    def create_supplier(db: Session, supplier_in: finance_schema.SupplierCreate) -> Supplier:
        db_supplier = Supplier(**supplier_in.model_dump())
        db.add(db_supplier)
        db.commit()
        db.refresh(db_supplier)
        return db_supplier

    @staticmethod
    def add_cost_to_contract(db: Session, cost_in: finance_schema.SupplierCostCreate) -> SupplierCost:
        """Asocia un costo de proveedor a un contrato específico."""
        db_cost = SupplierCost(**cost_in.model_dump())
        db.add(db_cost)
        db.commit()
        db.refresh(db_cost)
        return db_cost

    @staticmethod
    def create_purchase_order(db: Session, folio: str) -> PurchaseOrder:
        """Crea una Orden de Compra (COM) inicial."""
        db_po = PurchaseOrder(folio=folio, status="pendiente")
        db.add(db_po)
        db.commit()
        db.refresh(db_po)
        return db_po
