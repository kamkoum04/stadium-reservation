"use client";

import { useEffect, useMemo, useState } from "react";
import { publicApi } from "@/lib/api";
import MatchCard from "@/components/MatchCard";
import { MagnifyingGlass } from "@phosphor-icons/react";

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [q, setQ] = useState("");
  const [state, setState] = useState("loading");
  const [err, setErr] = useState(null);

  useEffect(() => {
    publicApi
      .matches()
      .then((d) => {
        setMatches(d?.footballMatchList || d || []);
        setState("ok");
      })
      .catch((e) => {
        setErr(e.message);
        setState("error");
      });
  }, []);

  const filtered = useMemo(() => {
    if (!q.trim()) return matches;
    const s = q.toLowerCase();
    return matches.filter(
      (m) =>
        m.equipe1?.toLowerCase().includes(s) ||
        m.equipe2?.toLowerCase().includes(s) ||
        m.stadiumName?.toLowerCase().includes(s)
    );
  }, [q, matches]);

  return (
    <div className="max-w-[1400px] mx-auto px-5 lg:px-8 pt-14 pb-24">
      <div className="flex items-end justify-between gap-6 flex-wrap">
        <div>
          <span className="eyebrow">All fixtures</span>
          <h1 className="mt-3 text-[40px] sm:text-[52px] tracking-tight font-semibold leading-[1.02]">
            Every match on the slate.
          </h1>
        </div>
        <div className="relative w-full sm:w-[340px]">
          <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--color-mute)]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search team or stadium"
            className="w-full bg-white border border-[#d6d3c8] rounded-full pl-9 pr-4 py-2.5 text-[14px] outline-none focus:border-[color:var(--color-ink)]"
          />
        </div>
      </div>

      {state === "loading" && (
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-[170px] animate-pulse bg-[color:var(--color-paper-2)] border-transparent" />
          ))}
        </div>
      )}

      {state === "error" && (
        <div className="mt-10 card p-6 border-[color:var(--color-rose)] text-[color:var(--color-rose)]">
          {err}
        </div>
      )}

      {state === "ok" && filtered.length === 0 && (
        <div className="mt-12 card p-10 text-center">
          <div className="text-[18px] font-semibold">No matches scheduled.</div>
          <p className="mt-2 text-[14px] text-[color:var(--color-mute)]">
            Check back soon — clubs add fixtures every week.
          </p>
        </div>
      )}

      {state === "ok" && filtered.length > 0 && (
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      )}
    </div>
  );
}
