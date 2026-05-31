"use client";

import { useState } from "react";

const EXAMPLE = `{
  "source": "manual",
  "phase": "preconteo",
  "mesasProcesadas": 50000,
  "mesasTotal": 113000,
  "participacionPct": 52.3,
  "tallies": [
    { "id": "cepeda", "votos": 4200000 },
    { "id": "delaespriella", "votos": 2800000 },
    { "id": "valencia", "votos": 1800000 }
  ]
}`;

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [json, setJson] = useState(EXAMPLE);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setMsg(null);
    try {
      const parsed = JSON.parse(json);
      const res = await fetch("/api/admin/ingest", {
        method: "POST",
        headers: { "content-type": "application/json", "x-admin-token": token },
        body: JSON.stringify({ json: parsed }),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ ok: true, text: `Publicado ✓ líder=${data.leaderId} · ${data.mesasPct}% mesas` });
      } else {
        setMsg({ ok: false, text: data.error || "Error" });
      }
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "JSON inválido" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-xl font-bold">Panel manual de ingesta</h1>
      <p className="mt-1 text-sm text-muted">
        Fallback para publicar datos cuando el scraper automático falle. Acepta un Snapshot
        completo o el formato simplificado del ejemplo.
      </p>

      <label className="mt-6 block text-sm font-medium">Token de administrador</label>
      <input
        type="password"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        className="mt-1 w-full rounded-xl border border-line bg-panel2 px-3 py-2 text-sm outline-none focus:border-accent"
        placeholder="ADMIN_TOKEN"
      />

      <label className="mt-4 block text-sm font-medium">JSON de resultados</label>
      <textarea
        value={json}
        onChange={(e) => setJson(e.target.value)}
        rows={16}
        spellCheck={false}
        className="mt-1 w-full rounded-xl border border-line bg-panel2 px-3 py-2 font-mono text-xs outline-none focus:border-accent"
      />

      <button
        onClick={submit}
        disabled={busy}
        className="mt-4 rounded-xl bg-accent px-4 py-2 font-semibold text-ink disabled:opacity-50"
      >
        {busy ? "Publicando…" : "Publicar resultados"}
      </button>

      {msg && (
        <p className={`mt-3 text-sm ${msg.ok ? "text-emerald-400" : "text-rose-400"}`}>
          {msg.text}
        </p>
      )}
    </main>
  );
}
