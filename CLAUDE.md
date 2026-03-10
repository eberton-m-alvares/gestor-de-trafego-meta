# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Seu Gestor de Tráfego Pessoal** is an advanced Meta Ads Manager agent. It uses the Claude API (`claude-opus-4-6` with adaptive thinking enabled) to interpret natural language commands and execute them against the Meta Marketing API v21.0.

## Commands

```bash
# Install dependencies
pip install -r requirements.txt
cd frontend && npm install

# Copy and configure environment variables
cp .env.example .env

# Run the agent (CLI)
python main.py

# Run the full application (Web + Backend)
python start.py
```

## Environment Variables (`.env`)

```
META_ACCESS_TOKEN=   # Meta long-lived token
AD_ACCOUNT_ID=       # Format: act_123456789
ANTHROPIC_API_KEY=   # Anthropic API key
OPENAI_API_KEY=      # OpenAI API key (for DALL-E 3)
```

## Architecture

```
api.py               # FastAPI server — entry point for web interface
main.py              # CLI entry point — chat loop with reset/exit commands
start.py             # Process manager for running both API and Frontend
src/
  config.py          # Loads .env vars, defines SYSTEM_PROMPT, handles account parsing
  meta_api.py        # HTTP wrappers for Meta Marketing API (v21.0)
  tools.py           # Tool schemas + dispatcher logic
  agent.py           # MetaAdsAgent class — core agentic loop with tool use
frontend/            # React + Vite application (Dashboard)
```

### Data Flow

1. User interacts via CLI (`main.py`) or Web (`api.py`).
2. `MetaAdsAgent` manages state and calls Claude Opus 4.6 with `thinking` enabled.
3. Critical actions (status/budget changes) are identified in `WRITE_TOOLS` and require explicit confirmation in CLI mode.
4. Meta API results are returned to Claude to continue the cycle or finish the response.

### Meta API Guidelines

- All calls use the access token from `config.py` via `_get()`/`_post()` in `meta_api.py`.
- Budgets are handled in **centavos** (R$ 50,00 = 5000).
- Key metrics: Spend, Impressions, CTR, CPC, CPM, Actions (Purchase, Leads).

### Adding New Tools

1. Implement the API function in `src/meta_api.py`.
2. Define the JSON schema in `TOOLS` within `src/tools.py`.
3. Add the mapping in `execute_tool()` dispatcher.
4. If it's a write/modifying operation, add its name to `WRITE_TOOLS`.
