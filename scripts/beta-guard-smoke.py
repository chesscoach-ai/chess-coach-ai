"""Verify default denial on a compiled Next build. No external traffic or credentials."""
from http.client import HTTPConnection
from pathlib import Path
import subprocess
import time

import preview


def probe(path, method="GET"):
    print(method, path, flush=True)
    connection = HTTPConnection("127.0.0.1", preview.PORT, timeout=60)
    try:
        connection.request(method, path, headers={"Accept": "text/html"})
        response = connection.getresponse()
        assert response.status == 503, (path, response.status)
        assert "no-store" in response.getheader("Cache-Control", "")
        assert not response.getheader("Set-Cookie")
        assert not response.getheader("Location")
        assert response.read().decode() == "Bêta indisponible."
    finally:
        connection.close()


def closed(label, settings):
    env = preview.environment()
    env.pop("NOX_LOCAL_PREVIEW")
    env.update(settings)
    server = subprocess.Popen(["node", str(preview.NEXT), "start", "--hostname", "127.0.0.1",
                               "--port", str(preview.PORT)], env=env, cwd=preview.WEB)
    try:
        for _ in range(80):
            assert server.poll() is None
            try:
                probe("/")
                break
            except ConnectionRefusedError:
                time.sleep(.25)
        else:
            raise TimeoutError("Serveur local indisponible")
        for path in ("/academy", "/invitation", "/api/academy/access", "/manifest.webmanifest"):
            probe(path)
        probe("/invitation", "POST")
        probe("/api/beta/events", "POST")
        print(label, "OK")
    finally:
        server.terminate()
        server.wait(timeout=15)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Activer les assertions Python")
    preview.PORT = 3049
    for folder in (preview.ROOT, preview.WEB):
        if any(f.name != ".env.example" for f in Path(folder).glob(".env*")):
            raise RuntimeError("Utiliser une copie sans fichiers .env")
    closed("absent", {})
    closed("malformed", {"NOX_BETA_INVITES": "invalid"})
    closed("expired", {"NOX_BETA_INVITES": "0" * 64 + ":1000000000"})
    closed("conflicting", {"NOX_LOCAL_PREVIEW": "loopback", "NOX_BETA_INVITES": ""})
