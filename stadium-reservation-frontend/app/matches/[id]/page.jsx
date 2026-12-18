"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { publicApi, staticUrl } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Armchair, Calendar, MapPin, Ticket, CheckCircle, Warning } from "@phosphor-icons/react";

export default function MatchDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { session, isAuthed, userId, email } = useAuth();

  const [match, setMatch] = useState(null);
  const [seats, setSeats] = useState(null);
  const [picked, setPicked] = useState({}); // { `${blocId}:${seatNumber}`: true }
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null); // {kind, msg}
  const [err, setErr] = useState(null);

  useEffect(() => {
    if (!id) return;
    Promise.allSettled([publicApi.match(id), publicApi.matchSeats(id)])
      .then(([m, s]) => {
        if (m.status === "fulfilled") setMatch(m.value);
        else setErr(m.reason?.message);
        if (s.status === "fulfilled") {
          setSeats(Array.isArray(s.value) ? s.value : s.value?.seatList || []);
        }
      });
  }, [id]);

  const blocs = useMemo(() => {
    if (!seats) return [];
    const map = new Map();
    for (const seat of seats) {
      const bId = seat.blocId ?? seat.bloc?.id;
      const bName = seat.blocName ?? seat.bloc?.name ?? `Bloc ${bId}`;
      if (!map.has(bId)) map.set(bId, { id: bId, name: bName, seats: [] });
      map.get(bId).seats.push(seat);
    }
    for (const b of map.values()) {
      b.seats.sort((a, b) => (a.seatNumber || 0) - (b.seatNumber || 0));
    }
    return Array.from(map.values());
  }, [seats]);

  const selectedCount = Object.keys(picked).length;

  const toggle = (blocId, seat) => {
    if (seat.reserved || seat.isReserved || seat.status === "RESERVED") return;
    const key = `${blocId}:${seat.seatNumber}`;
    setPicked((p) => {
      const n = { ...p };
      if (n[key]) delete n[key];
      else n[key] = { blocId, seatNumber: seat.seatNumber };
      return n;
    });
  };

  const reserve = async () => {
    if (!isAuthed) {
      router.push(`/login?next=/matches/${id}`);
      return;
    }
    if (selectedCount === 0) {
      setFeedback({ kind: "warn", msg: "Pick at least one seat." });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const seatRequests = Object.values(picked).map((p) => ({
        seatNumber: p.seatNumber,
        blocId: p.blocId,
      }));
      await publicApi.reserve({
        userId,
        footballMatchId: Number(id),
        userEmail: email,
        seatRequests,
      });
      setFeedback({
        kind: "ok",
        msg: `Reserved ${selectedCount} seat${selectedCount > 1 ? "s" : ""}. Heading to your tickets…`,
      });
      setTimeout(() => router.push("/my-tickets"), 1100);
    } catch (e) {
      setFeedback({ kind: "err", msg: e.message });
    } finally {
      setBusy(false);
    }
  };

  if (err) {
    return (
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 pt-14">
        <div className="card p-6 border-[color:var(--color-rose)] text-[color:var(--color-rose)]">{err}</div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-5 lg:px-8 pt-12 pb-24">
      {/* Match header — left-aligned (anti-center) */}
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-10 items-end">
        <div>
          <Link href="/matches" className="text-[13px] text-[color:var(--color-mute)] hover:text-[color:var(--color-ink)]">
            ← Back to fixtures
          </Link>
          <h1 className="mt-3 text-[36px] sm:text-[52px] lg:text-[64px] tracking-tight font-semibold leading-[1.02] pb-1">
            {match?.equipe1 || "—"} <span className="text-[color:var(--color-mute)]">vs</span> {match?.equipe2 || "—"}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-[color:var(--color-mute)]">
            {match?.date && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={16} /> {match.date} · {match?.time?.slice(0, 5)}
              </span>
            )}
            {match?.stadiumName && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={16} /> {match.stadiumName}
              </span>
            )}
            {match?.matchPriceModifier != null && (
              <span className="font-mono text-[color:var(--color-ink)]">
                Price modifier ×{Number(match.matchPriceModifier).toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {/* Team crests */}
        <div className="card p-5 flex items-center justify-around gap-4">
          <Crest src={staticUrl(match?.equipe1Logo)} name={match?.equipe1} />
          <div className="font-mono text-[12px] uppercase tracking-[0.2em] text-[color:var(--color-mute)]">vs</div>
          <Crest src={staticUrl(match?.equipe2Logo)} name={match?.equipe2} />
        </div>
      </div>

      {/* Seat picker */}
      <section className="mt-14">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <h2 className="text-[26px] sm:text-[32px] tracking-tight font-semibold">
            Choose your seats
          </h2>
          <div className="flex items-center gap-4 text-[12px] text-[color:var(--color-mute)]">
            <LegendDot color="white" border>Available</LegendDot>
            <LegendDot color="var(--color-cobalt)">Selected</LegendDot>
            <LegendDot color="var(--color-paper-2)" border>Taken</LegendDot>
          </div>
        </div>

        {!seats && (
          <div className="mt-10 card p-10 text-center text-[color:var(--color-mute)]">
            Loading seat map…
          </div>
        )}

        {seats && blocs.length === 0 && (
          <div className="mt-10 card p-10 text-center text-[color:var(--color-mute)]">
            No seats available for this fixture yet.
          </div>
        )}

        <div className="mt-8 flex flex-col gap-8">
          {blocs.map((b) => (
            <div key={b.id} className="card p-5">
              <div className="flex items-center justify-between">
                <div className="text-[15px] font-semibold tracking-tight">{b.name}</div>
                <div className="text-[12px] font-mono text-[color:var(--color-mute)]">
                  {b.seats.filter((s) => !(s.reserved || s.isReserved || s.status === "RESERVED")).length} / {b.seats.length} free
                </div>
              </div>
              <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(38px,1fr))] gap-2">
                {b.seats.map((seat) => {
                  const reserved = seat.reserved || seat.isReserved || seat.status === "RESERVED";
                  const key = `${b.id}:${seat.seatNumber}`;
                  const isPicked = !!picked[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={reserved}
                      onClick={() => toggle(b.id, seat)}
                      aria-label={`Seat ${seat.seatNumber}${reserved ? " (taken)" : ""}`}
                      className={[
                        "h-10 rounded-md text-[11px] font-mono inline-flex items-center justify-center transition-colors",
                        reserved
                          ? "bg-[color:var(--color-paper-2)] text-[color:var(--color-mute)] cursor-not-allowed border border-transparent"
                          : isPicked
                          ? "bg-[color:var(--color-cobalt)] text-white border border-[color:var(--color-cobalt)]"
                          : "bg-white text-[color:var(--color-ink)] border border-[#d6d3c8] hover:border-[color:var(--color-ink)]",
                      ].join(" ")}
                    >
                      {seat.seatNumber}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sticky checkout bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t border-[#e6e3d8] bg-[color:var(--color-paper)]/95 backdrop-blur">
        <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[color:var(--color-ink)] text-[color:var(--color-paper)]">
              <Armchair size={18} />
            </span>
            <div>
              <div className="text-[14px] font-medium">
                {selectedCount === 0 ? "No seats selected" : `${selectedCount} seat${selectedCount > 1 ? "s" : ""} selected`}
              </div>
              {feedback && (
                <div
                  className={
                    "text-[12px] inline-flex items-center gap-1 mt-0.5 " +
                    (feedback.kind === "ok"
                      ? "text-[color:var(--color-emerald)]"
                      : feedback.kind === "warn"
                      ? "text-[color:var(--color-amber)]"
                      : "text-[color:var(--color-rose)]")
                  }
                >
                  {feedback.kind === "ok" ? <CheckCircle size={12} weight="fill" /> : <Warning size={12} weight="fill" />}
                  {feedback.msg}
                </div>
              )}
            </div>
          </div>
          <button
            onClick={reserve}
            disabled={busy || selectedCount === 0}
            className="btn btn-cobalt"
          >
            <Ticket size={16} weight="fill" />
            {busy ? "Reserving…" : isAuthed ? "Confirm reservation" : "Sign in to reserve"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Crest({ src, name }) {
  return (
    <div className="flex flex-col items-center gap-2 min-w-0">
      <div className="relative h-20 w-20 rounded-full bg-[color:var(--color-paper-2)] overflow-hidden">
        {src ? (
          <Image src={src} alt={name || "team"} fill sizes="80px" className="object-cover" />
        ) : (
          <div className="h-full w-full grid place-items-center text-[12px] font-mono text-[color:var(--color-mute)]">
            {(name || "?").slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>
      <div className="text-[14px] font-medium truncate max-w-[120px] text-center">{name || "TBA"}</div>
    </div>
  );
}

function LegendDot({ color, border, children }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="inline-block h-3 w-3 rounded-sm"
        style={{ background: color, border: border ? "1px solid #d6d3c8" : "none" }}
      />
      {children}
    </span>
  );
}
