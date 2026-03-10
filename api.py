import os
import json
import base64
import anthropic
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Any
from src.agent import MetaAdsAgent
from src import meta_api
from src.config import ACCOUNTS, ANTHROPIC_API_KEY

app = FastAPI(title="Seu Gestor de Tráfego Pessoal API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# One agent instance per account_id
_agents: dict[str, MetaAdsAgent] = {}


def get_agent(account_id: str) -> MetaAdsAgent:
    if account_id not in _agents:
        _agents[account_id] = MetaAdsAgent(account_id=account_id)
    return _agents[account_id]


class ChatRequest(BaseModel):
    message: str
    account_id: str = None


class ImageGenRequest(BaseModel):
    prompt: str
    size: str = "1024x1024"
    style: str = "vivid"


class AnalyzeRequest(BaseModel):
    rows: List[Any]
    level: str = "campaign"
    date_preset: str = "last_7d"


@app.get("/api/accounts")
async def list_accounts():
    return {"accounts": ACCOUNTS}


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.post("/api/chat")
async def chat(req: ChatRequest):
    account_id = req.account_id or (ACCOUNTS[0]["id"] if ACCOUNTS else None)
    try:
        result = get_agent(account_id).chat_web(req.message)
        return result
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.post("/api/chat/reset")
async def reset_chat(account_id: str = None):
    aid = account_id or (ACCOUNTS[0]["id"] if ACCOUNTS else None)
    if aid and aid in _agents:
        _agents[aid].reset()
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
async def get_metrics(date_preset: str = "last_7d", level: str = "campaign", breakdown: str = "", account_id: str = None):
    aid = account_id or (ACCOUNTS[0]["id"] if ACCOUNTS else None)
    try:
        result = meta_api.get_metrics(date_preset, level, breakdown or None, account_id=aid)
        if "error" in result:
            err = result["error"]
            msg = err.get("message", str(err)) if isinstance(err, dict) else str(err)
            return JSONResponse(status_code=400, content={"error": msg})
        return result
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.get("/api/ads/creatives")
async def get_ads_creatives(account_id: str = None):
    aid = account_id or (ACCOUNTS[0]["id"] if ACCOUNTS else None)
    try:
        result = meta_api.get_ads_with_creatives(account_id=aid)
        if "error" in result:
            err = result["error"]
            msg = err.get("message", str(err)) if isinstance(err, dict) else str(err)
            return JSONResponse(status_code=400, content={"error": msg})
        return result
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.post("/api/analyze")
async def analyze_metrics(req: AnalyzeRequest):
    level_pt = {"campaign": "campanhas", "adset": "conjuntos de anúncios", "ad": "anúncios"}.get(req.level, req.level)
    data_str = json.dumps(req.rows, ensure_ascii=False, indent=2)
    is_single = len(req.rows) == 1

    if is_single:
        entity = req.rows[0].get("ad_name") or req.rows[0].get("adset_name") or req.rows[0].get("campaign_name") or "item"
        subject = f'o {req.level} "{entity}"'
    else:
        subject = f"estes {len(req.rows)} {level_pt}"

    prompt = f"""Você é especialista em Meta Ads no mercado brasileiro. Analise {subject} abaixo e forneça uma análise completa e acionável.

Período: {req.date_preset}

{data_str}

## Resumo Executivo
(Panorama geral em 2-3 frases — o que está funcionando e o que precisa de atenção)

## Análise por {level_pt.title()}
(Para cada item: destaques positivos e pontos críticos com os números exatos)

## Diagnóstico por Tópico

### Alcance & Frequência
(reach, impressions, frequency — há risco de fadiga de audiência?)

### Custo & Eficiência
(CPM, CPC, gasto — eficiente para o mercado brasileiro?)

### Engajamento
(CTR, cliques, outbound clicks — o criativo ressoa com o público?)

### Conversões
(Se disponível: ROAS, CPA, compras, leads, valor de conversão)

### Vídeo
(Se disponível: visualizações, taxa de conclusão, tempo médio assistido)

## Recomendações Prioritárias
1. (ação mais urgente + impacto esperado)
2. (segunda prioridade)
3. (terceira prioridade)
4. (se relevante)
5. (se relevante)

Benchmarks BR: CTR >2% bom, CPM <R$20 bom, Frequência 1.5–2.5 ideal, ROAS >3x bom, CPC <R$1.50 bom. Use os números exatos dos dados fornecidos."""

    try:
        client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
        response = client.messages.create(
            model="claude-opus-4-6",
            max_tokens=3000,
            messages=[{"role": "user", "content": prompt}],
        )
        return {"analysis": response.content[0].text}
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
