"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

function RegisterInner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const { register } = useAuth();

  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
    cin: "",
    role: "USER",
  });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      await register({
        nom: form.nom,
        prenom: form.prenom,
        email: form.email,
        password: form.password,
        role: form.role,
        cin: Number(form.cin) || 0,
      });
      router.push(next);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-20 grid lg:grid-cols-[1fr_1.1fr] gap-14 items-start">
      <div className="lg:sticky lg:top-24">
        <span className="eyebrow">Create account</span>
        <h1 className="mt-3 text-[40px] sm:text-[52px] tracking-tight font-semibold leading-[1.05]">
          One account, every fixture.
        </h1>
        <p className="mt-5 text-[15px] text-[color:var(--color-mute)] max-w-[44ch] leading-relaxed">
          We only ask for the basics. Your CIN is used once at the gate to match
          the seat to the buyer.
        </p>
      </div>

      <form onSubmit={submit} className="card p-8 lg:p-10 max-w-[560px] w-full ml-auto">
        <h2 className="text-[22px] font-semibold tracking-tight">Register</h2>

        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          <div className="field">
            <label htmlFor="prenom">First name</label>
            <input id="prenom" required value={form.prenom} onChange={set("prenom")} />
          </div>
          <div className="field">
            <label htmlFor="nom">Last name</label>
            <input id="nom" required value={form.nom} onChange={set("nom")} />
          </div>
          <div className="field sm:col-span-2">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" required value={form.email} onChange={set("email")} />
          </div>
          <div className="field">
            <label htmlFor="cin">CIN (national ID)</label>
            <input id="cin" inputMode="numeric" pattern="[0-9]+" required value={form.cin} onChange={set("cin")} />
          </div>
          <div className="field">
            <label htmlFor="role">Role</label>
            <select id="role" value={form.role} onChange={set("role")}>
              <option value="USER">Fan</option>
              <option value="ADMIN">Operator (admin)</option>
            </select>
          </div>
          <div className="field sm:col-span-2">
            <label htmlFor="pw">Password</label>
            <input id="pw" type="password" required minLength={6} value={form.password} onChange={set("password")} />
          </div>
        </div>

        {err && <div className="mt-4 text-[13px] text-[color:var(--color-rose)]">{err}</div>}

        <button type="submit" disabled={busy} className="btn btn-primary mt-6 w-full sm:w-auto">
          {busy ? "Creating…" : "Create account"}
        </button>

        <div className="mt-6 text-[13px] text-[color:var(--color-mute)]">
          Already have an account?{" "}
          <Link href="/login" className="text-[color:var(--color-ink)] underline underline-offset-4">
            Sign in
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="max-w-[1400px] mx-auto px-5 py-20" />}>
      <RegisterInner />
    </Suspense>
  );
}
