from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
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
        if booking_agent is None:
            return ChatResponse(response="¡Hola! Soy el AI Concierge. Actualmente estoy en modo de mantenimiento porque falta configurar mi llave de OpenAI (OPENAI_API_KEY). Por favor, contacta al administrador.")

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
@router.websocket("/stream")
async def chat_stream(websocket: WebSocket):
    """
    WebSocket para interacción en tiempo real con el AI Concierge.
    """
    await websocket.accept()
    try:
        while True:
            # Recibir mensaje del cliente
            data = await websocket.receive_json()
            user_msg = data.get("message")
            
            if not user_msg:
                continue

            if booking_agent is None:
                await websocket.send_json({"response": "Agente no disponible."})
                continue

            # Ejecutar el agente (en streaming o respuesta completa por ahora)
            # Por ahora mandamos respuesta completa, pero vía WebSocket
            langchain_messages = [HumanMessage(content=user_msg)]
            result = booking_agent.invoke({"messages": langchain_messages})
            last_message = result["messages"][-1]
            
            await websocket.send_json({"response": last_message.content})
            
    except WebSocketDisconnect:
        print("Client disconnected from AI Stream")
    except Exception as e:
        print(f"WS Error: {e}")
        await websocket.close()
