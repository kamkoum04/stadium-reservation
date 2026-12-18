"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      await login(email, pw);
      router.push(next);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-20 grid lg:grid-cols-[1fr_1.1fr] gap-14 items-center">
      <div>
        <span className="eyebrow">Sign in</span>
        <h1 className="mt-3 text-[40px] sm:text-[52px] tracking-tight font-semibold leading-[1.05]">
          Welcome back.<br />Pick where you left off.
        </h1>
        <p className="mt-5 text-[15px] text-[color:var(--color-mute)] max-w-[44ch] leading-relaxed">
          Your reservations, your match history and your refunds — all on the same login.
        </p>
        <div className="mt-8 card p-4 text-[13px] text-[color:var(--color-mute)] max-w-[44ch]">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[color:var(--color-ink)]">Demo accounts</span>
          <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[12px]">
            <div>admin@test.com</div><div>adminpass</div>
            <div>user@test.com</div><div>userpass</div>
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="card p-8 lg:p-10 max-w-[480px] w-full ml-auto">
        <h2 className="text-[22px] font-semibold tracking-tight">Sign in</h2>
        <p className="text-[13px] text-[color:var(--color-mute)] mt-1">Use your email and password.</p>

        <div className="mt-6 flex flex-col gap-4">
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@club.com"
            />
          </div>
          <div className="field">
            <label htmlFor="pw">Password</label>
            <input
              id="pw"
              type="password"
              autoComplete="current-password"
              required
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          {err && <div className="err text-[color:var(--color-rose)] text-[13px]">{err}</div>}
          <button type="submit" disabled={busy} className="btn btn-primary mt-2">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </div>

        <div className="mt-6 text-[13px] text-[color:var(--color-mute)]">
          No account?{" "}
          <Link href={`/register${next ? `?next=${next}` : ""}`} className="text-[color:var(--color-ink)] underline underline-offset-4">
            Register
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="max-w-[1400px] mx-auto px-5 py-20" />}>
      <LoginInner />
    </Suspense>
  );
}
