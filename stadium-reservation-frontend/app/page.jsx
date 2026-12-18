"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { publicApi } from "@/lib/api";
import MatchCard from "@/components/MatchCard";
import { ArrowRight, Lightning, ShieldCheck, MapPinArea } from "@phosphor-icons/react";

export default function HomePage() {
  const [matches, setMatches] = useState([]);
  const [stadiums, setStadiums] = useState([]);
  const [err, setErr] = useState(null);

  useEffect(() => {
    Promise.allSettled([publicApi.matches(), publicApi.stadiums()])
      .then(([m, s]) => {
        if (m.status === "fulfilled") {
          setMatches(m.value?.footballMatchList || m.value || []);
        }
        if (s.status === "fulfilled") {
          setStadiums(s.value?.stadiumList || s.value || []);
        }
        if (m.status === "rejected" && s.status === "rejected") {
          setErr("Backend unreachable. Start the API on " + (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081"));
        }
      });
  }, []);

  const feature = matches[0];
  const rest = matches.slice(1, 7);

  return (
    <>
      {/* HERO — left-aligned (anti-center bias). Split layout. Max 4 text elements. */}
      <section className="relative overflow-hidden border-b border-[#e6e3d8]">
        <div className="grid-bg absolute inset-0 opacity-50 pointer-events-none" />
        <div className="relative max-w-[1400px] mx-auto px-5 lg:px-8 pt-20 pb-24 lg:pt-24 lg:pb-28 grid lg:grid-cols-[1.15fr_1fr] gap-12 items-center">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="eyebrow"
            >
              Matchday · season 25/26
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="mt-5 text-[44px] sm:text-[56px] lg:text-[76px] leading-[0.95] tracking-tight font-semibold pb-1"
            >
              Pick a seat.<br />
              <span className="text-[color:var(--color-cobalt)] italic leading-[1.1]">Walk in.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.18 }}
              className="mt-6 text-[17px] text-[color:var(--color-mute)] leading-relaxed max-w-[52ch]"
            >
              Real stadium maps, live bloc availability, no bot queues.
              Reserve in seconds, get a ticket QR, and meet your team.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link href="/matches" className="btn btn-primary">
                Browse fixtures <ArrowRight size={16} weight="bold" />
              </Link>
              <Link href="/register" className="btn btn-ghost">
                Create an account
              </Link>
            </motion.div>
          </div>

          {/* Hero asset: featured match card OR a real photo. Per skill: real images mandatory. */}
          <div className="relative">
            <div className="absolute -inset-6 bg-[color:var(--color-cobalt)]/10 rounded-[28px] rotate-1" aria-hidden />
            {feature ? (
              <div className="relative">
                <MatchCard match={feature} variant="feature" />
              </div>
            ) : (
              <div className="relative card aspect-[5/4] overflow-hidden">
                <Image
                  src="https://picsum.photos/seed/statium-floodlights/900/720"
                  alt="Stadium floodlights at night"
                  fill
                  sizes="(max-width: 1024px) 100vw, 540px"
                  priority
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--color-ink)]/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <div className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-80">
                    Tonight
                  </div>
                  <div className="text-[22px] font-semibold mt-1">
                    No live fixtures published yet.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {err && (
        <div className="max-w-[1400px] mx-auto px-5 lg:px-8 mt-6">
          <div className="card p-4 border-[color:var(--color-rose)] text-[color:var(--color-rose)] text-[14px]">
            {err}
          </div>
        </div>
      )}

      {/* Value strip — three even items, no eyebrow (eyebrow budget reserved for sections below) */}
      <section className="max-w-[1400px] mx-auto px-5 lg:px-8 py-16 border-b border-[#e6e3d8]">
        <div className="grid md:grid-cols-3 gap-6">
          <Value
            icon={<Lightning size={22} weight="duotone" />}
            title="Booked in under 30 seconds"
            body="Pick a bloc, pick a seat, confirm. No 8-step checkout, no upsell drawer."
          />
          <Value
            icon={<MapPinArea size={22} weight="duotone" />}
            title="Real stadium maps"
            body="Every venue is modeled bloc by bloc with current pricing — what you see is what you sit in."
          />
          <Value
            icon={<ShieldCheck size={22} weight="duotone" />}
            title="One seat, one buyer"
            body="Seats lock the moment a fan reserves them. No double-bookings, no chargebacks at the gate."
          />
        </div>
      </section>

      {/* Upcoming fixtures — DIFFERENT layout family (3-col grid). Eyebrow allowed (next one after hero). */}
      {rest.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-5 lg:px-8 py-20 border-b border-[#e6e3d8]">
          <div className="flex items-end justify-between gap-6 flex-wrap">
            <div>
              <span className="eyebrow">Upcoming fixtures</span>
              <h2 className="mt-3 text-[32px] sm:text-[42px] tracking-tight font-semibold leading-[1.05]">
                The next fifteen days, in one feed.
              </h2>
            </div>
            <Link href="/matches" className="text-[14px] inline-flex items-center gap-1 underline underline-offset-4">
              See all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {rest.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        </section>
      )}

      {/* Stadium wall — full-width different layout (horizontal scroll-ish bento). No eyebrow (budget). */}
      {stadiums.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-5 lg:px-8 py-20">
          <h2 className="text-[28px] sm:text-[36px] tracking-tight font-semibold max-w-[26ch] leading-tight">
            Stadiums on the platform
          </h2>
          <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {stadiums.slice(0, 8).map((s) => (
              <Link
                key={s.id}
                href={`/stadiums#stadium-${s.id}`}
                className="card group block aspect-[4/5] relative overflow-hidden"
              >
                <Image
                  src={
                    s.image
                      ? s.image.startsWith("http") ? s.image : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081"}/${s.image.replace(/^\//, "")}`
                      : `https://picsum.photos/seed/stadium-${s.id}/600/750`
                  }
                  alt={s.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[color:var(--color-ink)]/90 via-[color:var(--color-ink)]/30 to-transparent">
                  <div className="text-white text-[17px] font-medium leading-tight">{s.name}</div>
                  <div className="text-white/70 text-[12px]">{s.location}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Closing CTA band — full-width different layout family, NO eyebrow */}
      <section className="border-t border-[#e6e3d8] bg-[color:var(--color-ink)] text-[color:var(--color-paper)]">
        <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-20 grid lg:grid-cols-[1.3fr_1fr] gap-10 items-end">
          <h2 className="text-[34px] sm:text-[48px] lg:text-[64px] tracking-tight font-semibold leading-[1.02]">
            One account. Every<br />stadium on the list.
          </h2>
          <div>
            <p className="text-white/70 text-[15px] leading-relaxed max-w-[40ch]">
              Sign up once. Your tickets, your refunds and your seat history live in one place.
            </p>
            <div className="mt-6 flex gap-3 flex-wrap">
              <Link href="/register" className="btn btn-cobalt">Open an account</Link>
              <Link href="/matches" className="btn btn-ghost border-white text-white hover:bg-white hover:text-[color:var(--color-ink)]">
                Browse fixtures
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Value({ icon, title, body }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[color:var(--color-ink)] text-[color:var(--color-paper)]">
        {icon}
      </span>
      <div className="text-[18px] font-semibold tracking-tight">{title}</div>
      <p className="text-[14px] text-[color:var(--color-mute)] leading-relaxed max-w-[44ch]">{body}</p>
    </div>
  );
}
