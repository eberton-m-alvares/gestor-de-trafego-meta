# CLAUDE.md - Seu Gestor de Tráfego Pessoal

O **Seu Gestor de Tráfego Pessoal** é um agente de gestão de Meta Ads para agências de marketing digital. Ele utiliza a API do Claude (claude-opus-4-6 com adaptive thinking) para interpretar comandos em linguagem natural e executá-los via Meta Marketing API v21.0.

## Comandos Principais

```bash
# Instalar dependências (Backend)
pip install -r requirements.txt

# Configurar variáveis de ambiente
cp .env.example .env

# Executar CLI
python main.py

# Executar Servidor API (FastAPI)
uvicorn api:app --reload

# Instalar e Rodar Frontend
cd frontend
npm install
npm run dev
```

## Variáveis de Ambiente (`.env`)

```
META_ACCESS_TOKEN=   # Token de acesso da Meta (Long-lived)
AD_ACCOUNT_ID=       # ID da conta (Ex: act_123456789)
ANTHROPIC_API_KEY=   # Chave da API Anthropic
OPENAI_API_KEY=      # Chave da API OpenAI (para DALL-E 3)
```

## Arquitetura

```
main.py              # Ponto de entrada CLI
api.py               # Servidor FastAPI para a Web
src/
  config.py          # Configurações, SYSTEM_PROMPT e validação de env
  meta_api.py        # Wrappers para a Meta Marketing API
  tools.py           # Definição de ferramentas e dispatcher
  agent.py           # Classe MetaAdsAgent (Anthropic SDK + Tool Use)
frontend/            # Dashboard React + Vite + Tailwind
```

### Fluxo de Dados

1. O usuário envia uma mensagem (CLI ou Web)
2. `MetaAdsAgent.chat()` gerencia o histórico e chama o Claude (streaming)
3. Se houver `tool_use`, as ferramentas são interceptadas:
   - Ferramentas de escrita exigem confirmação explícita
   - `execute_tool()` despacha para as funções em `meta_api.py`
4. Resultados retornam para o Claude até a conclusão do turno.

### Meta API & Gestão

- Orçamentos são tratados em **centavos** (Ex: R$ 50,00 = 5000)
- Suporte a `date_preset`: `today`, `yesterday`, `last_7d`, `last_30d`, etc.
- Suporte a `breakdowns`: `age`, `gender`, `publisher_platform`, `device_platform`.

### Adicionando Novas Ferramentas

1. Criar a função em `meta_api.py`.
2. Adicionar o esquema JSON em `tools.py` (lista `TOOLS`).
3. Adicionar o caso de execução em `execute_tool()` em `tools.py`.
4. Se for alteração de dados, incluir em `WRITE_TOOLS`.
