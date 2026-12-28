import { getAcademyAccess } from "@/lib/academy/access";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    const access = await getAcademyAccess();
    return Response.json(access, { headers, status: access.allowed ? 200 : 409 });
  } catch {
    return Response.json({ allowed: false }, { headers, status: 503 });
  }
}
