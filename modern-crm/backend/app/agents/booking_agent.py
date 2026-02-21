from typing import Annotated, TypedDict, List
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from langchain_openai import ChatOpenAI
from langchain_core.messages import BaseMessage, HumanMessage, SystemMessage
from app.agents.prompts import SYSTEM_PROMPT
from app.agents.tools import create_lead, store_client_memory, retrieve_client_memory

class AgentState(TypedDict):
    messages: Annotated[List[BaseMessage], "Conversation history"]
    extracted_data: dict
    images: List[str] # Base64 images

def get_agent():
    tools = [create_lead, store_client_memory, retrieve_client_memory]
    model = ChatOpenAI(model="gpt-4o", temperature=0).bind_tools(tools)

    # Definir el nodo del agente
    def call_model(state: AgentState):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + state["messages"]
        
        # Si hay imágenes en el estado, se agregan al último mensaje si es necesario o se procesan
        # Por simplicidad, asumimos que el frontend las envía como parte del historial o en una key aparte
        response = model.invoke(messages)
        return {"messages": [response]}

    # Lógica de enrutamiento
    def should_continue(state: AgentState):
        messages = state['messages']
        last_message = messages[-1]
        if last_message.tool_calls:
            return "tools"
        return END

    # Construir el grafo
    workflow = StateGraph(AgentState)
    
    workflow.add_node("agent", call_model)
    workflow.add_node("tools", ToolNode(tools))

    workflow.set_entry_point("agent")
    workflow.add_conditional_edges("agent", should_continue)
    workflow.add_edge("tools", "agent")

    return workflow.compile()

# Instancia global del agente (manejada con cuidado para no crashear el app si falta la key)
try:
    booking_agent = get_agent()
except Exception as e:
    print(f"⚠️ AVISO: El AI Concierge no pudo iniciarse (falta OPENAI_API_KEY o error de config): {e}")
    booking_agent = None
