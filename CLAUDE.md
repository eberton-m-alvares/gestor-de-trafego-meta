# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Nanobot** is a Meta Ads Manager agent for a digital marketing agency. It uses the Claude API (claude-opus-4-6 with adaptive thinking) to interpret natural language commands and execute them against the Meta Marketing API v21.0.

## Commands

```bash
# Install dependencies
pip install -r requirements.txt

# Copy and configure environment variables
cp .env.example .env

# Run the agent
python main.py
```

## Environment Variables (`.env`)

```
META_ACCESS_TOKEN=   # Meta long-lived token
AD_ACCOUNT_ID=       # Format: act_123456789
ANTHROPIC_API_KEY=   # Anthropic API key
```

## Architecture

```
main.py              # CLI entry point — chat loop with reset/exit commands
src/
  config.py          # Loads .env vars, defines SYSTEM_PROMPT, validates env
  meta_api.py        # Raw HTTP wrappers for Meta Marketing API (requests lib)
  tools.py           # Claude tool schemas (TOOLS list) + execute_tool dispatcher
                     # Also defines WRITE_TOOLS — the set of tools requiring confirmation
  agent.py           # MetaAdsAgent class — streaming agentic loop with tool use
```

### Data Flow

1. User types a command in `main.py`
2. `MetaAdsAgent.chat()` appends it to message history and calls Claude (streaming)
3. Claude's response streams to stdout via `stream.text_stream`
4. If `stop_reason == "tool_use"`, each tool call is intercepted:
   - Write tools (status/budget changes) prompt for user confirmation before executing
   - `execute_tool()` dispatches to the correct `meta_api.*` function
5. Tool results are appended and Claude is called again until `stop_reason == "end_turn"`

### Meta API

- All calls go through `_get()` / `_post()` in `meta_api.py` — token is injected there, never elsewhere
- Budgets are in **centavos** (R$50 = 5000)
- `date_preset` options: `today`, `yesterday`, `last_3d`, `last_7d`, `last_14d`, `last_28d`, `last_30d`, `last_90d`, `this_month`, `last_month`

### Adding New Tools

1. Add the function to `meta_api.py`
2. Add the tool schema to `TOOLS` list in `tools.py`
3. Add the dispatch case to `execute_tool()` in `tools.py`
4. If it's a write operation, add the name to `WRITE_TOOLS` in `tools.py`


