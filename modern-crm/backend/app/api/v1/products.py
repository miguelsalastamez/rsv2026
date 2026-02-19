from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...core.database import get_db
from ...services.products import ProductService
from ...schemas import products as product_schema

router = APIRouter()

@router.post("/services", response_model=product_schema.Service)
def create_service(service: product_schema.ServiceCreate, db: Session = Depends(get_db)):
    return ProductService.create_service(db=db, service_in=service)

@router.get("/services", response_model=List[product_schema.Service])
def list_services(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return ProductService.get_services(db=db, skip=skip, limit=limit)

@router.post("/products", response_model=product_schema.Product)
def create_product(product: product_schema.ProductCreate, db: Session = Depends(get_db)):
    return ProductService.create_product(db=db, product_in=product)
