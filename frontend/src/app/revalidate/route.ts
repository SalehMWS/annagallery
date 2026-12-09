import { revalidateTag } from "next/cache";
const API = (process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

/**
 * Called by the admin panel after catalog edits so cached shop pages refresh immediately.
 * Only admins (verified against the API) may trigger it.
 */
export async function POST(request: Request) {
  const auth = request.headers.get("authorization");
  if (!auth) return Response.json({ ok: false }, { status: 401 });

  const me = await fetch(`${API}/api/auth/me`, { headers: { authorization: auth }, cache: "no-store" }).catch(() => null);
  const user = me?.ok ? ((await me.json()) as { is_admin?: boolean }) : null;
  if (!user?.is_admin) return Response.json({ ok: false }, { status: 403 });

  revalidateTag("catalog", { expire: 0 });
  return Response.json({ ok: true });
}
