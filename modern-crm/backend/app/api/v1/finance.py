from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...core.database import get_db
from ...services.finance import FinanceService
from ...schemas import finance as finance_schema

router = APIRouter()

# Payments Received
@router.post("/payments-received", response_model=finance_schema.PaymentReceived)
def register_payment(payment: finance_schema.PaymentReceivedCreate, db: Session = Depends(get_db)):
    return FinanceService.register_payment(db=db, payment_in=payment)

# Payments Scheduled (PPC)
@router.post("/payments-scheduled", response_model=finance_schema.PaymentScheduled)
def schedule_payment(payment: finance_schema.PaymentScheduledCreate, db: Session = Depends(get_db)):
    return FinanceService.schedule_payment(db=db, payment_in=payment)

@router.get("/contracts/{contract_id}/scheduled-payments", response_model=List[finance_schema.PaymentScheduled])
def list_scheduled_payments(contract_id: int, db: Session = Depends(get_db)):
    return FinanceService.get_scheduled_payments(db, contract_id=contract_id)

# Suppliers
@router.post("/suppliers", response_model=finance_schema.Supplier)
def create_supplier(supplier: finance_schema.SupplierCreate, db: Session = Depends(get_db)):
    return FinanceService.create_supplier(db=db, supplier_in=supplier)

# Supplier Costs
@router.post("/costs", response_model=finance_schema.SupplierCost)
def add_cost(cost: finance_schema.SupplierCostCreate, db: Session = Depends(get_db)):
    return FinanceService.add_cost_to_contract(db=db, cost_in=cost)

# Purchase Orders
@router.post("/purchase-orders", response_model=finance_schema.PurchaseOrder)
def create_po(folio: str, db: Session = Depends(get_db)):
    return FinanceService.create_purchase_order(db=db, folio=folio)
