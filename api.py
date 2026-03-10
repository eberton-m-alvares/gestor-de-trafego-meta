import os
import base64
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from src.agent import MetaAdsAgent
from src import meta_api

app = FastAPI(title="Seu Gestor de Tráfego Pessoal API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

agent = MetaAdsAgent()


class ChatRequest(BaseModel):
    message: str


class ImageGenRequest(BaseModel):
    prompt: str
    size: str = "1024x1024"
    style: str = "vivid"


@app.get("/api/health")
async def health():
    return {"status": "ok", "messages": len(agent.messages)}


@app.post("/api/chat")
async def chat(req: ChatRequest):
    try:
        result = agent.chat_web(req.message)
        return result
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.post("/api/chat/reset")
async def reset_chat():
    agent.reset()
    return {"status": "ok"}


@app.post("/api/images/generate")
async def generate_image(req: ImageGenRequest):
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return JSONResponse(
            status_code=400,
            content={"error": "OPENAI_API_KEY não configurada no .env"},
        )
    try:
        from openai import OpenAI

        client = OpenAI(api_key=api_key)
        response = client.images.generate(
            model="dall-e-3",
            prompt=req.prompt,
            size=req.size,
            quality="hd",
            style=req.style,
            n=1,
            response_format="b64_json",
        )
        return {
            "image": response.data[0].b64_json,
            "revised_prompt": response.data[0].revised_prompt,
        }
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.get("/api/metrics")
async def get_metrics(date_preset: str = "last_7d", level: str = "campaign", breakdown: str = ""):
    try:
        result = meta_api.get_metrics(date_preset, level, breakdown or None)
        return result
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.post("/api/images/upload")
async def upload_image(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        b64 = base64.b64encode(contents).decode()
        return {
            "image": b64,
            "filename": file.filename,
            "content_type": file.content_type,
        }
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
