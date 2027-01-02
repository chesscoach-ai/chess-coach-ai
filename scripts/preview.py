"""Start the synthetic Nox web preview from a dedicated checkout."""
import json
import os
from pathlib import Path
import secrets
import shutil
import signal
import socket
import subprocess
import sys
import time
from urllib.request import build_opener, ProxyHandler

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "frontend"
API = ROOT / "backend"
HOST = "127.0.0.1"
PORT = 3000
ENGINE = 8101
NEXT = WEB / "node_modules/next/dist/bin/next"


def environment():
    # Allow only runtime paths and basic OS settings, never inherited provider credentials.
    names = {"PATH", "PATHEXT", "SYSTEMROOT", "WINDIR", "COMSPEC", "USERPROFILE",
             "HOME", "TEMP", "TMP", "TMPDIR", "APPDATA", "LOCALAPPDATA", "LANG", "STOCKFISH_PATH"}
    env = {k: v for k, v in os.environ.items() if k.upper() in names}
    env.update(NOX_LOCAL_PREVIEW="loopback", AUTH_URL=f"http://localhost:{PORT}", AUTH_SECRET=secrets.token_hex(32),
               BACKEND_URL=f"http://{HOST}:{ENGINE}", DATABASE_URL="",
               NOX_AI_ENABLED="false", RUN_NOX_LIVE_TESTS="false", NOX_BENCHMARK_APPROVED="false",
               COMMERCIAL_LAUNCH_ENABLED="false", KNIGHTLY_PLUS_ENABLED="false",
               KNIGHTLY_CHECKOUT_ENABLED="false", ANALYSIS_DEV_UNLOCK="true",
               NEXT_TELEMETRY_DISABLED="1", PYTHONUTF8="1")
    return env


def check():
    for folder in (ROOT, WEB, API):
        for path in folder.glob(".env*"):
            if path.name != ".env.example" and path.is_file():
                raise RuntimeError("Utilise un dossier de test sans fichiers .env.")
    if not NEXT.is_file() or not shutil.which("node"):
        raise RuntimeError("Installe Node et lance npm ci dans frontend.")
    for port in (PORT, ENGINE):
        with socket.socket() as sock:
            try:
                sock.bind((HOST, port))
            except OSError as exc:
                raise RuntimeError(f"Port local {port} indisponible. Aucun serveur arrêté.") from exc


def ready(processes, url, *, academy=False):
    local = build_opener(ProxyHandler({}))
    deadline = time.monotonic() + 90
    while time.monotonic() < deadline:
        if any(p.poll() is not None for p in processes):
            raise RuntimeError("Un serveur s’est arrêté. Consulte les messages précédents.")
        try:
            with local.open(url, timeout=5) as response:
                data = json.load(response)
                if academy:
                    if data.get("allowed") is not True or data.get("scope") != "guest":
                        raise RuntimeError("Accès invité non confirmé. Vérifie la configuration locale.")
                    return
                if data.get("engine") == "ready":
                    return
        except (OSError, ValueError):
            pass
        time.sleep(0.5)
    if academy:
        raise RuntimeError("Vérification d’accès indisponible. Consulte les messages du frontend.")
    raise RuntimeError("Moteur indisponible. Vérifie STOCKFISH_PATH et les dépendances.")


def main():
    check()
    env = environment()
    children = []
    def start(command, cwd):
        children.append(subprocess.Popen(command, cwd=cwd, env=env, start_new_session=os.name != "nt"))

    try:
        start([sys.executable, "-m", "uvicorn", "main:app", "--host", HOST, "--port", str(ENGINE)], API)
        ready(children, env["BACKEND_URL"] + "/ready")
        start([shutil.which("node"), str(NEXT), "dev", "--hostname", HOST, "--port", str(PORT)], WEB)
        ready(children, f"http://{HOST}:{PORT}/api/engine-health")
        # Compile the fair-play endpoint before starting the browser's four-second check.
        ready(children, f"http://{HOST}:{PORT}/api/academy/access", academy=True)
        print(f"Nox prêt sur http://localhost:{PORT}/ — comptes fictifs uniquement. Ctrl+C pour arrêter.", flush=True)
        while all(p.poll() is None for p in children):
            time.sleep(1)
        raise RuntimeError("Un serveur s’est arrêté.")
    finally:
        for p in reversed(children):
            if os.name == "nt":
                if p.poll() is None:
                    subprocess.run(["taskkill", "/PID", str(p.pid), "/T", "/F"], check=False)
            else:
                try:
                    os.killpg(p.pid, signal.SIGTERM)
                except ProcessLookupError:
                    pass
            try:
                p.wait(timeout=8)
            except subprocess.TimeoutExpired:
                p.kill()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
    except (RuntimeError, OSError) as exc:
        sys.exit(str(exc))
