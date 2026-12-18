"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { List, X, Ticket } from "@phosphor-icons/react";
import { useState } from "react";

const ITEMS = [
  { href: "/", label: "Home" },
  { href: "/matches", label: "Matches" },
  { href: "/stadiums", label: "Stadiums" },
];

export default function Nav() {
  const path = usePathname();
  const { isAuthed, isAdmin, email, logout, ready } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[color:var(--color-paper)]/85 backdrop-blur border-b border-[#e6e3d8]">
      <div className="max-w-[1400px] mx-auto h-[68px] px-5 lg:px-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span
            aria-hidden
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[color:var(--color-ink)] text-[color:var(--color-paper)]"
          >
            <Ticket size={16} weight="fill" />
          </span>
          <span className="text-[17px]">Statium</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-8 text-[14px]">
          {ITEMS.map((i) => {
            const active = path === i.href || (i.href !== "/" && path?.startsWith(i.href));
            return (
              <Link
                key={i.href}
                href={i.href}
                className={
                  active
                    ? "text-[color:var(--color-ink)]"
                    : "text-[color:var(--color-mute)] hover:text-[color:var(--color-ink)] transition-colors"
                }
              >
                {i.label}
              </Link>
            );
          })}
          {isAuthed && (
            <Link
              href="/my-tickets"
              className={
                path?.startsWith("/my-tickets")
                  ? "text-[color:var(--color-ink)]"
                  : "text-[color:var(--color-mute)] hover:text-[color:var(--color-ink)]"
              }
            >
              My tickets
            </Link>
          )}
          {isAdmin && (
            <Link
              href="/admin"
              className={
                path?.startsWith("/admin")
                  ? "text-[color:var(--color-ink)]"
                  : "text-[color:var(--color-mute)] hover:text-[color:var(--color-ink)]"
              }
            >
              Admin
            </Link>
          )}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          {ready && !isAuthed && (
            <>
              <Link href="/login" className="text-[14px] text-[color:var(--color-ink)] px-3 py-2">
                Sign in
              </Link>
              <Link href="/register" className="btn btn-primary text-[14px]">
                Get a seat
              </Link>
            </>
          )}
          {ready && isAuthed && (
            <>
              <span className="text-[13px] text-[color:var(--color-mute)] max-w-[180px] truncate">
                {email}
              </span>
              <button onClick={logout} className="btn btn-ghost text-[14px]">
                Sign out
              </button>
            </>
          )}
        </div>

        <button
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden h-9 w-9 grid place-items-center rounded-full border border-[color:var(--color-ink)]"
        >
          {open ? <X size={18} /> : <List size={18} />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[#e6e3d8] bg-[color:var(--color-paper)]">
          <div className="px-5 py-4 flex flex-col gap-2 text-[15px]">
            {ITEMS.map((i) => (
              <Link key={i.href} href={i.href} onClick={() => setOpen(false)}>
                {i.label}
              </Link>
            ))}
            {isAuthed && (
              <Link href="/my-tickets" onClick={() => setOpen(false)}>
                My tickets
              </Link>
            )}
            {isAdmin && (
              <Link href="/admin" onClick={() => setOpen(false)}>
                Admin
              </Link>
            )}
            <div className="h-px bg-[#e6e3d8] my-2" />
            {!isAuthed ? (
              <>
                <Link href="/login" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
                <Link href="/register" className="btn btn-primary w-full" onClick={() => setOpen(false)}>
                  Get a seat
                </Link>
              </>
            ) : (
              <button onClick={() => { logout(); setOpen(false); }} className="btn btn-ghost w-full">
                Sign out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
