from src.agent import MetaAdsAgent


def main():
    print("=" * 60)
    print("  Seu Gestor de Tráfego Pessoal - Assistente de Anúncios Meta")
    print("  Digite 'sair' para encerrar, 'reset' para nova conversa")
    print("=" * 60)

    agent = MetaAdsAgent()

    while True:
        try:
            user_input = input("\nVocê: ").strip()
        except (KeyboardInterrupt, EOFError):
            print("\nEncerrando...")
            break

        if not user_input:
            continue

        if user_input.lower() == "sair":
            print("Até logo!")
            break

        if user_input.lower() == "reset":
            agent.reset()
            print("[Conversa reiniciada]")
            continue

        agent.chat(user_input)


if __name__ == "__main__":
    main()
