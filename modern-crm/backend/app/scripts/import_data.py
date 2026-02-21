import csv
import re
import os
from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine
from app.models.users import User, UserRole
from app.models.affiliates import Affiliate, AffiliateType, AffiliateStatus
from app.models.base import Base
# Import all other models to ensure they are registered with Base
from app.models import sales, finance, products, settings
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password):
    return pwd_context.hash(password)

def extract_email(text):
    if not text:
        return None
    match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', text)
    return match.group(0) if match else None

def import_clients():
    # Create tables if they don't exist
    Base.metadata.create_all(bind=engine)
    
    csv_path = "/Users/miguelsalassilver/Documents/Antigravity/CRM-market place -RESERVAS.EVENTS/Tercer Octante Representaciones/Sistema3erOctante/BKP20250724/clientes_final.csv"
    
    if not os.path.exists(csv_path):
        print(f"Error: CSV file not found at {csv_path}")
        return

    db = SessionLocal()
    try:
        with open(csv_path, mode='r', encoding='utf-8-sig') as csvfile:
            reader = csv.DictReader(csvfile)
            count = 0
            for row in reader:
                full_name = (row['Nombre'] or "Sin Nombre")[:255]
                raw_email = row['Email']
                clean_email = extract_email(raw_email)
                
                # If no email found, create a dummy one using ID
                if not clean_email:
                    clean_email = f"{row['ID'].lower()}@reservas.events"
                
                # Check if user already exists
                existing_user = db.query(User).filter(User.email == clean_email).first()
                if existing_user:
                    continue
                
                # Create User
                user = User(
                    email=clean_email,
                    hashed_password=get_password_hash("reservas2026"), # Default password
                    full_name=full_name,
                    role=UserRole.CLIENT,
                    is_active=True
                )
                db.add(user)
                db.flush() # Get user.id
                
                # Create Affiliate Profile
                affiliate = Affiliate(
                    user_id=user.id,
                    type=AffiliateType.B2C_SOCIAL,
                    status=AffiliateStatus.ACTIVE,
                    company_name=None,
                    commission_rate=0.05 # Default 5%
                )
                db.add(affiliate)
                
                count += 1
                if count % 100 == 0:
                    db.commit()
                    print(f"Imported {count} clients...")
            
            db.commit()
            print(f"Import complete! Total clients imported: {count}")
            
    except Exception as e:
        print(f"An error occurred: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    import_clients()
