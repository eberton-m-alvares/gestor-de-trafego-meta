# Seu Gestor de Tráfego Pessoal 🚀

O **Seu Gestor de Tráfego Pessoal** é um assistente de inteligência artificial de elite, projetado para transformar a maneira como você gerencia anúncios nas plataformas da Meta (Facebook e Instagram). Utilizando o estado da arte em modelos de linguagem (Claude Opus com Adaptive Thinking), ele atua como um gestor sênior capaz de analisar métricas, sugerir estratégias e executar ações complexas via comandos em linguagem natural.

Este projeto integra o poder do raciocínio lógico avançado com a robustez da **Meta Marketing API v21.0**, oferecendo uma interface intuitiva para quem busca escala e eficiência sem a complexidade técnica dos dashboards tradicionais.

---

## ✨ Diferenciais e Funcionalidades

### 🧠 Cérebro do Agente (Adaptive Thinking)
*   **Raciocínio Avançado:** Equipado com o modelo Claude da Anthropic, o assistente "pensa" antes de agir, analisando o impacto de cada decisão.
*   **Gestão de Performance:** Análise profunda de métricas como CTR, ROAS, CPC e CPA com recomendações acionáveis.
*   **Execução Segura:** Ações críticas (alterar orçamentos, pausar campanhas) exigem confirmação explícita no CLI ou são reportadas detalhadamente no Dashboard.

### 🎨 Estúdio Criativo com IA
*   **Geração de Imagens:** Integração nativa com **OpenAI DALL-E 3** para criar artes publicitárias de alta conversão a partir de descrições simples.
*   **Pipeline Automatizado:** O agente gera a imagem, faz o upload para a biblioteca da Meta, cria o criativo e vincula ao anúncio automaticamente.

### 📊 Dashboard de Métricas
*   Visualização clara e moderna das principais KPIs da conta.
*   Breakdown por nível de campanha, conjunto de anúncios ou anúncio.
*   Monitoramento em tempo real do status das contas vinculadas.

### 🛠️ Interface Dual
*   **CLI (Terminal):** Para usuários que preferem velocidade e automação via linha de comando.
*   **Web Dashboard:** Uma aplicação completa em React + Tailwind CSS para uma experiência visual rica.

---

## 🏗️ Arquitetura do Sistema

```text
.
├── frontend/             # Frontend React (Vite + Tailwind)
├── src/                  # Core do Backend
│   ├── agent.py          # Lógica do Agente (Anthropic Claude + Thinking)
│   ├── meta_api.py       # Wrapper de baixo nível para Meta API v21.0
│   ├── tools.py          # Definição das habilidades do Agente
│   └── config.py         # Configurações e variáveis de ambiente
├── api.py                # Servidor FastAPI (Endpoints REST)
├── main.py               # Interface de Linha de Comando (CLI)
├── start.py              # Script unificado para rodar Web + API
└── requirements.txt      # Dependências Python
```

---

## ⚙️ Configuração Rápida

### Pré-requisitos
*   Python 3.10+
*   Node.js 18+
*   Token de Acesso da Meta (Long-lived)
*   Chaves de API da Anthropic e OpenAI

### 1. Instalação
```bash
# Clone o repositório
git clone <url-do-repositorio>
cd seu-gestor-de-trafego

# Instale dependências do Backend
pip install -r requirements.txt

# Instale dependências do Frontend
cd frontend && npm install && cd ..
```

### 2. Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto:
```env
META_ACCESS_TOKEN=seu_token_aqui
AD_ACCOUNT_ID=act_seu_id_da_conta
ANTHROPIC_API_KEY=sua_chave_anthropic
OPENAI_API_KEY=sua_chave_openai
```

---

## 🏃 Como Utilizar

### Modo Web (Recomendado)
Inicie o dashboard e a API simultaneamente com um único comando:
```bash
python start.py
```
Acesse em: `http://localhost:5173`

### Modo CLI
Para interagir diretamente pelo terminal:
```bash
python main.py
```

---

## 🛡️ Segurança e Boas Práticas
*   **Orçamentos:** O sistema sinaliza e solicita confirmação extra para aumentos de orçamento acima de 50%.
*   **Modo Seguro:** No terminal, ferramentas de escrita (`WRITE_TOOLS`) sempre aguardam um `(s/n)` do usuário.
*   **API v21.0:** Utilizamos a versão mais recente da API para garantir compatibilidade e conformidade com as políticas da Meta.

---

## 📄 Licença
Este projeto é distribuído sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

---
*Desenvolvido para transformar dados em resultados.* 📈
