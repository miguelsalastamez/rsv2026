from fastapi import Depends, HTTPException, status
from typing import List
from ..models.users import User, UserRole
from ..core.database import get_db
from sqlalchemy.orm import Session

# Nota: En una fase posterior implementaremos JWT real. 
# Por ahora simulamos la obtención del usuario actual para definir la estructura de permisos.

def get_current_user(db: Session = Depends(get_db)) -> User:
    # TODO: Implementar autenticación JWT real
    # Por ahora devolvemos un Super Admin Dummy para desarrollo
    user = db.query(User).filter(User.role == UserRole.SUPER_ADMIN).first()
    if not user:
        # Fallback si no hay usuarios en la DB
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Autenticación requerida"
        )
    return user

class RoleChecker:
    def __init__(self, allowed_roles: List[UserRole]):
        self.allowed_roles = allowed_roles

    def __call__(self, user: User = Depends(get_current_user)):
        if user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes privilegios suficientes para realizar esta acción"
            )
        return user

# Dependencias pre-configuradas para limpieza en los Routers
require_platform_admin = RoleChecker([UserRole.SUPER_ADMIN])
require_finance = RoleChecker([UserRole.SUPER_ADMIN, UserRole.SUPER_FINANCE, UserRole.STORE_FINANCE])
require_sales = RoleChecker([UserRole.SUPER_ADMIN, UserRole.SUPER_SALES, UserRole.STORE_SALES])

def verify_store_access(store_id: int, user: User = Depends(get_current_user)):
    """
    Verifica que el usuario tenga acceso a una tienda específica.
    Los Super Admins tienen acceso a todas.
    Los roles de tienda solo a la suya.
    """
    if user.role in [UserRole.SUPER_ADMIN, UserRole.SUPER_FINANCE, UserRole.SUPER_MANAGER, UserRole.SUPER_SALES]:
        return True
    
    if user.store_id != store_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes acceso a los datos de esta tienda"
        )
    return True
