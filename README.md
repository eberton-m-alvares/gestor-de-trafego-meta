# Seu Gestor de Tráfego Pessoal - Assistente de Gestão de Anúncios Meta

O **Seu Gestor de Tráfego Pessoal** é um assistente inteligente projetado para automatizar e otimizar a gestão de tráfego pago nas plataformas da Meta (Facebook e Instagram). Combinando o poder do modelo Claude da Anthropic com a robustez da Meta Marketing API, este assistente permite gerenciar campanhas complexas através de comandos simples em linguagem natural.

Este projeto oferece uma solução completa para agências e gestores de mídia, proporcionando uma interface dual (CLI e Web) para monitoramento em tempo real, criação de criativos assistida por IA e execução segura de ações de gestão.

---

## 🚀 Funcionalidades Principais

- **Agente Inteligente com Adaptive Thinking:** Utiliza o modelo Claude da Anthropic para interpretar comandos complexos e tomar decisões informadas.
- **Integração Nativa com Meta API v21.0:** Acesso direto para listar, criar e atualizar campanhas, conjuntos de anúncios (Ad Sets) e anúncios.
- **Geração de Imagens com IA:** Integração com OpenAI (DALL-E 3) para criar imagens publicitárias de alta qualidade a partir de descrições textuais diretamente no Estúdio Criativo.
- **Gestão de Performance:** Relatórios de métricas detalhadas em tempo real (Impressões, Cliques, CTR, ROAS, Gasto, etc.).
- **Segurança em Primeiro Lugar:** Ações críticas (como alteração de orçamento ou pausa de campanhas) exigem confirmação explícita do usuário.
- **Interface Dual:**
  - **CLI:** Terminal interativo para execução rápida de comandos.
  - **Web Dashboard:** Interface moderna e modular com divisões claras entre Chat, Criação e Analytics.

---

## 🛠️ Tecnologias Utilizadas

- **Backend:** Python 3.10+, FastAPI, Uvicorn.
- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React.
- **IA/LLM:** Anthropic Claude.
- **IA Gerativa de Imagem:** OpenAI DALL-E 3.
- **API de Marketing:** Meta Marketing API (v21.0).

---

## 📁 Estrutura do Projeto

```text
.
├── frontend/             # Aplicação web (React + Vite)
│   └── src/
│       ├── components/   # Componentes modulares (Chat, CreativeStudio, Metrics)
│       └── App.tsx       # Orquestração da interface web
├── src/                  # Código fonte do backend
│   ├── agent.py          # Lógica do agente e integração com Anthropic
│   ├── config.py         # Configurações e variáveis de ambiente
│   ├── meta_api.py       # Wrappers para a Meta Marketing API
│   └── tools.py          # Definição das ferramentas (tools) do agente
├── api.py                # Endpoints da API FastAPI
├── main.py               # Ponto de entrada da interface CLI
└── requirements.txt      # Dependências Python
```

---

## ⚙️ Configuração e Instalação

### Pré-requisitos
- Python 3.10 ou superior.
- Node.js 18 ou superior.
- Conta de desenvolvedor na Meta com acesso à Marketing API.
- Chaves de API da Anthropic e OpenAI.

### 1. Clonar o Repositório
```bash
git clone <url-do-repositorio>
cd seu-gestor-de-trafego
```

### 2. Configurar o Backend
Crie um ambiente virtual e instale as dependências:
```bash
python -m venv venv
source venv/bin/activate  # No Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto com base no `.env.example`:
```env
META_ACCESS_TOKEN=seu_token_da_meta
AD_ACCOUNT_ID=act_seu_id_da_conta
ANTHROPIC_API_KEY=sua_chave_anthropic
OPENAI_API_KEY=sua_chave_openai
```

### 4. Configurar o Frontend
Navegue até a pasta frontend e instale as dependências:
```bash
cd frontend
npm install
```

---

## 🏃 Como Rodar a Aplicação

### Interface CLI (Terminal)
Para interagir com o assistente diretamente pelo terminal:
```bash
python main.py
```

### Interface Web (Dashboard)
Você precisará rodar o backend e o frontend simultaneamente.

**Rodar o Backend API:**
```bash
# Na raiz do projeto
uvicorn api:app --reload
```

**Rodar o Frontend:**
```bash
# Na pasta /frontend
npm run dev
```
O dashboard estará disponível em `http://localhost:5173`, oferecendo:
- **💬 Chat:** Interface de conversação fluida para comandos e diagnósticos.
- **🎨 Estúdio Criativo:** Ferramenta dedicada para gerar imagens via IA e gerenciar uploads para a Meta.
- **📊 Painel de Métricas:** Visualização profunda de performance com breakdowns por idade, gênero, plataforma e dispositivo.

---

## 🔗 Endpoints da API (Backend)

| Método | Endpoint | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica a saúde do sistema e histórico de mensagens. |
| `POST` | `/api/chat` | Envia uma mensagem para o agente (modo web). |
| `POST` | `/api/chat/reset` | Reinicia a sessão de conversa do agente. |
| `POST` | `/api/images/generate` | Gera imagens publicitárias usando DALL-E 3. |
| `GET` | `/api/metrics` | Retorna métricas completas com suporte a presets de data e breakdowns. |
| `POST` | `/api/images/upload` | Faz o upload de arquivos de imagem para a biblioteca da Meta. |

---

## 🛠️ Ferramentas do Agente (Tools)

O assistente utiliza internamente as seguintes ferramentas para operar:

- **Monitoramento:** `list_campaigns`, `get_campaign_insights`, `get_account_insights`, `get_adset_insights`, `get_ad_insights`.
- **Organização:** `list_adsets`, `list_ads`, `get_facebook_pages`, `list_ad_images`.
- **Gestão Ativa:** `update_campaign_status`, `update_campaign_budget`, `update_adset_status`, `update_ad_status`.
- **Criação:** `create_campaign`, `create_adset`, `create_ad_creative`, `create_ad`.
- **Criativos IA:** `generate_and_upload_image`, `upload_image_from_url`.

---

## 🤖 Fluxo de Trabalho do Agente

Para garantir segurança e eficácia, o assistente segue um pipeline estruturado:
1. **Contexto:** Identifica páginas e ativos disponíveis.
2. **Ativos Visuais:** Processa imagens (geração por IA ou seleção da biblioteca).
3. **Composição:** Constrói o `Ad Creative` (Layout) com copy e links.
4. **Publicação:** Estrutura a campanha/adset e vincula o criativo final.

---

## 🛡️ Segurança e Boas Práticas

- **Confirmação de Ações:** O assistente nunca executará ações de escrita (alterar status, orçamento ou criar objetos) sem antes pedir sua confirmação.
- **Orçamento:** O sistema possui travas inteligentes para alterações drásticas de gastos.
- **Privacidade:** Certifique-se de manter seu arquivo `.env` seguro e fora do controle de versão.

---

## 📄 Licença

Este projeto está sob a licença [MIT](LICENSE).
