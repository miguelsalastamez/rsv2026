from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List
from app.agents import booking_agent
from langchain_core.messages import HumanMessage, AIMessage

router = APIRouter()

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]

class ChatResponse(BaseModel):
    response: str

@router.post("/chat", response_model=ChatResponse)
async def chat_with_agent(request: ChatRequest):
    """
    Endpoint para interactuar con el AI Concierge.
    """
    try:
        # Convertir mensajes de Pydantic a formato LangChain
        langchain_messages = []
        for msg in request.messages:
            if msg.role == "user":
                langchain_messages.append(HumanMessage(content=msg.content))
            else:
                langchain_messages.append(AIMessage(content=msg.content))

        # Ejecutar el agente
        result = booking_agent.invoke({"messages": langchain_messages})
        
        # Obtener el último mensaje del agente
        last_message = result["messages"][-1]
        
        return ChatResponse(response=last_message.content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
