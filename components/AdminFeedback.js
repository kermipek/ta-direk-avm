"use client";
import { useEffect, useState } from "react";
import { Loader2, Trash2, Phone, Mail, MessageSquareText } from "lucide-react";
import { telHref, mailHref } from "@/data/format";

const card = "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6";
const input = "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-leaf focus:ring-4 focus:ring-green-100";
const TYPE = { oneri: ["Öneri", "bg-green-50 text-green-700"], sikayet: ["Şikayet", "bg-red-50 text-tag"], tesekkur: ["Teşekkür", "bg-sky-50 text-sky-700"] };
const when = (iso) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export default function AdminFeedback({ content, setContent }) {
  const f = content.feedback;
  const set = (patch) => setContent((x) => ({ ...x, feedback: { ...x.feedback, ...patch } }));
  const [priv, setPriv] = useState(null);
  const [mail, setMail] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState({ ok: true, text: "" });
  const [list, setList] = useState(null);

  const loadList = () => fetch("/api/admin/feedback").then((r) => (r.ok ? r.json() : null)).then(setList).catch(() => setList(null));
  useEffect(() => {
    fetch("/api/admin/private").then((r) => (r.ok ? r.json() : null)).then((d) => { setPriv(d); setMail(d?.feedbackTo || ""); }).catch(() => {});
    loadList();
  }, []);

  const saveMail = async () => {
    setBusy("save"); setMsg({ ok: true, text: "" });
    const r = await fetch("/api/admin/private", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ feedbackTo: mail }) });
    const j = await r.json().catch(() => ({}));
    setBusy("");
    setMsg(r.ok ? { ok: true, text: "E-posta adresi kaydedildi." } : { ok: false, text: j.error || "Kaydedilemedi." });
  };
  const test = async () => {
    setBusy("test"); setMsg({ ok: true, text: "" });
    const r = await fetch("/api/admin/private", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ which: "feedback" }) });
    const j = await r.json().catch(() => ({}));
    setBusy("");
    setMsg(r.ok ? { ok: true, text: "Test e-postası gönderildi. Gelen kutunuzu (ve gereksiz klasörünü) kontrol edin." } : { ok: false, text: j.error || "Gönderilemedi." });
  };
  const remove = async (m) => {
    if (!confirm("Bu mesaj silinsin mi?")) return;
    await fetch(`/api/admin/feedback?id=${encodeURIComponent(m.id)}`, { method: "DELETE" });
    loadList();
  };

  return (
    <section className={card}>
      <h2 className="flex items-center gap-2 text-lg font-extrabold"><MessageSquareText className="h-5 w-5 text-green-700" />Görüş / öneri / şikayet formu</h2>
      <p className="mt-1 text-sm text-ink/60">Açarsanız sitede form görünür. Mesajlar e-postanıza gelir ve burada saklanır.</p>
      <label className="mt-4 flex items-center gap-3 text-sm font-bold"><input type="checkbox" className="h-5 w-5 accent-green-700" checked={!!f.enabled} onChange={(e) => set({ enabled: e.target.checked })} />Formu sitede göster</label>
      <div className="mt-4 space-y-3">
        <label className="block text-sm font-bold">Başlık<input className={`${input} mt-1`} value={f.title} onChange={(e) => set({ title: e.target.value })} /></label>
        <label className="block text-sm font-bold">Giriş yazısı<textarea rows={3} className={`${input} mt-1`} value={f.intro} onChange={(e) => set({ intro: e.target.value })} /></label>
        <label className="block text-sm font-bold">Mesajlar ne kadar saklansın?
          <select className={`${input} mt-1`} value={f.retentionDays} onChange={(e) => set({ retentionDays: Number(e.target.value) })}>
            <option value={30}>30 gün</option><option value={90}>3 ay</option><option value={180}>6 ay</option><option value={365}>1 yıl</option>
          </select>
        </label>
        <label className="block text-sm font-bold">Aydınlatma metni (KVKK)
          <textarea rows={7} className={`${input} mt-1 text-sm`} value={f.notice} onChange={(e) => set({ notice: e.target.value })} />
          <span className="mt-1 block text-xs font-normal text-ink/50">Örnek metindir. Köşeli parantez [ ] içindeki yeri doldurun ve yayından önce bir hukuk/KVKK danışmanına onaylatın.</span>
        </label>
      </div>

      <div className="mt-5 rounded-xl bg-mist p-3">
        <label className="block text-sm font-bold">Mesajların gideceği e-posta adresi
          <input type="email" className={`${input} mt-1`} placeholder="mudur@alanadiniz.com" value={mail} onChange={(e) => setMail(e.target.value)} disabled={priv && !priv.canEdit} />
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={saveMail} disabled={!!busy || (priv && !priv.canEdit)} className="rounded-full bg-green-700 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-leaf disabled:opacity-50">{busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Adresi kaydet"}</button>
          <button onClick={test} disabled={!!busy} className="rounded-full bg-white px-4 py-2.5 text-sm font-bold ring-1 ring-ink/15 hover:ring-leaf disabled:opacity-50">{busy === "test" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Test e-postası gönder"}</button>
        </div>
        {priv && <p className={`mt-2 text-xs font-semibold ${priv.smtp ? "text-green-700" : "text-amber-700"}`}>{priv.smtp ? "E-posta gönderim ayarı (SMTP) tamam." : "SMTP ayarı yok: mesajlar e-postaya gitmez, sadece burada görünür."}</p>}
        {msg.text && <p className={`mt-2 text-sm font-bold ${msg.ok ? "text-green-700" : "text-tag"}`}>{msg.text}</p>}
      </div>

      {list?.available && (
        <div className="mt-5">
          <div className="text-sm font-extrabold">Gelen mesajlar ({list.items.length})</div>
          <ul className="mt-2 space-y-3">
            {list.items.map((m) => {
              const [label, tone] = TYPE[m.type] || TYPE.oneri;
              return (
                <li key={m.id} className="rounded-xl bg-mist p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${tone}`}>{label}</span><span className="text-xs text-ink/50">{when(m.createdAt)}{m.location ? ` · ${m.location}` : ""}</span></div>
                    {!m.mailSent && <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">E-posta gitmedi</span>}
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm">{m.message}</p>
                  {(m.name || m.contact) && (
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                      {m.name && <span>{m.name}</span>}
                      {m.contact && (m.contact.includes("@")
                        ? <a href={mailHref(m.contact)} className="flex items-center gap-1.5 hover:text-tag"><Mail className="h-3.5 w-3.5" />{m.contact}</a>
                        : <a href={telHref(m.contact)} className="flex items-center gap-1.5 hover:text-tag"><Phone className="h-3.5 w-3.5" />{m.contact}</a>)}
                    </div>
                  )}
                  <button onClick={() => remove(m)} className="mt-3 flex items-center gap-1.5 rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-tag"><Trash2 className="h-4 w-4" />Sil</button>
                </li>
              );
            })}
            {list.items.length === 0 && <li className="rounded-xl bg-mist p-4 text-sm text-ink/60">Henüz mesaj yok.</li>}
          </ul>
        </div>
      )}
    </section>
  );
}
