"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { publicApi, admin } from "@/lib/api";

const TABS = [
  { id: "stadium", label: "New stadium" },
  { id: "match", label: "New match" },
  { id: "users", label: "Users" },
  { id: "tickets", label: "Tickets" },
];

export default function AdminPage() {
  const { isAuthed, isAdmin, ready } = useAuth();
  const [tab, setTab] = useState("stadium");

  if (ready && (!isAuthed || !isAdmin)) {
    return (
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-20">
        <div className="card p-10 max-w-[520px]">
          <span className="eyebrow">Restricted</span>
          <h1 className="mt-3 text-[28px] font-semibold tracking-tight">Admin console requires an ADMIN account</h1>
          <p className="mt-3 text-[14px] text-[color:var(--color-mute)]">
            Sign in with admin@test.com / adminpass or any operator account.
          </p>
          <div className="mt-6 flex gap-3">
            <Link href="/login?next=/admin" className="btn btn-primary">Sign in</Link>
            <Link href="/" className="btn btn-ghost">Back home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-14">
      <span className="eyebrow">Admin console</span>
      <h1 className="mt-3 text-[36px] sm:text-[44px] tracking-tight font-semibold leading-[1.05]">
        Run the platform.
      </h1>

      <div className="mt-8 flex gap-2 flex-wrap">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={
              "px-4 py-2 rounded-full text-[13px] border transition-colors " +
              (tab === t.id
                ? "bg-[color:var(--color-ink)] text-[color:var(--color-paper)] border-[color:var(--color-ink)]"
                : "bg-white border-[#d6d3c8] hover:border-[color:var(--color-ink)]")
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-10">
        {tab === "stadium" && <StadiumForm />}
        {tab === "match" && <MatchForm />}
        {tab === "users" && <UsersPanel />}
        {tab === "tickets" && <TicketsPanel />}
      </div>
    </div>
  );
}

// ---------- Stadium form ----------
function StadiumForm() {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState(null);
  const [blocks, setBlocks] = useState([
    { name: "A", totalPlace: 100, defaultPrice: 20 },
  ]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (!image) throw new Error("Stadium image is required");
      const dto = {
        name,
        location,
        blocks: blocks.map((b) => ({
          name: b.name,
          totalPlace: Number(b.totalPlace),
          defaultPrice: Number(b.defaultPrice),
        })),
      };
      await publicApi.addStadium(dto, image);
      setMsg({ kind: "ok", text: `Stadium "${name}" created.` });
      setName(""); setLocation(""); setImage(null);
      setBlocks([{ name: "A", totalPlace: 100, defaultPrice: 20 }]);
    } catch (e) {
      setMsg({ kind: "err", text: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card p-6 grid lg:grid-cols-2 gap-6 max-w-[1000px]">
      <div className="field"><label>Stadium name</label>
        <input required value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="field"><label>Location</label>
        <input required value={location} onChange={(e) => setLocation(e.target.value)} /></div>
      <div className="field lg:col-span-2"><label>Cover image</label>
        <input type="file" accept="image/*" required onChange={(e) => setImage(e.target.files?.[0] || null)} /></div>

      <div className="lg:col-span-2">
        <div className="flex items-center justify-between">
          <div className="text-[14px] font-medium">Blocs</div>
          <button type="button" className="btn btn-ghost text-[13px]"
            onClick={() => setBlocks((b) => [...b, { name: "", totalPlace: 50, defaultPrice: 20 }])}>
            + Add bloc
          </button>
        </div>
        <div className="mt-3 grid gap-3">
          {blocks.map((b, i) => (
            <div key={i} className="grid grid-cols-[1fr_120px_140px_40px] gap-2 items-center">
              <input className="rounded-[10px] border border-[#d6d3c8] px-3 py-2 text-[14px]"
                placeholder="Bloc name" value={b.name}
                onChange={(e) => setBlocks((arr) => arr.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} />
              <input type="number" min="1" className="rounded-[10px] border border-[#d6d3c8] px-3 py-2 text-[14px]"
                placeholder="Seats" value={b.totalPlace}
                onChange={(e) => setBlocks((arr) => arr.map((x, j) => j === i ? { ...x, totalPlace: e.target.value } : x))} />
              <input type="number" min="0" step="0.5" className="rounded-[10px] border border-[#d6d3c8] px-3 py-2 text-[14px]"
                placeholder="Price" value={b.defaultPrice}
                onChange={(e) => setBlocks((arr) => arr.map((x, j) => j === i ? { ...x, defaultPrice: e.target.value } : x))} />
              <button type="button" aria-label="remove"
                className="h-9 w-9 rounded-full border border-[#d6d3c8] hover:border-[color:var(--color-rose)] hover:text-[color:var(--color-rose)]"
                onClick={() => setBlocks((arr) => arr.length > 1 ? arr.filter((_, j) => j !== i) : arr)}>×</button>
            </div>
          ))}
        </div>
      </div>

      {msg && (
        <div className={"lg:col-span-2 text-[13px] " + (msg.kind === "ok" ? "text-[color:var(--color-emerald)]" : "text-[color:var(--color-rose)]")}>
          {msg.text}
        </div>
      )}
      <div className="lg:col-span-2">
        <button disabled={busy} className="btn btn-primary">{busy ? "Creating…" : "Create stadium"}</button>
      </div>
    </form>
  );
}

// ---------- Match form ----------
function MatchForm() {
  const [stadiums, setStadiums] = useState([]);
  const [form, setForm] = useState({
    date: "",
    time: "20:00:00",
    equipe1: "",
    equipe2: "",
    stadiumId: "",
    matchPriceModifier: 1,
  });
  const [logo1, setLogo1] = useState(null);
  const [logo2, setLogo2] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    publicApi.stadiums().then((d) => setStadiums(d?.stadiumList || d || [])).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (!logo1 || !logo2) throw new Error("Both team logos are required");
      const dto = {
        date: form.date,
        time: form.time.length === 5 ? form.time + ":00" : form.time,
        equipe1: form.equipe1,
        equipe2: form.equipe2,
        stadiumId: Number(form.stadiumId),
        matchPriceModifier: Number(form.matchPriceModifier),
      };
      await publicApi.addMatch(dto, logo1, logo2);
      setMsg({ kind: "ok", text: `Match ${form.equipe1} vs ${form.equipe2} created.` });
      setForm((f) => ({ ...f, equipe1: "", equipe2: "" }));
      setLogo1(null); setLogo2(null);
    } catch (e) {
      setMsg({ kind: "err", text: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card p-6 grid lg:grid-cols-2 gap-6 max-w-[1000px]">
      <div className="field"><label>Date</label>
        <input type="date" required value={form.date} onChange={set("date")} /></div>
      <div className="field"><label>Kick-off time</label>
        <input type="time" required value={form.time.slice(0, 5)} onChange={(e) => set("time")({ target: { value: e.target.value + ":00" } })} /></div>
      <div className="field"><label>Home team (equipe 1)</label>
        <input required value={form.equipe1} onChange={set("equipe1")} /></div>
      <div className="field"><label>Away team (equipe 2)</label>
        <input required value={form.equipe2} onChange={set("equipe2")} /></div>
      <div className="field"><label>Home logo</label>
        <input type="file" accept="image/*" required onChange={(e) => setLogo1(e.target.files?.[0] || null)} /></div>
      <div className="field"><label>Away logo</label>
        <input type="file" accept="image/*" required onChange={(e) => setLogo2(e.target.files?.[0] || null)} /></div>
      <div className="field"><label>Stadium</label>
        <select required value={form.stadiumId} onChange={set("stadiumId")}>
          <option value="">Select a stadium…</option>
          {stadiums.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.location}</option>)}
        </select>
      </div>
      <div className="field"><label>Price modifier</label>
        <input type="number" min="0.1" step="0.1" required value={form.matchPriceModifier} onChange={set("matchPriceModifier")} />
      </div>

      {msg && (
        <div className={"lg:col-span-2 text-[13px] " + (msg.kind === "ok" ? "text-[color:var(--color-emerald)]" : "text-[color:var(--color-rose)]")}>
          {msg.text}
        </div>
      )}
      <div className="lg:col-span-2">
        <button disabled={busy} className="btn btn-primary">{busy ? "Creating…" : "Create match"}</button>
      </div>
    </form>
  );
}

// ---------- Users ----------
function UsersPanel() {
  const [users, setUsers] = useState(null);
  const [err, setErr] = useState(null);

  const load = () => admin.users()
    .then((d) => setUsers(Array.isArray(d) ? d : d?.userList || []))
    .catch((e) => setErr(e.message));

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!confirm(`Delete user #${id}?`)) return;
    try { await admin.deleteUser(id); load(); }
    catch (e) { setErr(e.message); }
  };

  if (err) return <div className="card p-5 text-[color:var(--color-rose)]">{err}</div>;
  if (!users) return <div className="card p-10 text-[color:var(--color-mute)]">Loading users…</div>;

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-[14px]">
        <thead className="bg-[color:var(--color-paper-2)] text-left text-[12px] uppercase tracking-wider text-[color:var(--color-mute)]">
          <tr>
            <th className="px-4 py-3">ID</th>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-t border-[#ecebe4]">
              <td className="px-4 py-3 font-mono text-[12px]">{u.id}</td>
              <td className="px-4 py-3">{u.prenom} {u.nom}</td>
              <td className="px-4 py-3">{u.email}</td>
              <td className="px-4 py-3">
                <span className="font-mono text-[11px] uppercase px-2 py-1 rounded-full bg-[color:var(--color-paper-2)]">{u.role}</span>
              </td>
              <td className="px-4 py-3 text-right">
                <button onClick={() => remove(u.id)} className="text-[13px] text-[color:var(--color-rose)] hover:underline">Delete</button>
              </td>
            </tr>
          ))}
          {users.length === 0 && (
            <tr><td colSpan={5} className="px-4 py-10 text-center text-[color:var(--color-mute)]">No users.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// ---------- Tickets ----------
function TicketsPanel() {
  const [tickets, setTickets] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    admin.tickets()
      .then((d) => setTickets(Array.isArray(d) ? d : d?.ticketList || []))
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <div className="card p-5 text-[color:var(--color-rose)]">{err}</div>;
  if (!tickets) return <div className="card p-10 text-[color:var(--color-mute)]">Loading tickets…</div>;

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-[14px]">
        <thead className="bg-[color:var(--color-paper-2)] text-left text-[12px] uppercase tracking-wider text-[color:var(--color-mute)]">
          <tr>
            <th className="px-4 py-3">ID</th>
            <th className="px-4 py-3">Match</th>
            <th className="px-4 py-3">Bloc</th>
            <th className="px-4 py-3">Seat</th>
            <th className="px-4 py-3">Buyer</th>
            <th className="px-4 py-3 text-right">Price</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t.id} className="border-t border-[#ecebe4]">
              <td className="px-4 py-3 font-mono text-[12px]">{t.id}</td>
              <td className="px-4 py-3">{(t.equipe1 || t.team1 || "—")} vs {(t.equipe2 || t.team2 || "—")}</td>
              <td className="px-4 py-3">{t.blocName || "—"}</td>
              <td className="px-4 py-3 font-mono">{t.seatNumber ?? "—"}</td>
              <td className="px-4 py-3">{t.userEmail || t.email || "—"}</td>
              <td className="px-4 py-3 text-right font-mono">{t.price != null ? `${Number(t.price).toFixed(2)} TND` : "—"}</td>
            </tr>
          ))}
          {tickets.length === 0 && (
            <tr><td colSpan={6} className="px-4 py-10 text-center text-[color:var(--color-mute)]">No tickets.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
