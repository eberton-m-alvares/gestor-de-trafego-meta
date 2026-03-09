import subprocess
import sys
import os
import signal
import time

ROOT = os.path.dirname(os.path.abspath(__file__))
FRONTEND = os.path.join(ROOT, "frontend")

procs = []


def shutdown(sig=None, frame=None):
    print("\nEncerrando servidores...")
    for p in procs:
        p.terminate()
    sys.exit(0)


signal.signal(signal.SIGINT, shutdown)
signal.signal(signal.SIGTERM, shutdown)

print("Iniciando backend  → http://localhost:8000")
print("Iniciando frontend → http://localhost:5173")
print("Pressione Ctrl+C para encerrar.\n")

backend = subprocess.Popen(
    [sys.executable, "-m", "uvicorn", "api:app", "--reload", "--port", "8000"],
    cwd=ROOT,
)
procs.append(backend)

time.sleep(1)

npm = "npm.cmd" if sys.platform == "win32" else "npm"
frontend = subprocess.Popen(
    [npm, "run", "dev"],
    cwd=FRONTEND,
)
procs.append(frontend)

for p in procs:
    p.wait()
