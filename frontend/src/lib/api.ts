/** Public API URL (browser). */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");
/** Server-side calls can use a private address, e.g. http://backend:8000 inside docker. */
const BASE = typeof window === "undefined" ? (process.env.API_INTERNAL_URL ?? API_URL).replace(/\/$/, "") : API_URL;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

type Detail = string | { msg: string; loc?: (string | number)[] }[] | undefined;

function detailMessage(detail: Detail, status: number) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length) return "لطفاً اطلاعات واردشده را بررسی کنید";
  if (status >= 500) return "خطای سرور؛ لطفاً کمی بعد دوباره تلاش کنید";
  return "درخواست ناموفق بود";
}

export async function api<T>(path: string, init: RequestInit & { token?: string | null } = {}): Promise<T> {
  const { token, headers, ...rest } = init;
  const isForm = typeof FormData !== "undefined" && rest.body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...rest,
      headers: {
        ...(isForm ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch {
    throw new ApiError(0, "ارتباط با سرور برقرار نشد");
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, detailMessage(data?.detail, res.status));
  return data as T;
}

export function qs(params: Record<string, string | number | boolean | string[] | undefined | null>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "" || v === false) continue;
    if (Array.isArray(v)) v.forEach((x) => sp.append(k, x));
    else sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}
