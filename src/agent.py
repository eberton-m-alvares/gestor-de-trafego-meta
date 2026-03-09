import anthropic
from .config import ANTHROPIC_API_KEY, SYSTEM_PROMPT
from .tools import TOOLS, WRITE_TOOLS, execute_tool


class MetaAdsAgent:
    def __init__(self, account_id: str = None):
        self.client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
        self.messages = []
        self.account_id = account_id

    def chat(self, user_message: str) -> None:
        self.messages.append({"role": "user", "content": user_message})

        while True:
            print("\nAgente: ", end="", flush=True)

            with self.client.beta.messages.stream(
                model="claude-opus-4-6",
                max_tokens=16000,
                system=SYSTEM_PROMPT,
                tools=TOOLS,
                messages=self.messages,
                thinking={"type": "enabled", "budget_tokens": 10000},
                betas=["interleaved-thinking-2025-05-14"],
            ) as stream:
                for text in stream.text_stream:
                    print(text, end="", flush=True)
                response = stream.get_final_message()

            self.messages.append({"role": "assistant", "content": response.content})

            if response.stop_reason == "end_turn":
                print()
                break

            if response.stop_reason == "tool_use":
                tool_use_blocks = [b for b in response.content if b.type == "tool_use"]
                tool_results = []

                for tool in tool_use_blocks:
                    if tool.name in WRITE_TOOLS:
                        print(f"\n\n[AÇÃO DE ESCRITA] {tool.name}")
                        print(f"Parâmetros: {tool.input}")
                        confirm = input("Confirmar execução? (s/n): ").strip().lower()
                        if confirm != "s":
                            tool_results.append({
                                "type": "tool_result",
                                "tool_use_id": tool.id,
                                "content": "Ação cancelada pelo usuário.",
                                "is_error": True,
                            })
                            continue

                    print(f"\n[Executando: {tool.name}...]")
                    result = execute_tool(tool.name, tool.input)
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": tool.id,
                        "content": result,
                    })

                self.messages.append({"role": "user", "content": tool_results})

    def chat_web(self, user_message: str) -> dict:
        """Web-mode chat — auto-executes all tools, returns text + actions list."""
        self.messages.append({"role": "user", "content": user_message})
        actions = []

        while True:
            response = self.client.beta.messages.create(
                model="claude-opus-4-6",
                max_tokens=16000,
                system=SYSTEM_PROMPT,
                tools=TOOLS,
                messages=self.messages,
                thinking={"type": "enabled", "budget_tokens": 10000},
                betas=["interleaved-thinking-2025-05-14"],
            )
            self.messages.append({"role": "assistant", "content": response.content})

            if response.stop_reason == "end_turn":
                text = "".join(
                    b.text for b in response.content if b.type == "text"
                )
                return {"text": text, "actions": actions}

            if response.stop_reason == "tool_use":
                tool_use_blocks = [b for b in response.content if b.type == "tool_use"]
                tool_results = []

                for tool in tool_use_blocks:
                    result = execute_tool(tool.name, tool.input, account_id=self.account_id)
                    actions.append({
                        "tool": tool.name,
                        "params": tool.input,
                        "result": result,
                        "is_write": tool.name in WRITE_TOOLS,
                    })
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": tool.id,
                        "content": result,
                    })

                self.messages.append({"role": "user", "content": tool_results})

    def reset(self) -> None:
        self.messages = []
