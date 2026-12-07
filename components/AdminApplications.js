"use client";
import { useEffect, useState } from "react";
import { FileText, Trash2, Download, Phone, Mail } from "lucide-react";
import { telHref, mailHref } from "@/data/format";

const card = "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6";
const when = (iso) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export default function AdminApplications() {
  const [d, setD] = useState(null);
  const load = () => fetch("/api/admin/applications").then((r) => (r.ok ? r.json() : null)).then(setD).catch(() => setD(null));
  useEffect(() => { load(); }, []);
  if (!d?.available) return null;

  const remove = async (a) => {
    if (!confirm(`${a.name} adlı kişinin başvurusu ve CV’si silinsin mi?`)) return;
    await fetch(`/api/admin/applications?id=${encodeURIComponent(a.id)}`, { method: "DELETE" });
    load();
  };

  return (
    <section className={card}>
      <h2 className="flex items-center gap-2 text-lg font-extrabold"><FileText className="h-5 w-5 text-green-700" />Gelen başvurular ({d.items.length})</h2>
      <ul className="mt-4 space-y-3">
        {d.items.map((a) => (
          <li key={a.id} className="rounded-xl bg-mist p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate font-bold">{a.name}</div>
                <div className="text-xs text-ink/50">{a.position} · {when(a.createdAt)}</div>
              </div>
              {!a.mailSent && <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">E-posta gitmedi</span>}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <a href={telHref(a.phone)} className="flex items-center gap-1.5 font-semibold hover:text-tag"><Phone className="h-3.5 w-3.5" />{a.phone}</a>
              <a href={mailHref(a.email)} className="flex items-center gap-1.5 font-semibold hover:text-tag"><Mail className="h-3.5 w-3.5" />{a.email}</a>
            </div>
            {a.message && <p className="mt-2 line-clamp-3 text-xs text-ink/60">{a.message}</p>}
            <div className="mt-3 flex gap-2">
              <a href={`/api/admin/applications/cv?id=${encodeURIComponent(a.id)}`} className="flex items-center gap-1.5 rounded-full bg-green-700 px-4 py-2 text-sm font-bold text-white hover:bg-leaf"><Download className="h-4 w-4" />CV indir</a>
              <button onClick={() => remove(a)} className="flex items-center gap-1.5 rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-tag"><Trash2 className="h-4 w-4" />Sil</button>
            </div>
          </li>
        ))}
        {d.items.length === 0 && <li className="rounded-xl bg-mist p-4 text-sm text-ink/60">Henüz başvuru yok.</li>}
      </ul>
    </section>
  );
}
