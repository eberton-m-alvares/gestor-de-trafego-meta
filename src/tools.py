from . import meta_api

# Tools that modify data and require user confirmation before execution
WRITE_TOOLS = {
    "update_campaign_status",
    "update_campaign_budget",
    "update_adset_status",
    "update_ad_status",
    "create_campaign",
    "create_adset",
    "generate_and_upload_image",
    "upload_image_from_url",
    "create_ad_creative",
    "create_ad",
}

TOOLS = [
    {
        "name": "list_campaigns",
        "description": "Lista todas as campanhas da conta com status, objetivo e orçamento.",
        "input_schema": {
            "type": "object",
            "properties": {},
            "required": [],
        },
    },
    {
        "name": "get_campaign_insights",
        "description": "Retorna métricas de performance de uma campanha específica (impressões, cliques, CTR, CPM, CPC, conversões, CPA, ROAS, gasto).",
        "input_schema": {
            "type": "object",
            "properties": {
                "campaign_id": {
                    "type": "string",
                    "description": "ID da campanha (ex: 120200123456789)",
                },
                "date_preset": {
                    "type": "string",
                    "description": "Período dos dados. Opções: today, yesterday, last_3d, last_7d, last_14d, last_28d, last_30d, last_90d, this_month, last_month",
                    "enum": ["today", "yesterday", "last_3d", "last_7d", "last_14d", "last_28d", "last_30d", "last_90d", "this_month", "last_month"],
                },
            },
            "required": ["campaign_id"],
        },
    },
    {
        "name": "get_account_insights",
        "description": "Retorna relatório geral da conta com todas as campanhas, com opção de breakdown por período ou dimensão.",
        "input_schema": {
            "type": "object",
            "properties": {
                "date_preset": {
                    "type": "string",
                    "description": "Período dos dados.",
                    "enum": ["today", "yesterday", "last_3d", "last_7d", "last_14d", "last_28d", "last_30d", "last_90d", "this_month", "last_month"],
                },
                "breakdown": {
                    "type": "string",
                    "description": "Dimensão de breakdown opcional. Ex: age, gender, placement, device_platform",
                },
            },
            "required": [],
        },
    },
    {
        "name": "update_campaign_status",
        "description": "Pausa ou ativa uma campanha. Requer confirmação do usuário antes de executar.",
        "input_schema": {
            "type": "object",
            "properties": {
                "campaign_id": {
                    "type": "string",
                    "description": "ID da campanha",
                },
                "status": {
                    "type": "string",
                    "description": "Novo status da campanha",
                    "enum": ["ACTIVE", "PAUSED"],
                },
            },
            "required": ["campaign_id", "status"],
        },
    },
    {
        "name": "update_campaign_budget",
        "description": "Atualiza o orçamento diário ou lifetime de uma campanha. Requer confirmação do usuário antes de executar.",
        "input_schema": {
            "type": "object",
            "properties": {
                "campaign_id": {
                    "type": "string",
                    "description": "ID da campanha",
                },
                "daily_budget": {
                    "type": "integer",
                    "description": "Novo orçamento diário em centavos (ex: R$50 = 5000)",
                },
                "lifetime_budget": {
                    "type": "integer",
                    "description": "Novo orçamento lifetime em centavos",
                },
            },
            "required": ["campaign_id"],
        },
    },
    {
        "name": "list_adsets",
        "description": "Lista os conjuntos de anúncios (ad sets), opcionalmente filtrados por campanha.",
        "input_schema": {
            "type": "object",
            "properties": {
                "campaign_id": {
                    "type": "string",
                    "description": "ID da campanha para filtrar (opcional). Se omitido, lista todos os ad sets da conta.",
                },
            },
            "required": [],
        },
    },
    {
        "name": "get_adset_insights",
        "description": "Retorna métricas de performance de um ad set específico.",
        "input_schema": {
            "type": "object",
            "properties": {
                "adset_id": {
                    "type": "string",
                    "description": "ID do ad set",
                },
                "date_preset": {
                    "type": "string",
                    "description": "Período dos dados.",
                    "enum": ["today", "yesterday", "last_3d", "last_7d", "last_14d", "last_28d", "last_30d", "last_90d", "this_month", "last_month"],
                },
            },
            "required": ["adset_id"],
        },
    },
    {
        "name": "update_adset_status",
        "description": "Pausa ou ativa um ad set. Requer confirmação do usuário antes de executar.",
        "input_schema": {
            "type": "object",
            "properties": {
                "adset_id": {
                    "type": "string",
                    "description": "ID do ad set",
                },
                "status": {
                    "type": "string",
                    "enum": ["ACTIVE", "PAUSED"],
                },
            },
            "required": ["adset_id", "status"],
        },
    },
    {
        "name": "list_ads",
        "description": "Lista os anúncios, opcionalmente filtrados por ad set.",
        "input_schema": {
            "type": "object",
            "properties": {
                "adset_id": {
                    "type": "string",
                    "description": "ID do ad set para filtrar (opcional).",
                },
            },
            "required": [],
        },
    },
    {
        "name": "get_ad_insights",
        "description": "Retorna métricas de performance de um anúncio específico.",
        "input_schema": {
            "type": "object",
            "properties": {
                "ad_id": {
                    "type": "string",
                    "description": "ID do anúncio",
                },
                "date_preset": {
                    "type": "string",
                    "enum": ["today", "yesterday", "last_3d", "last_7d", "last_14d", "last_28d", "last_30d", "last_90d", "this_month", "last_month"],
                },
            },
            "required": ["ad_id"],
        },
    },
    {
        "name": "update_ad_status",
        "description": "Pausa ou ativa um anúncio específico. Requer confirmação do usuário antes de executar.",
        "input_schema": {
            "type": "object",
            "properties": {
                "ad_id": {
                    "type": "string",
                    "description": "ID do anúncio",
                },
                "status": {
                    "type": "string",
                    "enum": ["ACTIVE", "PAUSED"],
                },
            },
            "required": ["ad_id", "status"],
        },
    },
    {
        "name": "create_campaign",
        "description": "Cria uma nova campanha na conta de anúncios. Requer confirmação do usuário antes de executar. Por padrão, cria pausada (status PAUSED).",
        "input_schema": {
            "type": "object",
            "properties": {
                "name": {
                    "type": "string",
                    "description": "Nome da campanha",
                },
                "objective": {
                    "type": "string",
                    "description": "Objetivo da campanha.",
                    "enum": [
                        "OUTCOME_AWARENESS",
                        "OUTCOME_TRAFFIC",
                        "OUTCOME_ENGAGEMENT",
                        "OUTCOME_LEADS",
                        "OUTCOME_SALES",
                        "OUTCOME_APP_PROMOTION",
                    ],
                },
                "status": {
                    "type": "string",
                    "description": "Status inicial da campanha. Padrão: PAUSED.",
                    "enum": ["ACTIVE", "PAUSED"],
                },
                "daily_budget": {
                    "type": "integer",
                    "description": "Orçamento diário em centavos (ex: R$50 = 5000). Mutuamente exclusivo com lifetime_budget.",
                },
                "lifetime_budget": {
                    "type": "integer",
                    "description": "Orçamento total (lifetime) em centavos. Mutuamente exclusivo com daily_budget.",
                },
                "bid_strategy": {
                    "type": "string",
                    "description": "Estratégia de lance. Ex: LOWEST_COST_WITHOUT_CAP, LOWEST_COST_WITH_BID_CAP, COST_CAP.",
                    "enum": ["LOWEST_COST_WITHOUT_CAP", "LOWEST_COST_WITH_BID_CAP", "COST_CAP"],
                },
            },
            "required": ["name", "objective"],
        },
    },
    {
        "name": "get_facebook_pages",
        "description": "Lista as páginas do Facebook vinculadas à conta. Necessário para obter o page_id ao criar criativos de anúncio.",
        "input_schema": {
            "type": "object",
            "properties": {},
            "required": [],
        },
    },
    {
        "name": "list_ad_images",
        "description": "Lista as imagens existentes na biblioteca de imagens da conta de anúncios (hash, nome, dimensões, URL de preview).",
        "input_schema": {
            "type": "object",
            "properties": {},
            "required": [],
        },
    },
    {
        "name": "generate_and_upload_image",
        "description": "Gera uma imagem publicitária usando DALL-E 3 (IA) com base em um prompt descritivo, e faz o upload automático para a biblioteca de imagens da conta Meta. Retorna o hash da imagem para uso em criativos. Requer OPENAI_API_KEY no .env.",
        "input_schema": {
            "type": "object",
            "properties": {
                "prompt": {
                    "type": "string",
                    "description": "Descrição detalhada da imagem a ser gerada. Inclua estilo, cores, elementos visuais, tom da marca.",
                },
                "name": {
                    "type": "string",
                    "description": "Nome para identificar a imagem na biblioteca da Meta (opcional).",
                },
                "size": {
                    "type": "string",
                    "description": "Dimensões da imagem. Use 1024x1024 para feed quadrado, 1792x1024 para banner horizontal, 1024x1792 para stories/reels.",
                    "enum": ["1024x1024", "1792x1024", "1024x1792"],
                },
            },
            "required": ["prompt"],
        },
    },
    {
        "name": "upload_image_from_url",
        "description": "Faz o download de uma imagem a partir de uma URL pública e a envia para a biblioteca de imagens da conta Meta. Retorna o hash da imagem.",
        "input_schema": {
            "type": "object",
            "properties": {
                "image_url": {
                    "type": "string",
                    "description": "URL pública da imagem a ser enviada (JPG, PNG, etc.)",
                },
                "name": {
                    "type": "string",
                    "description": "Nome para identificar a imagem na biblioteca da Meta (opcional).",
                },
            },
            "required": ["image_url"],
        },
    },
    {
        "name": "create_ad_creative",
        "description": "Cria um criativo de anúncio (ad creative) combinando uma imagem (via hash), texto (copy), link de destino e página do Facebook. O criativo é o 'layout visual' do anúncio — deve ser criado antes do anúncio em si. Requer confirmação do usuário.",
        "input_schema": {
            "type": "object",
            "properties": {
                "name": {
                    "type": "string",
                    "description": "Nome interno do criativo",
                },
                "page_id": {
                    "type": "string",
                    "description": "ID da Página do Facebook que publica o anúncio. Use get_facebook_pages para obter.",
                },
                "image_hash": {
                    "type": "string",
                    "description": "Hash da imagem obtido após upload (generate_and_upload_image ou upload_image_from_url).",
                },
                "message": {
                    "type": "string",
                    "description": "Texto principal do anúncio (body copy). Ex: 'Aproveite 50% de desconto hoje!'",
                },
                "link": {
                    "type": "string",
                    "description": "URL de destino do anúncio (landing page, site, etc.)",
                },
                "headline": {
                    "type": "string",
                    "description": "Título do anúncio (aparece abaixo da imagem). Ex: 'Oferta por tempo limitado'",
                },
                "description": {
                    "type": "string",
                    "description": "Descrição adicional do link (opcional).",
                },
                "call_to_action_type": {
                    "type": "string",
                    "description": "Botão de CTA do anúncio.",
                    "enum": [
                        "LEARN_MORE",
                        "SHOP_NOW",
                        "SIGN_UP",
                        "CONTACT_US",
                        "BOOK_NOW",
                        "DOWNLOAD",
                        "GET_OFFER",
                        "GET_QUOTE",
                        "SUBSCRIBE",
                        "WATCH_MORE",
                    ],
                },
            },
            "required": ["name", "page_id", "image_hash", "message", "link"],
        },
    },
    {
        "name": "create_ad",
        "description": "Cria o anúncio final associando um criativo (creative) a um conjunto de anúncios (ad set). Este é o último passo para publicar um anúncio. Requer confirmação do usuário. Por padrão, cria pausado (status PAUSED).",
        "input_schema": {
            "type": "object",
            "properties": {
                "name": {
                    "type": "string",
                    "description": "Nome do anúncio",
                },
                "adset_id": {
                    "type": "string",
                    "description": "ID do ad set onde o anúncio será publicado",
                },
                "creative_id": {
                    "type": "string",
                    "description": "ID do criativo criado com create_ad_creative",
                },
                "status": {
                    "type": "string",
                    "description": "Status inicial do anúncio. Padrão: PAUSED.",
                    "enum": ["ACTIVE", "PAUSED"],
                },
            },
            "required": ["name", "adset_id", "creative_id"],
        },
    },
    {
        "name": "create_adset",
        "description": "Cria um novo conjunto de anúncios (ad set) dentro de uma campanha existente. Requer confirmação do usuário antes de executar. Por padrão, cria pausado (status PAUSED). O targeting deve ser um JSON em string com os critérios de segmentação.",
        "input_schema": {
            "type": "object",
            "properties": {
                "name": {
                    "type": "string",
                    "description": "Nome do ad set",
                },
                "campaign_id": {
                    "type": "string",
                    "description": "ID da campanha pai",
                },
                "optimization_goal": {
                    "type": "string",
                    "description": "Objetivo de otimização do ad set.",
                    "enum": [
                        "REACH",
                        "IMPRESSIONS",
                        "LINK_CLICKS",
                        "LANDING_PAGE_VIEWS",
                        "LEAD_GENERATION",
                        "QUALITY_LEAD",
                        "CONVERSIONS",
                        "VALUE",
                        "THRUPLAY",
                        "POST_ENGAGEMENT",
                    ],
                },
                "billing_event": {
                    "type": "string",
                    "description": "Evento de cobrança. Normalmente IMPRESSIONS para a maioria dos objetivos.",
                    "enum": ["IMPRESSIONS", "LINK_CLICKS", "THRUPLAY"],
                },
                "targeting": {
                    "type": "string",
                    "description": "JSON em string com os critérios de segmentação. Ex: '{\"geo_locations\":{\"countries\":[\"BR\"]},\"age_min\":18,\"age_max\":65}'",
                },
                "daily_budget": {
                    "type": "integer",
                    "description": "Orçamento diário em centavos. Mutuamente exclusivo com lifetime_budget.",
                },
                "lifetime_budget": {
                    "type": "integer",
                    "description": "Orçamento total em centavos. Requer end_time. Mutuamente exclusivo com daily_budget.",
                },
                "bid_strategy": {
                    "type": "string",
                    "description": "Estratégia de lance.",
                    "enum": ["LOWEST_COST_WITHOUT_CAP", "LOWEST_COST_WITH_BID_CAP", "COST_CAP"],
                },
                "bid_amount": {
                    "type": "integer",
                    "description": "Valor máximo de lance em centavos. Necessário quando bid_strategy é LOWEST_COST_WITH_BID_CAP ou COST_CAP.",
                },
                "start_time": {
                    "type": "string",
                    "description": "Data/hora de início no formato ISO 8601. Ex: 2025-04-01T00:00:00-0300",
                },
                "end_time": {
                    "type": "string",
                    "description": "Data/hora de término no formato ISO 8601. Obrigatório se usar lifetime_budget.",
                },
                "status": {
                    "type": "string",
                    "description": "Status inicial do ad set. Padrão: PAUSED.",
                    "enum": ["ACTIVE", "PAUSED"],
                },
            },
            "required": ["name", "campaign_id", "optimization_goal", "billing_event", "targeting"],
        },
    },
]


def execute_tool(name: str, inputs: dict, account_id: str = None) -> str:
    try:
        if name == "list_campaigns":
            return str(meta_api.list_campaigns(account_id=account_id))
        elif name == "get_campaign_insights":
            return str(meta_api.get_campaign_insights(
                inputs["campaign_id"],
                inputs.get("date_preset", "last_7d"),
            ))
        elif name == "get_account_insights":
            return str(meta_api.get_account_insights(
                inputs.get("date_preset", "last_7d"),
                inputs.get("breakdown"),
                account_id=account_id,
            ))
        elif name == "update_campaign_status":
            return str(meta_api.update_campaign_status(inputs["campaign_id"], inputs["status"]))
        elif name == "update_campaign_budget":
            return str(meta_api.update_campaign_budget(
                inputs["campaign_id"],
                inputs.get("daily_budget"),
                inputs.get("lifetime_budget"),
            ))
        elif name == "list_adsets":
            return str(meta_api.list_adsets(inputs.get("campaign_id"), account_id=account_id))
        elif name == "get_adset_insights":
            return str(meta_api.get_adset_insights(
                inputs["adset_id"],
                inputs.get("date_preset", "last_7d"),
            ))
        elif name == "update_adset_status":
            return str(meta_api.update_adset_status(inputs["adset_id"], inputs["status"]))
        elif name == "list_ads":
            return str(meta_api.list_ads(inputs.get("adset_id"), account_id=account_id))
        elif name == "get_ad_insights":
            return str(meta_api.get_ad_insights(
                inputs["ad_id"],
                inputs.get("date_preset", "last_7d"),
            ))
        elif name == "update_ad_status":
            return str(meta_api.update_ad_status(inputs["ad_id"], inputs["status"]))
        elif name == "create_campaign":
            return str(meta_api.create_campaign(
                name=inputs["name"],
                objective=inputs["objective"],
                status=inputs.get("status", "PAUSED"),
                daily_budget=inputs.get("daily_budget"),
                lifetime_budget=inputs.get("lifetime_budget"),
                bid_strategy=inputs.get("bid_strategy"),
                account_id=account_id,
            ))
        elif name == "create_adset":
            return str(meta_api.create_adset(
                name=inputs["name"],
                campaign_id=inputs["campaign_id"],
                optimization_goal=inputs["optimization_goal"],
                billing_event=inputs["billing_event"],
                targeting=inputs["targeting"],
                daily_budget=inputs.get("daily_budget"),
                lifetime_budget=inputs.get("lifetime_budget"),
                bid_strategy=inputs.get("bid_strategy"),
                bid_amount=inputs.get("bid_amount"),
                start_time=inputs.get("start_time"),
                end_time=inputs.get("end_time"),
                status=inputs.get("status", "PAUSED"),
                account_id=account_id,
            ))
        elif name == "get_facebook_pages":
            return str(meta_api.get_facebook_pages())
        elif name == "list_ad_images":
            return str(meta_api.list_ad_images(account_id=account_id))
        elif name == "generate_and_upload_image":
            return str(meta_api.generate_and_upload_image(
                prompt=inputs["prompt"],
                name=inputs.get("name"),
                size=inputs.get("size", "1024x1024"),
                account_id=account_id,
            ))
        elif name == "upload_image_from_url":
            return str(meta_api.upload_image_from_url(
                image_url=inputs["image_url"],
                name=inputs.get("name"),
                account_id=account_id,
            ))
        elif name == "create_ad_creative":
            return str(meta_api.create_ad_creative(
                name=inputs["name"],
                page_id=inputs["page_id"],
                image_hash=inputs["image_hash"],
                message=inputs["message"],
                link=inputs["link"],
                headline=inputs.get("headline"),
                description=inputs.get("description"),
                call_to_action_type=inputs.get("call_to_action_type"),
                account_id=account_id,
            ))
        elif name == "create_ad":
            return str(meta_api.create_ad(
                name=inputs["name"],
                adset_id=inputs["adset_id"],
                creative_id=inputs["creative_id"],
                status=inputs.get("status", "PAUSED"),
                account_id=account_id,
            ))
        else:
            return f"Ferramenta desconhecida: {name}"
    except Exception as e:
        return f"Erro ao executar {name}: {e}"
