"use client";

import Link from "next/link";
import Image from "next/image";
import { staticUrl } from "@/lib/api";
import { ArrowUpRight, Calendar, MapPin } from "@phosphor-icons/react";

function fmtDate(d, t) {
  if (!d) return "TBA";
  try {
    const date = new Date(`${d}T${t || "00:00:00"}`);
    return date.toLocaleDateString(undefined, {
      weekday: "short",
      day: "2-digit",
      month: "short",
    });
  } catch {
    return d;
  }
}
function fmtTime(t) {
  if (!t) return "";
  return t.slice(0, 5);
}

export default function MatchCard({ match, variant = "default" }) {
  if (!match) return null;
  const l1 = staticUrl(match.equipe1Logo || match.equipe1LogoUrl);
  const l2 = staticUrl(match.equipe2Logo || match.equipe2LogoUrl);

  if (variant === "feature") {
    return (
      <Link
        href={`/matches/${match.id}`}
        className="card group relative block p-7 hover:border-[color:var(--color-ink)] transition-colors"
      >
        <div className="flex items-center justify-between text-[12px] text-[color:var(--color-mute)]">
          <span className="font-mono uppercase tracking-[0.2em]">
            Featured fixture
          </span>
          <ArrowUpRight size={18} className="opacity-50 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="mt-8 flex items-center justify-between gap-5">
          <Team logo={l1} name={match.equipe1} big />
          <div className="text-center">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[color:var(--color-mute)]">
              vs
            </div>
            <div className="mt-1 text-[32px] font-semibold tracking-tight tabular-nums">
              {fmtTime(match.time) || "—"}
            </div>
          </div>
          <Team logo={l2} name={match.equipe2} big reverse />
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[color:var(--color-mute)]">
          <span className="inline-flex items-center gap-1.5"><Calendar size={14} /> {fmtDate(match.date, match.time)}</span>
          {match.stadiumName && (
            <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> {match.stadiumName}</span>
          )}
          {match.matchPriceModifier != null && (
            <span className="font-mono text-[color:var(--color-ink)]">
              ×{Number(match.matchPriceModifier).toFixed(2)} price
            </span>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/matches/${match.id}`}
      className="card group block p-5 hover:border-[color:var(--color-ink)] transition-colors"
    >
      <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.2em] text-[color:var(--color-mute)]">
        <span>{fmtDate(match.date, match.time)}</span>
        <span>{fmtTime(match.time)}</span>
      </div>
      <div className="mt-5 flex items-center justify-between gap-4">
        <Team logo={l1} name={match.equipe1} />
        <span className="font-mono text-[10px] text-[color:var(--color-mute)]">VS</span>
        <Team logo={l2} name={match.equipe2} reverse />
      </div>
      <div className="mt-5 flex items-center justify-between text-[12px] text-[color:var(--color-mute)]">
        <span className="inline-flex items-center gap-1"><MapPin size={12} /> {match.stadiumName || "Stadium TBA"}</span>
        <span className="inline-flex items-center gap-1 text-[color:var(--color-ink)] font-medium">
          Reserve <ArrowUpRight size={14} />
        </span>
      </div>
    </Link>
  );
}

function Team({ logo, name, big, reverse }) {
  const size = big ? 56 : 36;
  return (
    <div className={`flex items-center gap-3 min-w-0 ${reverse ? "flex-row-reverse text-right" : ""}`}>
      <div
        className="relative shrink-0 rounded-full bg-[color:var(--color-paper-2)] overflow-hidden"
        style={{ width: size, height: size }}
      >
        {logo ? (
          <Image src={logo} alt={name || "team"} fill sizes={`${size}px`} className="object-cover" />
        ) : (
          <div className="h-full w-full grid place-items-center text-[10px] font-mono text-[color:var(--color-mute)]">
            {(name || "?").slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>
      <div className="min-w-0">
        <div className={`truncate ${big ? "text-[18px] font-semibold" : "text-[15px] font-medium"}`}>
          {name || "TBA"}
        </div>
      </div>
    </div>
  );
}
