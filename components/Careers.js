"use client";
import { useEffect, useRef, useState } from "react";
import { Send, CheckCircle2, Loader2, FileUp } from "lucide-react";
import { useContent } from "./ContentContext";

const RET = { 30: "30 gün", 90: "3 ay", 180: "6 ay", 365: "1 yıl" };
const field = "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-leaf focus:ring-4 focus:ring-green-100";

export default function Careers() {
  const { careers } = useContent();
  const start = useRef(0);
  const [state, setState] = useState("idle"); // idle | sending | ok
  const [err, setErr] = useState("");
  const [fileName, setFileName] = useState("");
  useEffect(() => { start.current = Date.now(); }, []);
  if (!careers?.enabled) return null;

  const notice = (careers.notice || "").split("{SAKLAMA_SURESI}").join(RET[careers.retentionDays] || "6 ay");

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const f = fd.get("cv");
    if (!f || !f.size) return setErr("Lütfen CV dosyanızı ekleyin.");
    if (f.size > 5 * 1024 * 1024) return setErr("CV dosyası en fazla 5 MB olabilir.");
    if (!/\.(pdf|docx?)$/i.test(f.name)) return setErr("CV PDF veya Word dosyası olmalı.");
    fd.set("ts", String(Date.now() - start.current));
    setState("sending");
    try {
      const r = await fetch("/api/apply", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) { setErr(j.error || "Başvuru gönderilemedi. Lütfen tekrar deneyin."); setState("idle"); return; }
      form.reset();
      setFileName("");
      setState("ok");
    } catch {
      setErr("Bağlantı hatası. Lütfen tekrar deneyin.");
      setState("idle");
    }
  };

  return (
    <section id="kariyer" className="mx-auto max-w-7xl px-5 pt-24">
      <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-start">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{careers.title}</h2>
          {careers.intro && <p className="mt-4 max-w-md whitespace-pre-line leading-relaxed text-ink/70">{careers.intro}</p>}
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-xl shadow-ink/10 ring-1 ring-ink/5 sm:p-8">
          {state === "ok" ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
              <h3 className="text-xl font-extrabold">Başvurunuz alındı</h3>
              <p className="max-w-xs text-sm text-ink/60">Teşekkür ederiz. Uygun bir pozisyon olduğunda sizinle iletişime geçeceğiz.</p>
              <button onClick={() => setState("idle")} className="mt-2 rounded-full bg-mist px-5 py-2.5 text-sm font-bold ring-1 ring-ink/10">Yeni başvuru</button>
            </div>
          ) : (
            <form method="post" action="/api/apply" encType="multipart/form-data" onSubmit={onSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-bold">Ad soyad<input name="name" required autoComplete="name" maxLength={80} className={`${field} mt-1`} /></label>
                <label className="block text-sm font-bold">Telefon<input name="phone" type="tel" required autoComplete="tel" maxLength={25} className={`${field} mt-1`} /></label>
              </div>
              <label className="block text-sm font-bold">E-posta<input name="email" type="email" required autoComplete="email" maxLength={120} className={`${field} mt-1`} /></label>
              {(careers.positions || []).length > 0 && (
                <label className="block text-sm font-bold">Başvurulan pozisyon
                  <select name="position" className={`${field} mt-1`} defaultValue="">
                    <option value="">Genel başvuru</option>
                    {careers.positions.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </label>
              )}
              <label className="block text-sm font-bold">Notunuz <span className="font-normal text-ink/50">(isteğe bağlı)</span><textarea name="message" rows={3} maxLength={1000} className={`${field} mt-1`} /></label>

              <div>
                <div className="text-sm font-bold">CV’niz <span className="font-normal text-ink/50">(PDF veya Word, en fazla 5 MB)</span></div>
                <label className="mt-1 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-ink/25 bg-mist px-4 py-3 text-sm font-semibold hover:border-leaf">
                  <FileUp className="h-5 w-5 shrink-0 text-green-700" />
                  <span className="truncate">{fileName || "Dosya seç"}</span>
                  <input name="cv" type="file" accept=".pdf,.doc,.docx,application/pdf" hidden onChange={(e) => setFileName(e.target.files?.[0]?.name || "")} />
                </label>
              </div>

              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

              <div className="space-y-2 text-sm">
                <label className="flex items-start gap-3"><input name="consent" type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-green-700" />
                  <span>Aydınlatma metnini okudum; kişisel verilerimin başvurum kapsamında işlenmesine onay veriyorum.</span>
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
                {state === "sending" ? <><Loader2 className="h-5 w-5 animate-spin" />Gönderiliyor…</> : <><Send className="h-5 w-5" />Başvuruyu gönder</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
