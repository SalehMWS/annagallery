"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2, Smartphone } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { faNum, toLatinDigits } from "@/lib/format";
import type { User } from "@/lib/types";
import { useAuth } from "@/store/auth";

type OtpOut = { sent: boolean; expires_in: number; dev_code?: string | null };

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next") || "";
  const setSession = useAuth((s) => s.setSession);
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (timer <= 0) return;
    const t = setTimeout(() => setTimer((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  const requestCode = async () => {
    setError("");
    setLoading(true);
    try {
      const r = await api<OtpOut>("/api/auth/otp/request", { method: "POST", body: JSON.stringify({ phone: toLatinDigits(phone) }) });
      setDevCode(r.dev_code ?? null);
      setStep("code");
      setTimer(60);
      setTimeout(() => codeRef.current?.focus(), 50);
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setLoading(false);
    }
  };

  const verify = async (value = code) => {
    setError("");
    setLoading(true);
    try {
      const r = await api<{ access_token: string; user: User }>("/api/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({ phone: toLatinDigits(phone), code: toLatinDigits(value) }),
      });
      setSession(r.access_token, r.user);
      const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "";
      router.replace(safeNext || (r.user.is_admin ? "/admin" : "/account"));
    } catch (e) {
      setError((e as ApiError).message);
      setLoading(false);
    }
  };

  return (
    <div>
      <span className="grid size-14 place-items-center rounded-2xl bg-turq-50 text-turq-600">
        <Smartphone className="size-7" />
      </span>
      {step === "phone" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            requestCode();
          }}
        >
          <h1 className="mt-6 text-2xl font-black">ورود / ثبت‌نام</h1>
          <p className="mt-2 text-sm leading-7 text-ink-soft">شماره موبایلت را وارد کن تا کد تأیید برایت ارسال شود.</p>
          <label className="label mt-8" htmlFor="phone">
            شماره موبایل
          </label>
          <input
            id="phone"
            className="input text-left text-lg tracking-widest"
            dir="ltr"
            inputMode="tel"
            autoComplete="tel"
            placeholder="09xx xxx xxxx"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoFocus
          />
          {error && <p className="mt-3 text-sm text-rose">{error}</p>}
          <button disabled={loading || phone.replace(/\D/g, "").length < 10} className="btn-primary mt-6 w-full py-4">
            {loading && <Loader2 className="size-4 animate-spin" />}
            دریافت کد تأیید
          </button>
          <p className="mt-6 text-center text-xs leading-6 text-ink-soft">ورود شما به معنای پذیرش قوانین و حریم خصوصی آنا گالری است.</p>
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            verify();
          }}
        >
          <button type="button" onClick={() => setStep("phone")} className="mt-6 flex items-center gap-1 text-sm text-turq-700 hover:underline">
            <ArrowRight className="size-4" />
            ویرایش شماره
          </button>
          <h1 className="mt-3 text-2xl font-black">کد تأیید را وارد کن</h1>
          <p className="mt-2 text-sm leading-7 text-ink-soft">
            کد ۵ رقمی به شماره <b dir="ltr">{faNum(phone)}</b> ارسال شد.
          </p>
          {devCode && (
            <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
              حالت توسعه — کد: <b className="tracking-widest">{devCode}</b>
            </p>
          )}
          <input
            ref={codeRef}
            className="input mt-6 text-center text-3xl font-black tracking-[0.6em]"
            dir="ltr"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={5}
            value={code}
            onChange={(e) => {
              const v = toLatinDigits(e.target.value).replace(/\D/g, "").slice(0, 5);
              setCode(v);
              if (v.length === 5) verify(v);
            }}
          />
          {error && <p className="mt-3 text-sm text-rose">{error}</p>}
          <button disabled={loading || code.length !== 5} className="btn-primary mt-6 w-full py-4">
            {loading && <Loader2 className="size-4 animate-spin" />}
            ورود
          </button>
          <button type="button" disabled={timer > 0 || loading} onClick={requestCode} className="btn-ghost mt-2 w-full">
            {timer > 0 ? `ارسال مجدد کد تا ${faNum(timer)} ثانیه دیگر` : "ارسال مجدد کد"}
          </button>
        </form>
      )}
    </div>
  );
}
