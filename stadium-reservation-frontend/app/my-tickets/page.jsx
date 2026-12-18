"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { publicApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Ticket, Calendar, MapPin } from "@phosphor-icons/react";

export default function MyTickets() {
  const { isAuthed, userId, ready } = useAuth();
  const [tickets, setTickets] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    if (!ready || !userId) return;
    publicApi
      .myTickets(userId)
      .then((d) => setTickets(Array.isArray(d) ? d : d?.ticketList || []))
      .catch((e) => setErr(e.message));
  }, [ready, userId]);

  if (ready && !isAuthed) {
    return (
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-20">
        <div className="card p-10 max-w-[520px]">
          <span className="eyebrow">My tickets</span>
          <h1 className="mt-3 text-[28px] font-semibold tracking-tight">Sign in to view your tickets</h1>
          <p className="mt-3 text-[14px] text-[color:var(--color-mute)]">
            Your reservations are tied to your account.
          </p>
          <div className="mt-6 flex gap-3">
            <Link href="/login?next=/my-tickets" className="btn btn-primary">Sign in</Link>
            <Link href="/register?next=/my-tickets" className="btn btn-ghost">Register</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-16">
      <span className="eyebrow">My tickets</span>
      <h1 className="mt-3 text-[36px] sm:text-[44px] tracking-tight font-semibold leading-[1.05]">
        Your reservations
      </h1>

      {err && <div className="mt-8 card p-5 text-[color:var(--color-rose)]">{err}</div>}

      {!tickets && !err && (
        <div className="mt-10 grid sm:grid-cols-2 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card h-[140px] animate-pulse bg-[color:var(--color-paper-2)] border-transparent" />
          ))}
        </div>
      )}

      {tickets && tickets.length === 0 && (
        <div className="mt-10 card p-10 text-center">
          <div className="text-[18px] font-semibold">No tickets yet.</div>
          <p className="mt-2 text-[14px] text-[color:var(--color-mute)]">
            Find a fixture and pick a seat to get started.
          </p>
          <Link href="/matches" className="btn btn-primary mt-5 inline-flex">Browse fixtures</Link>
        </div>
      )}

      {tickets && tickets.length > 0 && (
        <div className="mt-10 grid sm:grid-cols-2 gap-5">
          {tickets.map((t, idx) => (
            <div key={t.id || idx} className="card p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[12px] font-mono uppercase tracking-[0.2em] text-[color:var(--color-mute)]">
                  <Ticket size={14} /> Ticket #{t.id ?? idx + 1}
                </span>
                <span className="font-mono text-[12px]">
                  {t.price != null ? `${Number(t.price).toFixed(2)} TND` : ""}
                </span>
              </div>
              <div className="mt-4 text-[18px] font-semibold tracking-tight">
                {t.equipe1 || t.team1 || "—"} <span className="text-[color:var(--color-mute)]">vs</span> {t.equipe2 || t.team2 || "—"}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-[color:var(--color-mute)]">
                {t.matchDate && (
                  <span className="inline-flex items-center gap-1"><Calendar size={12} /> {t.matchDate}</span>
                )}
                {t.stadiumName && (
                  <span className="inline-flex items-center gap-1"><MapPin size={12} /> {t.stadiumName}</span>
                )}
                {t.blocName && <span>Bloc {t.blocName}</span>}
                {t.seatNumber != null && <span>Seat #{t.seatNumber}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
