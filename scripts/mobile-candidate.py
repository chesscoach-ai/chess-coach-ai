"""Run guest browser checks against one local build. Never starts a server."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import os
from pathlib import Path
import subprocess
import sys
from tempfile import mkdtemp

parser = argparse.ArgumentParser()
parser.add_argument("--port", type=int, default=3000)
parser.add_argument("--jobs", type=int, choices=[1, 2], default=1)
args = parser.parse_args()
if not 1 <= args.port <= 65535:
    parser.error("Port invalide")
if not __debug__ or os.environ.get("PYTHONOPTIMIZE"):
    parser.error("Les assertions Python doivent rester actives.")
scripts = Path(__file__).resolve().parent
reports = Path(mkdtemp(prefix="nox-mobile-"))
print(reports, flush=True)


def check(name):
    with (reports / (name + ".log")).open("w") as log:
        result = subprocess.run(
            [sys.executable, "-u", str(scripts / (name + ".py"))],
            cwd=scripts.parent / "frontend",
            env={**os.environ, "NOX_LOCAL_PORT": str(args.port)},
            stdout=log, stderr=subprocess.STDOUT,
        )
    print(name, "OK" if result.returncode == 0 else "ÉCHEC", flush=True)
    return result.returncode


with ThreadPoolExecutor(max_workers=args.jobs) as pool:
    results = list(pool.map(check, ["universe-smoke", "android-touch", "web-rc", "web-tabs", "guide-smoke", "match-smoke"]))
sys.exit(int(any(results)))
