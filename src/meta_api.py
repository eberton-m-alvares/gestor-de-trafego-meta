import os
import json
import base64
import requests
from .config import META_ACCESS_TOKEN, AD_ACCOUNT_ID, BASE_URL


def _get(endpoint: str, params: dict) -> dict:
    params["access_token"] = META_ACCESS_TOKEN
    response = requests.get(f"{BASE_URL}/{endpoint}", params=params)
    return response.json()


def _post(endpoint: str, data: dict) -> dict:
    data["access_token"] = META_ACCESS_TOKEN
    response = requests.post(f"{BASE_URL}/{endpoint}", data=data)
    return response.json()


def list_campaigns(account_id: str = None) -> dict:
    aid = account_id or AD_ACCOUNT_ID
    return _get(
        f"{aid}/campaigns",
        {
            "fields": "id,name,status,objective,daily_budget,lifetime_budget,start_time,stop_time",
            "limit": 100,
        },
    )


def get_campaign_insights(campaign_id: str, date_preset: str = "last_7d") -> dict:
    return _get(
        f"{campaign_id}/insights",
        {
            "fields": "campaign_name,impressions,clicks,ctr,cpm,cpc,spend,actions,cost_per_action_type,purchase_roas",
            "date_preset": date_preset,
        },
    )


def get_account_insights(date_preset: str = "last_7d", breakdown: str = None, account_id: str = None) -> dict:
    aid = account_id or AD_ACCOUNT_ID
    params = {
        "fields": "campaign_name,impressions,clicks,ctr,cpm,cpc,spend,actions,cost_per_action_type,purchase_roas",
        "date_preset": date_preset,
        "level": "campaign",
    }
    if breakdown:
        params["breakdowns"] = breakdown
    return _get(f"{aid}/insights", params)


def update_campaign_status(campaign_id: str, status: str) -> dict:
    return _post(campaign_id, {"status": status})


def update_campaign_budget(campaign_id: str, daily_budget: int = None, lifetime_budget: int = None) -> dict:
    data = {}
    if daily_budget is not None:
        data["daily_budget"] = str(daily_budget)
    if lifetime_budget is not None:
        data["lifetime_budget"] = str(lifetime_budget)
    return _post(campaign_id, data)


def list_adsets(campaign_id: str = None, account_id: str = None) -> dict:
    if campaign_id:
        endpoint = f"{campaign_id}/adsets"
    else:
        endpoint = f"{account_id or AD_ACCOUNT_ID}/adsets"
    return _get(
        endpoint,
        {
            "fields": "id,name,status,daily_budget,lifetime_budget,targeting,bid_strategy,optimization_goal",
            "limit": 100,
        },
    )


def get_adset_insights(adset_id: str, date_preset: str = "last_7d") -> dict:
    return _get(
        f"{adset_id}/insights",
        {
            "fields": "adset_name,impressions,clicks,ctr,cpm,cpc,spend,actions,cost_per_action_type,purchase_roas",
            "date_preset": date_preset,
        },
    )


def update_adset_status(adset_id: str, status: str) -> dict:
    return _post(adset_id, {"status": status})


def list_ads(adset_id: str = None, account_id: str = None) -> dict:
    if adset_id:
        endpoint = f"{adset_id}/ads"
    else:
        endpoint = f"{account_id or AD_ACCOUNT_ID}/ads"
    return _get(
        endpoint,
        {
            "fields": "id,name,status,adset_id,campaign_id,creative",
            "limit": 100,
        },
    )


def get_ad_insights(ad_id: str, date_preset: str = "last_7d") -> dict:
    return _get(
        f"{ad_id}/insights",
        {
            "fields": "ad_name,impressions,clicks,ctr,cpm,cpc,spend,actions,cost_per_action_type,purchase_roas",
            "date_preset": date_preset,
        },
    )


def update_ad_status(ad_id: str, status: str) -> dict:
    return _post(ad_id, {"status": status})


def create_campaign(
    name: str,
    objective: str,
    status: str = "PAUSED",
    daily_budget: int = None,
    lifetime_budget: int = None,
    bid_strategy: str = None,
    special_ad_categories: list = None,
    account_id: str = None,
) -> dict:
    aid = account_id or AD_ACCOUNT_ID
    data = {
        "name": name,
        "objective": objective,
        "status": status,
        "special_ad_categories": "[]" if not special_ad_categories else str(special_ad_categories),
    }
    if daily_budget is not None:
        data["daily_budget"] = str(daily_budget)
    if lifetime_budget is not None:
        data["lifetime_budget"] = str(lifetime_budget)
    if bid_strategy is not None:
        data["bid_strategy"] = bid_strategy
    return _post(f"{aid}/campaigns", data)


def get_facebook_pages() -> dict:
    return _get("me/accounts", {"fields": "id,name,category"})


def list_ad_images(account_id: str = None) -> dict:
    aid = account_id or AD_ACCOUNT_ID
    return _get(
        f"{aid}/adimages",
        {"fields": "hash,name,width,height,url,status,created_time", "limit": 50},
    )


def _upload_image_bytes(image_b64: str, name: str = None, account_id: str = None) -> dict:
    aid = account_id or AD_ACCOUNT_ID
    data = {
        "bytes": image_b64,
        "access_token": META_ACCESS_TOKEN,
    }
    if name:
        data["name"] = name
    response = requests.post(f"{BASE_URL}/{aid}/adimages", data=data)
    return response.json()


def upload_image_from_url(image_url: str, name: str = None, account_id: str = None) -> dict:
    resp = requests.get(image_url, timeout=30)
    resp.raise_for_status()
    image_b64 = base64.b64encode(resp.content).decode()
    return _upload_image_bytes(image_b64, name=name, account_id=account_id)


def generate_and_upload_image(prompt: str, name: str = None, size: str = "1024x1024", account_id: str = None) -> dict:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return {"error": "OPENAI_API_KEY não configurada no .env"}
    try:
        from openai import OpenAI
    except ImportError:
        return {"error": "Pacote 'openai' não instalado. Execute: pip install openai"}

    client = OpenAI(api_key=api_key)
    gen_response = client.images.generate(
        model="dall-e-3",
        prompt=prompt,
        size=size,
        quality="hd",
        n=1,
        response_format="b64_json",
    )
    image_b64 = gen_response.data[0].b64_json
    revised_prompt = gen_response.data[0].revised_prompt

    upload_result = _upload_image_bytes(image_b64, name=name or "AI Generated Image", account_id=account_id)
    return {
        "revised_prompt": revised_prompt,
        "upload_result": upload_result,
    }


def create_ad_creative(
    name: str,
    page_id: str,
    image_hash: str,
    message: str,
    link: str,
    headline: str = None,
    description: str = None,
    call_to_action_type: str = None,
    account_id: str = None,
) -> dict:
    link_data: dict = {
        "image_hash": image_hash,
        "link": link,
        "message": message,
    }
    if headline:
        link_data["name"] = headline
    if description:
        link_data["description"] = description
    if call_to_action_type:
        link_data["call_to_action"] = {"type": call_to_action_type, "value": {"link": link}}

    object_story_spec = {
        "page_id": page_id,
        "link_data": link_data,
    }
    data = {
        "name": name,
        "object_story_spec": json.dumps(object_story_spec),
    }
    return _post(f"{account_id or AD_ACCOUNT_ID}/adcreatives", data)


def create_ad(
    name: str,
    adset_id: str,
    creative_id: str,
    status: str = "PAUSED",
    account_id: str = None,
) -> dict:
    data = {
        "name": name,
        "adset_id": adset_id,
        "creative": json.dumps({"creative_id": creative_id}),
        "status": status,
    }
    return _post(f"{account_id or AD_ACCOUNT_ID}/ads", data)


FULL_INSIGHTS_FIELDS = ",".join([
    "ad_id", "campaign_id", "adset_id",
    "campaign_name", "adset_name", "ad_name",
    "impressions", "reach", "frequency",
    "clicks", "unique_clicks", "ctr", "unique_ctr",
    "cpm", "cpc", "cpp", "spend",
    "actions", "action_values", "cost_per_action_type", "purchase_roas",
    "outbound_clicks", "outbound_clicks_ctr",
    "unique_outbound_clicks",
    "inline_link_clicks", "inline_post_engagement",
    "video_play_actions",
    "video_p25_watched_actions", "video_p50_watched_actions",
    "video_p75_watched_actions", "video_p100_watched_actions",
    "video_avg_time_watched_actions",
    "quality_ranking", "engagement_rate_ranking", "conversion_rate_ranking",
    "date_start", "date_stop",
])


def get_metrics(date_preset: str = "last_7d", level: str = "campaign", breakdown: str = None, account_id: str = None) -> dict:
    aid = account_id or AD_ACCOUNT_ID
    params = {
        "fields": FULL_INSIGHTS_FIELDS,
        "date_preset": date_preset,
        "level": level,
        "limit": 200,
    }
    if breakdown:
        params["breakdowns"] = breakdown
    return _get(f"{aid}/insights", params)


def create_adset(
    name: str,
    campaign_id: str,
    optimization_goal: str,
    billing_event: str,
    targeting: str,
    daily_budget: int = None,
    lifetime_budget: int = None,
    bid_strategy: str = None,
    bid_amount: int = None,
    start_time: str = None,
    end_time: str = None,
    status: str = "PAUSED",
    account_id: str = None,
) -> dict:
    data = {
        "name": name,
        "campaign_id": campaign_id,
        "optimization_goal": optimization_goal,
        "billing_event": billing_event,
        "targeting": targeting,
        "status": status,
    }
    if daily_budget is not None:
        data["daily_budget"] = str(daily_budget)
    if lifetime_budget is not None:
        data["lifetime_budget"] = str(lifetime_budget)
    if bid_strategy is not None:
        data["bid_strategy"] = bid_strategy
    if bid_amount is not None:
        data["bid_amount"] = str(bid_amount)
    if start_time is not None:
        data["start_time"] = start_time
    if end_time is not None:
        data["end_time"] = end_time
    return _post(f"{account_id or AD_ACCOUNT_ID}/adsets", data)


def get_ads_with_creatives(account_id: str = None) -> dict:
    aid = account_id or AD_ACCOUNT_ID
    return _get(f"{aid}/ads", {
        "fields": "id,name,status,creative{id,image_url,thumbnail_url,body,title,description,call_to_action_type,effective_object_story_spec}",
        "limit": 500,
    })
