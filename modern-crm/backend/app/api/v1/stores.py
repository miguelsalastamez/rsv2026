from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ...core.database import get_db
from ...models.users import Store, UserRole
from ...schemas import users as users_schema
from ...core.security import RoleChecker

router = APIRouter()

# Dependencia para verificar que el usuario es ADMIN de la tienda o SUPER_ADMIN
allow_store_admin = RoleChecker([UserRole.SUPER_ADMIN, UserRole.STORE_ADMIN])

@router.get("/me", response_model=users_schema.Store)
def get_my_store(
    db: Session = Depends(get_db),
    # TODO: Obtener store_id del usuario actual autenticado
    # Por ahora usaremos un store_id de prueba o el primero si no hay contexto
):
    """
    Obtiene la configuración actual de la tienda del usuario.
    """
    # Placeholder: Para el MVP/Pruebas, obtenemos la primera tienda
    store = db.query(Store).first()
    if not store:
        raise HTTPException(status_code=404, detail="Tienda no encontrada")
    return store

@router.patch("/config", response_model=users_schema.Store)
def update_store_config(
    config_in: users_schema.StoreUpdate,
    db: Session = Depends(get_db),
    # current_user = Depends(get_current_user)
):
    """
    Actualiza la configuración de branding, legal y comunicación de la tienda.
    """
    # Placeholder: Usar la tienda del usuario autenticado
    store = db.query(Store).first()
    if not store:
        raise HTTPException(status_code=404, detail="Tienda no encontrada")
    
    update_data = config_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(store, field, value)
    
    db.add(store)
    db.commit()
    db.refresh(store)
    return store

# Endpoint para Super Admin: Listar todas las tiendas
@router.get("/", response_model=List[users_schema.Store], dependencies=[Depends(RoleChecker([UserRole.SUPER_ADMIN]))])
def list_stores(db: Session = Depends(get_db)):
    return db.query(Store).all()
