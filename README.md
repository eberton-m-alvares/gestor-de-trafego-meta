# Seu Gestor de Tráfego Pessoal - Assistente de Gestão de Anúncios Meta

O **Seu Gestor de Tráfego Pessoal** é um assistente de inteligência artificial de última geração, projetado para transformar a complexidade da Meta Marketing API em uma experiência de gestão fluida e intuitiva. Utilizando o modelo **Claude (claude-opus-4-6)** com capacidades de **Adaptive Thinking**, o assistente não apenas executa comandos, mas analisa o contexto das campanhas para oferecer insights e recomendações estratégicas.

Este projeto é uma solução *full-stack* que oferece controle total sobre anúncios no Facebook e Instagram, permitindo desde a geração de criativos via IA até a análise profunda de métricas de performance.

---

## 🚀 Funcionalidades Principais

- **🧠 Agente com Adaptive Thinking:** O assistente utiliza uma cadeia de raciocínio avançada para decompor solicitações complexas ("Melhore meu ROAS na campanha X") em sub-tarefas acionáveis.
- **🔗 Integração Profunda com Meta API (v21.0):** Suporte completo para operações CRUD (Create, Read, Update, Delete) em Campanhas, Ad Sets e Ads.
- **🎨 Estúdio Criativo com IA:** Integração nativa com **OpenAI DALL-E 3** para gerar imagens publicitárias otimizadas. O agente traduz conceitos de marketing em prompts visuais detalhados.
- **📊 Analytics de Performance:** Dashboard de métricas em tempo real com suporte a múltiplos períodos e detalhamento por:
  - Idade e Gênero
  - Plataforma (Facebook vs. Instagram)
  - Dispositivo (Mobile vs. Desktop)
  - Região Geográfica
- **🛡️ Protocolo de Segurança (Human-in-the-loop):** Todas as ações que envolvem gastos ou alterações estruturais exigem uma confirmação explícita do usuário, garantindo segurança operacional.

---

## 🛠️ Stack Tecnológica

- **Core:** Python 3.10+
- **IA/Brain:** Anthropic Claude API (Adaptive Thinking enabled)
- **Backend API:** FastAPI com Uvicorn (Assíncrono)
- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons
- **Image Gen:** OpenAI DALL-E 3
- **Data Fetching:** Meta Marketing API via Requests/HTTP

---

## 📁 Arquitetura do Sistema

```text
.
├── frontend/             # Interface React (Dashboard Moderno)
│   ├── src/
│   │   ├── components/   # Módulos: Chat, CreativeStudio, Metrics
│   │   └── types.ts      # Definições de tipos TypeScript para a Meta API
│   └── vite.config.ts    # Configuração de Proxy para o Backend
├── src/                  # Lógica Central (Python)
│   ├── agent.py          # Orquestrador do Agente (Streaming & Tool Use)
│   ├── config.py         # Prompt do Sistema e Validação de Ambiente
│   ├── meta_api.py       # Cliente HTTP para Marketing API
│   └── tools.py          # Definições de Ferramentas (JSON Schema)
├── api.py                # Servidor Web (FastAPI)
├── main.py               # Interface de Linha de Comando (CLI)
└── .env.example          # Modelo de configuração de chaves
```

---

## ⚙️ Instalação Passo a Passo

### 1. Requisitos de API
Você precisará das seguintes chaves:
- **Meta:** Um Token de Acesso de Longa Duração e o ID da Conta de Anúncios (ex: `act_123456789`).
- **Anthropic:** Chave de API para acessar o modelo Claude.
- **OpenAI:** Chave de API para geração de imagens (opcional, mas recomendado).

### 2. Configuração do Backend
```bash
# Clone o projeto
git clone <seu-repositorio>
cd seu-gestor-de-trafego

# Crie e ative o ambiente virtual
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Instale as dependências
pip install -r requirements.txt

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas chaves reais
```

### 3. Configuração do Frontend
```bash
cd frontend
npm install
```

---

## 🏃 Como Iniciar a Aplicação

O sistema oferece duas formas de interação:

### Opção A: Interface Web (Recomendado)
Para usar o Dashboard completo com gráficos e estúdio criativo:

1. **Inicie o Backend (Porta 8000):**
   ```bash
   # Na raiz do projeto
   uvicorn api:app --host 0.0.0.0 --port 8000
   ```
   *Nota: O backend DEVE rodar na porta 8000 para que o proxy do frontend funcione.*

2. **Inicie o Frontend:**
   ```bash
   # Na pasta /frontend
   npm run dev
   ```
   Acesse: `http://localhost:5173`

### Opção B: Interface CLI (Terminal)
Para diagnósticos rápidos e comandos via texto:
```bash
# Na raiz do projeto
python main.py
```

---

## 🤖 O "Cérebro" do Agente: Como ele pensa?

O agente opera sob um **System Prompt** rigoroso que define um pipeline de execução seguro. Por exemplo, ao pedir para criar um anúncio, ele segue automaticamente esta sequência:
1. **Contextualização:** Busca as páginas do Facebook disponíveis.
2. **Ativos:** Gera ou localiza a imagem e obtém o `image_hash`.
3. **Composição:** Cria o `Ad Creative` (o layout do anúncio).
4. **Publicação:** Vincula o criativo a um Ad Set novo ou existente.

---

## 🛡️ Segurança e Governança

- **Confirmação:** Nenhuma campanha é pausada ou tem orçamento alterado sem que você clique em "Confirmar" no chat.
- **Limites de Orçamento:** O agente está programado para não aumentar orçamentos em mais de 50% de uma única vez sem um aviso de risco.
- **Logs:** Todas as chamadas de API são registradas internamente para auditoria.

---

## 📄 Licença
Distribuído sob a licença MIT. Veja `LICENSE` para mais informações.
