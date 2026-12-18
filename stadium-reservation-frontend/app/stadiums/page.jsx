"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { publicApi, staticUrl } from "@/lib/api";
import { MapPin } from "@phosphor-icons/react";

export default function StadiumsPage() {
  const [stadiums, setStadiums] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    publicApi
      .stadiums()
      .then((d) => setStadiums(d?.stadiumList || d || []))
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-16">
      <span className="eyebrow">Venues</span>
      <h1 className="mt-3 text-[40px] sm:text-[52px] tracking-tight font-semibold leading-[1.05] max-w-[18ch]">
        Stadiums on the platform.
      </h1>

      {err && <div className="mt-8 card p-5 text-[color:var(--color-rose)]">{err}</div>}

      {!stadiums && !err && (
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card aspect-[5/3] animate-pulse bg-[color:var(--color-paper-2)] border-transparent" />
          ))}
        </div>
      )}

      {stadiums && stadiums.length === 0 && (
        <div className="mt-10 card p-10 text-center text-[color:var(--color-mute)]">
          No stadiums published yet.
        </div>
      )}

      {stadiums && stadiums.length > 0 && (
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {stadiums.map((s) => {
            const img = s.image
              ? staticUrl(s.image)
              : `https://picsum.photos/seed/stadium-${s.id}/800/520`;
            const blocs = s.blocs || s.blocks || [];
            return (
              <div key={s.id} id={`stadium-${s.id}`} className="card overflow-hidden">
                <div className="relative aspect-[5/3]">
                  <Image
                    src={img}
                    alt={s.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="text-[18px] font-semibold tracking-tight">{s.name}</div>
                  <div className="mt-1 text-[13px] text-[color:var(--color-mute)] inline-flex items-center gap-1">
                    <MapPin size={12} /> {s.location || "—"}
                  </div>
                  {blocs.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-2 text-[12px]">
                      {blocs.slice(0, 6).map((b) => (
                        <div key={b.id || b.name} className="flex items-center justify-between border-t border-[#ecebe4] pt-2">
                          <span className="font-medium">{b.name}</span>
                          <span className="font-mono text-[color:var(--color-mute)]">
                            {b.totalPlace ?? b.capacity ?? "—"} seats
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-14 card p-6 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="text-[16px] font-semibold">Run a stadium?</div>
          <p className="text-[13px] text-[color:var(--color-mute)] mt-1">
            Operators can add venues and fixtures from the admin console.
          </p>
        </div>
        <Link href="/admin" className="btn btn-ghost">Open admin console</Link>
      </div>
    </div>
  );
}
