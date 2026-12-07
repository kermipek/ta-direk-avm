"use client";
import { useEffect, useRef, useState } from "react";
import { Send, CheckCircle2, Loader2 } from "lucide-react";
import { useContent } from "./ContentContext";

const RET = { 30: "30 gün", 90: "3 ay", 180: "6 ay", 365: "1 yıl" };
const TYPES = [["oneri", "Öneri"], ["sikayet", "Şikayet"], ["tesekkur", "Teşekkür"]];
const field = "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-leaf focus:ring-4 focus:ring-green-100";

export default function Feedback() {
  const { feedback, locations } = useContent();
  const start = useRef(0);
  const [type, setType] = useState("oneri");
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");
  useEffect(() => { start.current = Date.now(); }, []);
  if (!feedback?.enabled) return null;

  const notice = (feedback.notice || "").split("{SAKLAMA_SURESI}").join(RET[feedback.retentionDays] || "6 ay");

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    setState("sending");
    try {
      const r = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, name: fd.get("name"), contact: fd.get("contact"), location: fd.get("location"), message: fd.get("message"), consent: fd.get("consent") === "on", website: fd.get("website"), ts: Date.now() - start.current }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) { setErr(j.error || "Gönderilemedi. Lütfen tekrar deneyin."); setState("idle"); return; }
      form.reset();
      setState("ok");
    } catch {
      setErr("Bağlantı hatası. Lütfen tekrar deneyin.");
      setState("idle");
    }
  };

  return (
    <section id="gorus" className="mx-auto max-w-7xl px-5 pt-24">
      <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-start">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{feedback.title}</h2>
          {feedback.intro && <p className="mt-4 max-w-md whitespace-pre-line leading-relaxed text-ink/70">{feedback.intro}</p>}
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-xl shadow-ink/10 ring-1 ring-ink/5 sm:p-8">
          {state === "ok" ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
              <h3 className="text-xl font-extrabold">Mesajınız bize ulaştı</h3>
              <p className="max-w-xs text-sm text-ink/60">Teşekkür ederiz. Geri bildiriminiz bizim için değerli.</p>
              <button onClick={() => setState("idle")} className="mt-2 rounded-full bg-mist px-5 py-2.5 text-sm font-bold ring-1 ring-ink/10">Yeni mesaj</button>
            </div>
          ) : (
            <form method="post" action="/api/feedback" onSubmit={onSubmit} className="space-y-4">
              <input type="hidden" name="type" value={type} />
              <div role="radiogroup" aria-label="Mesaj türü" className="flex gap-2">
                {TYPES.map(([id, label]) => (
                  <button type="button" key={id} role="radio" aria-checked={type === id} onClick={() => setType(id)}
                    className={`flex-1 rounded-full px-4 py-2.5 text-sm font-bold transition ${type === id ? "bg-green-700 text-white shadow-md" : "bg-mist text-ink/70 hover:bg-green-50"}`}>{label}</button>
                ))}
              </div>
              {locations.length > 1 && (
                <label className="block text-sm font-bold">Hangi şube?
                  <select name="location" defaultValue="" className={`${field} mt-1`}>
                    <option value="">Belirtmek istemiyorum</option>
                    {locations.map((l) => <option key={l.id} value={l.name}>{l.name || l.address}</option>)}
                  </select>
                </label>
              )}
              <label className="block text-sm font-bold">Mesajınız<textarea name="message" required minLength={10} maxLength={1500} rows={5} className={`${field} mt-1`} /></label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-bold">Adınız <span className="font-normal text-ink/50">(isteğe bağlı)</span><input name="name" maxLength={80} autoComplete="name" className={`${field} mt-1`} /></label>
                <label className="block text-sm font-bold">Telefon / e-posta <span className="font-normal text-ink/50">(size dönmemizi isterseniz)</span><input name="contact" maxLength={120} autoComplete="email" className={`${field} mt-1`} /></label>
              </div>
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
              <div className="space-y-2 text-sm">
                <label className="flex items-start gap-3"><input name="consent" type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-green-700" />
                  <span>Aydınlatma metnini okudum; paylaştığım bilgilerin mesajımın değerlendirilmesi için işlenmesine onay veriyorum.</span>
                </label>
                {notice && (
                  <details className="rounded-xl bg-mist p-3 text-ink/70">
                    <summary className="cursor-pointer font-bold text-ink">Aydınlatma metnini oku</summary>
                    <p className="mt-2 whitespace-pre-line text-xs leading-relaxed">{notice}</p>
                  </details>
                )}
              </div>
              {err && <p role="alert" className="text-sm font-bold text-tag">{err}</p>}
              <button disabled={state === "sending"} className="flex w-full items-center justify-center gap-2 rounded-full bg-tag px-6 py-3.5 font-extrabold text-white shadow-md transition hover:bg-red-700 disabled:opacity-60">
                {state === "sending" ? <><Loader2 className="h-5 w-5 animate-spin" />Gönderiliyor…</> : <><Send className="h-5 w-5" />Gönder</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
