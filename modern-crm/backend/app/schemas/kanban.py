from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

class KanbanItem(BaseModel):
    id: int
    title: str
    subtitle: Optional[str] = None
    status: str
    type: str  # "lead" or "event"
    amount: float = 0.0
    date: Optional[datetime] = None

class KanbanColumn(BaseModel):
    id: str
    title: str
    items: List[KanbanItem]

class KanbanData(BaseModel):
    columns: List[KanbanColumn]
