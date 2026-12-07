"use client";
import { useEffect, useState } from "react";
import { ShieldAlert, ShieldCheck, KeyRound } from "lucide-react";

const when = (iso) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const post = (body) => fetch("/api/admin/2fa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(async (r) => ({ ok: r.ok, j: await r.json().catch(() => ({})) }));

function TwoFactor() {
  const [s, setS] = useState(null);
  const [setup, setSetup] = useState(null);
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState(null);
  const [msg, setMsg] = useState("");
  const load = () => fetch("/api/admin/2fa").then((r) => (r.ok ? r.json() : null)).then(setS).catch(() => setS(null));
  useEffect(() => { load(); }, []);
  if (!s?.available) return null;

  const start = async () => { setMsg(""); const { ok, j } = await post({ action: "start" }); ok ? setSetup(j) : setMsg(j.error || "Başlatılamadı."); };
  const verify = async () => { setMsg(""); const { ok, j } = await post({ action: "confirm", code }); if (ok) { setCodes(j.codes); setSetup(null); setCode(""); load(); } else setMsg(j.error || "Kod yanlış."); };
  const disable = async () => {
    const c = prompt("Kapatmak için doğrulama uygulamasındaki kodu (veya bir yedek kodu) girin:");
    if (!c) return;
    const { ok, j } = await post({ action: "disable", code: c });
    if (ok) { setMsg("İki adımlı doğrulama kapatıldı."); load(); } else setMsg(j.error || "Kod yanlış.");
  };

  return (
    <div className="mt-5 rounded-xl bg-mist p-4">
      <div className="flex items-center gap-2 font-extrabold"><KeyRound className="h-4 w-4 text-green-700" />İki adımlı doğrulama</div>
      <p className="mt-1 text-sm text-ink/60">Şifreye ek olarak telefonunuzdaki uygulamadan (Google Authenticator, Microsoft Authenticator vb.) 6 haneli kod istenir. Şifre çalınsa bile giriş yapılamaz.</p>
      {s.offByEnv && <p className="mt-2 text-sm font-bold text-amber-700">Sunucuda acil durum ayarı (ADMIN_2FA_OFF) açık olduğu için şu an ikinci adım istenmiyor.</p>}

      {codes && (
        <div className="mt-3 rounded-xl bg-amber-50 p-3 ring-1 ring-amber-200">
          <div className="text-sm font-extrabold text-amber-900">Yedek kodlarınız. Şimdi bir yere yazın, bir daha gösterilmez!</div>
          <p className="text-xs text-amber-900/80">Telefonunuzu kaybederseniz her biri bir kez giriş için kullanılabilir.</p>
          <ul className="mt-2 grid grid-cols-2 gap-1 font-mono text-sm font-bold">{codes.map((c) => <li key={c}>{c}</li>)}</ul>
          <button onClick={() => setCodes(null)} className="mt-3 rounded-full bg-white px-4 py-2 text-sm font-bold ring-1 ring-amber-300">Yazdım, kapat</button>
        </div>
      )}

      {!s.enabled && !setup && !codes && <button onClick={start} className="mt-3 rounded-full bg-green-700 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-leaf">İki adımlı doğrulamayı aç</button>}

      {setup && (
        <div className="mt-3 space-y-2 text-sm">
          <ol className="list-decimal space-y-1 pl-5 text-ink/70">
            <li>Telefonda bir doğrulama uygulaması açın.</li>
            <li>“Kurulum anahtarı gir” seçip aşağıdaki anahtarı yazın (hesap adı: Taşdirek).</li>
            <li>Uygulamadaki 6 haneli kodu aşağı girin.</li>
          </ol>
          <div className="select-all break-all rounded-lg bg-white p-3 font-mono text-base font-bold tracking-wider">{setup.secret}</div>
          <a href={setup.url} className="inline-block text-xs font-bold text-green-700 underline">Bu telefondaysanız uygulamada otomatik aç</a>
          <div className="flex gap-2">
            <input inputMode="numeric" maxLength={7} value={code} onChange={(e) => setCode(e.target.value)} placeholder="6 haneli kod" className="w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 outline-none focus:border-leaf" />
            <button onClick={verify} className="shrink-0 rounded-full bg-green-700 px-5 py-2.5 font-extrabold text-white hover:bg-leaf">Doğrula</button>
          </div>
        </div>
      )}

      {s.enabled && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-extrabold text-green-700">Açık · {s.backupLeft} yedek kod kaldı</span>
          <button onClick={disable} className="rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-tag">Kapat</button>
        </div>
      )}
      {msg && <p className="mt-2 text-sm font-bold text-ink/70">{msg}</p>}
    </div>
  );
}

export default function AdminSecurity({ onRevoked }) {
  const [d, setD] = useState(null);
  useEffect(() => { fetch("/api/admin/security").then((r) => (r.ok ? r.json() : null)).then(setD).catch(() => setD(null)); }, []);
  if (!d) return null;

  const revoke = async () => {
    if (!confirm("Tüm cihazlardaki oturumlar kapatılsın mı? Yeniden şifreyle girmeniz gerekir.")) return;
    const r = await fetch("/api/admin/security", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "revoke" }) });
    if (r.ok) onRevoked?.();
  };

  return (
    <div className="space-y-3">
      {(d.weakPassword || d.weakSecret) && (
        <div className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <div className="space-y-1">
            {d.weakPassword && <p><b>Yönetici şifreniz zayıf.</b> Hosting ayarlarındaki <code>ADMIN_PASSWORD</code> değerini en az 12 karakterlik, uzun bir cümle yapın.</p>}
            {d.weakSecret && <p><b>Oturum anahtarı kısa.</b> <code>SESSION_SECRET</code> değerini en az 16 karakterlik rastgele bir yazı yapın.</p>}
          </div>
        </div>
      )}
      <details className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6">
        <summary className="flex cursor-pointer items-center gap-2 text-lg font-extrabold"><ShieldCheck className="h-5 w-5 text-green-700" />Güvenlik ve giriş kayıtları</summary>
        <p className="mt-2 text-sm text-ink/60">Art arda 5 hatalı şifrede o adresten giriş 15 dakika kapanır. Oturumlar 7 gün sonra kendiliğinden biter.</p>
        {d.logins.length > 0 ? (
          <ul className="mt-3 divide-y divide-ink/5 text-sm">
            {d.logins.map((l, i) => (
              <li key={i} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0"><div className="truncate font-semibold">{l.device}</div><div className="text-xs text-ink/50">{when(l.at)} · {l.ip}</div></div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${l.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-tag"}`}>{l.ok ? "Başarılı" : "Hatalı"}</span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 text-sm text-ink/50">Henüz kayıt yok.</p>}
        <p className="mt-2 text-xs text-ink/40">Tanımadığınız bir giriş görürseniz hemen şifreyi değiştirin ve aşağıdaki düğmeyle oturumları kapatın.</p>
        {d.canRevoke && <button onClick={revoke} className="mt-3 rounded-full bg-red-50 px-5 py-2.5 text-sm font-bold text-tag hover:bg-red-100">Tüm cihazlarda oturumu kapat</button>}
        <TwoFactor />
      </details>
    </div>
  );
}
