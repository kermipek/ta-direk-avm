"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";

const card = "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6";
const input = "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-leaf focus:ring-4 focus:ring-green-100";

export default function AdminCareers({ content, setContent }) {
  const c = content.careers;
  const set = (patch) => setContent((x) => ({ ...x, careers: { ...x.careers, ...patch } }));
  const [priv, setPriv] = useState(null);
  const [mail, setMail] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState({ ok: true, text: "" });

  useEffect(() => { fetch("/api/admin/private").then((r) => (r.ok ? r.json() : null)).then((d) => { setPriv(d); setMail(d?.applyTo || ""); }).catch(() => {}); }, []);

  const saveMail = async () => {
    setBusy("save"); setMsg({ ok: true, text: "" });
    const r = await fetch("/api/admin/private", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ applyTo: mail }) });
    const j = await r.json().catch(() => ({}));
    setBusy("");
    setMsg(r.ok ? { ok: true, text: "E-posta adresi kaydedildi." } : { ok: false, text: j.error || "Kaydedilemedi." });
  };
  const test = async () => {
    setBusy("test"); setMsg({ ok: true, text: "" });
    const r = await fetch("/api/admin/private", { method: "POST" });
    const j = await r.json().catch(() => ({}));
    setBusy("");
    setMsg(r.ok ? { ok: true, text: "Test e-postası gönderildi. Gelen kutunuzu (ve gereksiz klasörünü) kontrol edin." } : { ok: false, text: j.error || "Gönderilemedi." });
  };

  const positions = c.positions || [];
  return (
    <section className={card}>
      <h2 className="text-lg font-extrabold">Kariyer / iş başvurusu</h2>
      <p className="mt-1 text-sm text-ink/60">Açarsanız sitede başvuru formu görünür. CV’ler e-postanıza gelir ve panelde “Gelen başvurular”da saklanır.</p>
      <label className="mt-4 flex items-center gap-3 text-sm font-bold"><input type="checkbox" className="h-5 w-5 accent-green-700" checked={!!c.enabled} onChange={(e) => set({ enabled: e.target.checked })} />Başvuru formunu sitede göster</label>

      <div className="mt-4 space-y-3">
        <label className="block text-sm font-bold">Başlık<input className={`${input} mt-1`} value={c.title} onChange={(e) => set({ title: e.target.value })} /></label>
        <label className="block text-sm font-bold">Giriş yazısı<textarea rows={3} className={`${input} mt-1`} value={c.intro} onChange={(e) => set({ intro: e.target.value })} /></label>

        <div>
          <div className="text-sm font-bold">Açık pozisyonlar <span className="font-normal text-ink/50">(boşsa sadece “Genel başvuru”)</span></div>
          <div className="mt-2 space-y-2">
            {positions.map((p, i) => (
              <div key={i} className="flex items-center gap-2">
                <input aria-label="Pozisyon" className={input} placeholder="Örn: Kasiyer" value={p} onChange={(e) => set({ positions: positions.map((x, k) => (k === i ? e.target.value : x)) })} />
                <button onClick={() => set({ positions: positions.filter((_, k) => k !== i) })} aria-label="Sil" className="shrink-0 rounded-full bg-red-50 p-2.5 text-tag"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            {positions.length < 12 && <button onClick={() => set({ positions: [...positions, ""] })} className="flex items-center gap-1.5 rounded-full bg-mist px-4 py-2.5 text-sm font-bold ring-1 ring-ink/10"><Plus className="h-4 w-4" />Pozisyon ekle</button>}
          </div>
        </div>

        <label className="block text-sm font-bold">Başvuruları ne kadar saklayalım?
          <select className={`${input} mt-1`} value={c.retentionDays} onChange={(e) => set({ retentionDays: Number(e.target.value) })}>
            <option value={30}>30 gün</option><option value={90}>3 ay</option><option value={180}>6 ay</option><option value={365}>1 yıl</option>
          </select>
          <span className="mt-1 block text-xs font-normal text-ink/50">Süre dolunca CV ve bilgiler sunucudan otomatik silinir (KVKK).</span>
        </label>

        <label className="block text-sm font-bold">Aydınlatma metni (KVKK)
          <textarea rows={9} className={`${input} mt-1 text-sm`} value={c.notice} onChange={(e) => set({ notice: e.target.value })} />
          <span className="mt-1 block text-xs font-normal text-ink/50">Bu metin örnektir. Köşeli parantez [ ] içindeki yeri doldurun ve yayına almadan önce bir hukuk/KVKK danışmanına onaylatın. <code>{"{SAKLAMA_SURESI}"}</code> yukarıdaki süreyle otomatik değişir.</span>
        </label>
      </div>

      <div className="mt-5 rounded-xl bg-mist p-3">
        <label className="block text-sm font-bold">Başvuruların gideceği e-posta adresi
          <input type="email" className={`${input} mt-1`} placeholder="ik@alanadiniz.com" value={mail} onChange={(e) => setMail(e.target.value)} disabled={priv && !priv.canEdit} />
        </label>
        {priv && !priv.canEdit && <p className="mt-1 text-xs text-ink/50">Bu kurulumda adres sunucudaki APPLY_TO ayarından okunur.</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={saveMail} disabled={!!busy || (priv && !priv.canEdit)} className="rounded-full bg-green-700 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-leaf disabled:opacity-50">{busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Adresi kaydet"}</button>
          <button onClick={test} disabled={!!busy} className="rounded-full bg-white px-4 py-2.5 text-sm font-bold ring-1 ring-ink/15 hover:ring-leaf disabled:opacity-50">{busy === "test" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Test e-postası gönder"}</button>
        </div>
        {priv && <p className={`mt-2 text-xs font-semibold ${priv.smtp ? "text-green-700" : "text-amber-700"}`}>{priv.smtp ? "E-posta gönderim ayarı (SMTP) tamam." : "E-posta gönderim ayarı (SMTP) yok: başvurular e-postaya gitmez, sadece panelde görünür."}</p>}
        {msg.text && <p className={`mt-2 text-sm font-bold ${msg.ok ? "text-green-700" : "text-tag"}`}>{msg.text}</p>}
      </div>
    </section>
  );
}
