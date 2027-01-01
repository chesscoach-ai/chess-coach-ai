import { NextResponse, type NextRequest } from "next/server";
import { admitted, cookieName, gate, headers } from "./lib/beta/invitation";

export async function proxy(request: NextRequest) {
  const config = gate();
  if (config === "off") return NextResponse.next();
  if (config === "invalid") return new NextResponse("Bêta indisponible.", { status: 503, headers });
  const path = request.nextUrl.pathname;
  if (path === "/invitation" || path === "/brand/nox-final/nox-squire-256.webp" ||
      await admitted(config, request.cookies.get(cookieName)?.value)) {
    const response = NextResponse.next();
    for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
    return response;
  }
  if (request.method === "GET" && !path.startsWith("/api/") && request.headers.get("accept")?.includes("text/html")) {
    return NextResponse.redirect(new URL("/invitation", config.origin), { status: 303, headers });
  }
  return NextResponse.json({ error: "Invitation requise" }, { status: 401, headers });
}
