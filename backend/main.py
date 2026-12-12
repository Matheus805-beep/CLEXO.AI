
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
from typing import Optional
import os

app = FastAPI(
    title="CLEXO AI",
    description="Personal AI System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = "default"

class ChatResponse(BaseModel):
    assistant: str
    status: str
    timestamp: str

# Memória temporária por sessão
memory = {}

@app.get("/")
def home():
    return {
        "name": "CLEXO AI",
        "version": "1.0.0",
        "status": "online",
        "message": "CLEXO está funcionando!"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    message = request.message.strip()

    if not message:
        return ChatResponse(
            assistant="Você não enviou nenhuma mensagem.",
            status="error",
            timestamp=datetime.now().isoformat()
        )

    session = request.session_id or "default"

    if session not in memory:
        memory[session] = []

    memory[session].append({
        "role": "user",
        "content": message
    })

    answer = (
        "Recebi sua mensagem: " + message +
        ". Meu cérebro de inteligência artificial "
        "ainda será conectado."
    )

    memory[session].append({
        "role": "assistant",
        "content": answer
    })

    return ChatResponse(
        assistant=answer,
        status="demo",
        timestamp=datetime.now().isoformat()
    )

@app.get("/memory/{session_id}")
def get_memory(session_id: str):
    return {
        "session_id": session_id,
        "history": memory.get(session_id, [])
    }

@app.delete("/memory/{session_id}")
def clear_memory(session_id: str):
    memory.pop(session_id, None)
    return {"status": "cleared"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000))
    )
