import { NextResponse } from "next/server";
import { cookieName, gate, headers, redeem } from "@/lib/beta/invitation";

function screen(error = false) {
  return new NextResponse(`<!doctype html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Nox · Bêta privée</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#080b1b;color:white;font:17px/1.45 system-ui;
min-height:100svh;display:grid;place-items:center;padding:16px}
main{text-align:center;width:min(100%,380px);min-width:0;border:1px solid #49507b;border-radius:32px;
background:radial-gradient(circle at 50% 12%,#305075,transparent 38%),linear-gradient(140deg,#221f48,#10162c);padding:24px}
img{display:block;margin:auto}strong{font-size:13px;color:#8ef7dc;letter-spacing:2px}
h1{font-size:28px;line-height:1.15;margin:12px 0 24px}label{display:block;text-align:left;font-weight:bold}
input,button{width:100%;min-height:52px;border-radius:16px;padding:12px;font:inherit}
input{color:white;background:#090e22;border:1px solid #878fb9;margin:6px 0 12px}
button{color:#08172a;background:#61edd7;box-shadow:0 4px #248579;border:0;font-weight:800;cursor:pointer}
:focus-visible{outline:3px solid #ffdc79;outline-offset:3px}
p{font-size:15px;color:#d4dbf8;margin:22px 0 0}[role=alert]{color:#ffcbcb;margin:0 0 14px}
</style><main><img src="/brand/nox-final/nox-squire-256.webp" width="124" height="124" alt="">
<strong>NOX · BÊTA PRIVÉE</strong><h1>On joue ensemble ?</h1>
<form method="post" action="/invitation">
<label for="code">Ton code d’invitation</label>
<input id="code" name="code" type="password" autocomplete="off" required maxlength="64" placeholder="Colle ton code ici">
${error ? '<p role="alert">Code invalide ou expiré. Vérifie ton invitation.</p>' : ''}
<button>Entrer dans Nox</button></form>
<p>Tu peux essayer sans compte. Garde ton code pour toi.</p></main></html>`, {
    status: error ? 403 : 200,
    headers: { ...headers, "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'" },
  });
}

export function GET() {
  return typeof gate() === "object" ? screen() : new NextResponse(null, { status: 404, headers });
}

export async function POST(request: Request) {
  const config = gate();
  if (typeof config !== "object") return new NextResponse(null, { status: 404, headers });
  if (request.headers.get("origin") !== config.origin ||
      request.headers.get("content-type") !== "application/x-www-form-urlencoded" ||
      !(Number(request.headers.get("content-length")) <= 256 && Number(request.headers.get("content-length")) > 0)) {
    return screen(true);
  }
  const code = new URLSearchParams(await request.text()).get("code")?.trim() ?? "";
  const session = await redeem(config, code);
  if (!session) return screen(true);
  const response = NextResponse.redirect(new URL("/", config.origin), { status: 303, headers });
  response.cookies.set(cookieName, session.value, {
    secure: true, httpOnly: true, sameSite: "lax", path: "/", maxAge: session.maxAge,
  });
  return response;
}
