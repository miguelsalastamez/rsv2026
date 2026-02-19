from typing import Annotated, TypedDict, List
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from langchain_openai import ChatOpenAI
from langchain_core.messages import BaseMessage, HumanMessage, SystemMessage
from app.agents.prompts import SYSTEM_PROMPT
from app.agents.tools import create_lead, search_services

# Definición del estado
class AgentState(TypedDict):
    messages: Annotated[List[BaseMessage], "Conversation history"]
    extracted_data: dict

def get_agent():
    # Inicializar el modelo con las herramientas
    tools = [create_lead, search_services]
    model = ChatOpenAI(model="gpt-4o", temperature=0).bind_tools(tools)

    # Definir el nodo del agente
    def call_model(state: AgentState):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + state["messages"]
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

# Instancia global del agente
booking_agent = get_agent()
