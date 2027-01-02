# Nox — local preview and mobile testing

Status: preview branch only. The previous beta and its two Render services are unchanged. The online database is currently absent; do not treat the old online URL as a working preview. No cloud deploy, payments or API calls authorized. This runbook is derived from existing project scripts and needs a real smoke test on a Windows machine before it is considered validated.

## 1. Check out the preview independently

In PowerShell (adjust the existing repository path if needed):
```powershell
cd C:\Users\UM3406\Documents\chess-coach-ai
git status --short
git fetch origin
git worktree add -b nox-local-preview ..\nox-preview origin/dev/nox-preview
cd ..\nox-preview
git log -1 --oneline
```

This checks out a separate local folder. It does not replace the original worktree. If the branch or folder already exists, inspect it instead of creating it again or deleting it. For subsequent updates after reviewing/merging a PR into the remote preview branch:
```powershell
cd C:\Users\UM3406\Documents\nox-preview
git status --short
git fetch origin
git merge --ff-only origin/dev/nox-preview
```
Only merge a clean local worktree, and stop if a fast-forward is impossible. To test a single unmerged PR, use a separate worktree from its head commit.

## 2. First setup (local data only)

Requirements: Python compatible with backend/requirements.txt, Node.js compatible with frontend/package.json (Render uses Node 24.14.1), npm, installed Stockfish binary, Android Studio + Android SDK + Java 21 for native testing.

Backend:
```powershell
cd C:\Users\UM3406\Documents\nox-preview\backend
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Frontend:
```powershell
cd C:\Users\UM3406\Documents\nox-preview\frontend
npm.cmd ci
```
Do not copy the existing production .env files, user data or signing credentials. If Stockfish was installed in the original repository, point STOCKFISH_PATH to the existing binary (example below), otherwise use the local executable on PATH. The backend supports SQLite cache and the frontend local data in development. Use only synthetic accounts.

## 3. Start the preview

First PowerShell, backend:
```powershell
cd C:\Users\UM3406\Documents\nox-preview\backend
Remove-Item Env:DATABASE_URL,Env:OPENAI_API_KEY,Env:BACKEND_API_SECRET -ErrorAction SilentlyContinue
$env:NOX_AI_ENABLED="false"
$env:RUN_NOX_LIVE_TESTS="false"
$env:NOX_BENCHMARK_APPROVED="false"
# Only if this path exists; otherwise configure your actual Stockfish path.
$env:STOCKFISH_PATH="C:\Users\UM3406\Documents\chess-coach-ai\backend\engines\stockfish.exe"
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Second PowerShell, frontend:
```powershell
cd C:\Users\UM3406\Documents\nox-preview\frontend
$env:DATABASE_URL=""
$env:BACKEND_URL="http://127.0.0.1:8000"
$env:BACKEND_API_SECRET=""
$env:AUTH_SECRET=(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
$env:AUTH_URL="http://localhost:3000"
$env:NOX_LOCAL_PREVIEW="loopback"
$env:NOX_AI_ENABLED="false"
$env:COMMERCIAL_LAUNCH_ENABLED="false"
$env:KNIGHTLY_PLUS_ENABLED="false"
$env:KNIGHTLY_CHECKOUT_ENABLED="false"
$env:ANALYSIS_DEV_UNLOCK="true"
$env:AUTH_GOOGLE_ID=""
$env:AUTH_GOOGLE_SECRET=""
$env:STRIPE_SECRET_KEY=""
# Preserve an empty DATABASE_URL on Windows PowerShell, which otherwise unsets it.
node -e "process.env.DATABASE_URL=''; require('next/dist/bin/next')" next dev --hostname 127.0.0.1 --port 3000
```
No external network exposure of DEV tools; do not use port forwarding or bind to a public interface. If ports are occupied, stop the other *local* process or choose different ports and update the frontend and Capacitor URL consistently. The generated ephemeral AUTH_SECRET may invalidate old local sessions on restart.

Open:
- http://localhost:3000 — local Nox app.
- http://localhost:3000/dev/diagnostics — local diagnostics.
- http://127.0.0.1:8000/ready — engine readiness.

The local DB health can return HTTP 503 without configured PostgreSQL; distinguish this from a failed engine. For a database-real test later, use a dedicated local PostgreSQL database and test Alembic migrations; never production credentials.

## 4. Android local test

1. Start an Android Studio emulator, ensure adb recognizes/authorizes it.
2. Keep the two development servers running. Android emulator reaches host via http://10.0.2.2:3000.
3. The existing build script requires a JDK 21 folder frontend/.android-tools/jdk-21* and Android SDK 36. If available in the original worktree, configure/copy only the JDK tooling (never secrets).
4. In frontend:
```powershell
npm.cmd run mobile:doctor
npm.cmd run mobile:build:android
npm.cmd run mobile:install:android
```
5. Verify board taps and drag, legal moves, navigation, Nox + exercises, background/foreground, rotation, reconnect, mobile layout and authentication. The debug script defaults to emulator address; never ship this URL in release. Authentication that relies on origin/cookies may need local AUTH_URL adjustment to the emulator origin and restart; test it, do not claim it works automatically.
6. Build a signed release only after the release environment is approved; preserve the existing keys. iOS project exists in frontend/ios; Xcode/macOS needed for practical native testing.

As a quick free fallback, use browser responsive mode at 360 and 390 px, but this is not a native Android or iOS test. The local URL requires the computer and processes to be running. It is not a public shareable URL.

## 5. Report a validated preview

For each PR attach:
- commit, branch, PR link and merge status;
- tested platform/screen size, local commands and path;
- pass/fail for engine readiness, game, review, Nox, exercise, memory (local), fair-play;
- unit tests, lint, build and test outputs;
- before/after screenshots for changes affecting UI;
- limitations, cost forecast and next step.

Test suites:
```powershell
# Backend, in backend/
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
# Frontend, in frontend/
npm.cmd run test
npm.cmd run lint
npm.cmd run build
```
Run Next.js build when the dev process is stopped if necessary to avoid conflicting .next files. The existing beta-smoke.ps1 expects production-mode routes (DEV diagnostics 404); do not run it against next dev and claim all checks should pass. Use a separate production build and `-AllowUnconfiguredLocalDatabase` when appropriate.

## 6. Codex Cloud (if available)

Create a private reusable Codex environment from chesscoach-ai/chess-coach-ai and check out dev/nox-preview. Ask Codex to install the appropriate Node/Python/Stockfish tools, validate tests and create its start instructions. Use separate cloud workspaces for each task. No production secrets. Verify GitHub writes and CI triggers before opening PRs. Publish the *environment configuration*, not the application. This does not create an always-on server or a permanent URL. If the environment picker cannot assign it to Merlin's scheduled task, Merlin still uses available GitHub tools and reports blocked runtime tests rather than faking them.

## 7. When to spend

Current phase: free local previews and development. When a real user outside the local environment needs durable account data or reliable access, propose a persistent test/production DB with backups and HTTPS hosting. When Android is ready for external Play tests, propose Google account fee; for iOS TestFlight, Apple annual membership and access to a Mac/Xcode. Verify official prices and exact requirements at decision time. A paid AI benchmark is separate and needs an approved ceiling. No spending without founder confirmation.
