"use client";
import { useEffect, useState } from "react";
import { History } from "lucide-react";

const label = (name) => {
  const m = name.match(/content-(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})/);
  if (!m) return name;
  return new Date(`${m[1]}T${m[2]}:${m[3]}:${m[4]}Z`).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
};

export default function AdminBackups({ onRestored }) {
  const [list, setList] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const load = () => fetch("/api/admin/backups").then((r) => (r.ok ? r.json() : null)).then(setList).catch(() => setList(null));
  useEffect(() => { load(); }, []);
  if (!list?.available || !list.backups.length) return null;

  const restore = async (name) => {
    if (!confirm(`${label(name)} tarihinde değiştirilmeden önceki hali geri yüklensin mi? Şu anki hali de yedeklenir.`)) return;
    setBusy(true); setMsg("");
    const r = await fetch("/api/admin/backups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
    setBusy(false);
    if (r.ok) { setMsg("Geri yüklendi. Site yaklaşık 1 dakikada güncellenir."); onRestored?.(); load(); } else setMsg("Geri yüklenemedi.");
  };

  return (
    <details className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6">
      <summary className="flex cursor-pointer items-center gap-2 text-lg font-extrabold"><History className="h-5 w-5 text-green-700" />Önceki sürümler</summary>
      <p className="mt-2 text-sm text-ink/60">Yanlışlıkla bir şeyi sildiyseniz eski haline dönebilirsiniz. Her kayıt öncesinde önceki hali otomatik saklanır.</p>
      <ul className="mt-3 divide-y divide-ink/5">
        {list.backups.map((n) => (
          <li key={n} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className="font-semibold">{label(n)} öncesi</span>
            <button disabled={busy} onClick={() => restore(n)} className="rounded-full bg-mist px-4 py-2 font-bold ring-1 ring-ink/10 hover:bg-white disabled:opacity-50">Geri yükle</button>
          </li>
        ))}
      </ul>
      {msg && <p className="mt-2 text-sm font-bold text-green-700">{msg}</p>}
    </details>
  );
}
