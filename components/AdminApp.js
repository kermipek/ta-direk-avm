"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowDown, Trash2, ImagePlus, LogOut, ExternalLink, Loader2, AlertTriangle, CheckCircle2, Plus, Pencil, Check } from "lucide-react";
import ProductArt from "./ProductArt";
import AdminStats from "./AdminStats";
import AdminBackups from "./AdminBackups";
import AdminApplications from "./AdminApplications";
import AdminCareers from "./AdminCareers";
import AdminImport from "./AdminImport";
import AdminMisses from "./AdminMisses";
import AdminSecurity from "./AdminSecurity";
import AdminFeedback from "./AdminFeedback";
import AdminPrivacy from "./AdminPrivacy";
import AdminMaintenance from "./AdminMaintenance";
import { pdfToPages } from "@/lib/pdfPages";
import { CATEGORIES, ART_OPTIONS, DEFAULT_ART } from "@/data/store";

// Telefon fotoğrafını küçült: uzun kenar en fazla 1800px, JPEG
const tagOf = (p) => p.tag ?? (p.deal === false ? "" : "deal");
const catName = (id) => CATEGORIES.find((c) => c.id === id)?.title || id;

async function compress(file, max = 1800) {
  const bmp = await createImageBitmap(file);
  const sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * sc);
  c.height = Math.round(bmp.height * sc);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
}

// 0532 123 45 67 / 532 123 45 67 / +90 532... → 905321234567
function normalizeWa(v) {
  let d = String(v).replace(/\D/g, "");
  if (d.startsWith("0")) d = "90" + d.slice(1);
  else if (d.length === 10) d = "90" + d;
  return d;
}

const input = "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-leaf focus:ring-4 focus:ring-green-100";
const card = "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6";

export default function AdminApp() {
  const [state, setState] = useState("loading");
  const [content, setContent] = useState(null);
  const [configured, setConfigured] = useState(true);
  const [local, setLocal] = useState(false);
  const [pw, setPw] = useState("");
  const [code, setCode] = useState("");
  const [need2fa, setNeed2fa] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState("");
  const fileRef = useRef(null);
  const [editing, setEditing] = useState(null);
  const [pq, setPq] = useState("");
  const [pcat, setPcat] = useState("all");

  const load = async () => {
    const r = await fetch("/api/admin/content");
    if (r.status === 401) return setState("login");
    const d = await r.json();
    setContent(d.content);
    setConfigured(d.configured);
    setLocal(!!d.local);
    setState("ready");
  };
  useEffect(() => { load(); }, []);

  const login = async (e) => {
    e.preventDefault();
    setErr("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw, code }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setCode(""); return setErr(j.error || "Giriş yapılamadı. Tekrar deneyin."); }
    if (j.need2fa) { setNeed2fa(true); return; }
    setPw(""); setCode(""); setNeed2fa(false);
    load();
  };
  const logout = async () => { await fetch("/api/admin/logout", { method: "POST" }); setState("login"); };

  const setStore = (k, v) => setContent((c) => ({ ...c, store: { ...c.store, [k]: v } }));
  const setDay = (k, patch) => setContent((c) => ({ ...c, store: { ...c.store, hours: { ...c.store.hours, [k]: { ...c.store.hours[k], ...patch } } } }));
  const setAbout = (k, v) => setContent((c) => ({ ...c, about: { ...c.about, [k]: v } }));
  const setStats = (fn) => setContent((c) => ({ ...c, stats: fn(c.stats || []) }));
  const patchLoc = (i, patch) => setContent((c) => ({ ...c, locations: c.locations.map((x, k) => (k === i ? { ...x, ...patch } : x)) }));
  const addLoc = () => setContent((c) => ({ ...c, locations: [...c.locations, { id: `l${Date.now()}`, name: "", address: "", phone: "", mapsQuery: "Taşdirek AVM Nevşehir" }] }));
  const removeLoc = (i) => { if (confirm("Bu şube silinsin mi?")) setContent((c) => ({ ...c, locations: c.locations.filter((_, k) => k !== i) })); };
  const setAnn = (patch) => setContent((c) => ({ ...c, announcement: { ...c.announcement, ...patch } }));
  const setSpecials = (fn) => setContent((c) => ({ ...c, specialDays: fn(c.specialDays || []) }));
  const patchSpecial = (i, patch) => setSpecials((l) => l.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const setSlide = (id, patch) => setContent((c) => ({ ...c, slides: (c.slides || []).map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const setBro = (k, v) => setContent((c) => ({ ...c, brochure: { ...c.brochure, [k]: v } }));
  const images = content?.brochure.images || [];
  const products = content?.products || [];
  const locs = content?.locations || [];

  const uploadBlob = async (blob) => {
    const fd = new FormData();
    fd.append("file", blob, "sayfa.jpg");
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
    if (!r.ok) throw new Error();
    return (await r.json()).url;
  };
  const addFiles = async (fileList) => {
    setErr(""); setOk("");
    const files = Array.from(fileList).sort((a, b) => a.name.localeCompare(b.name, "tr", { numeric: true }));
    const urls = [];
    for (const f of files) {
      try {
        if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) {
          setBusy("PDF açılıyor…");
          const over = await pdfToPages(f, async (blob, n, total) => { setBusy(`PDF sayfası yükleniyor ${n}/${total}…`); urls.push(await uploadBlob(blob)); });
          if (over) setErr(`PDF ${over} sayfa; ilk 40 sayfası eklendi.`);
        } else {
          setBusy("Sayfa yükleniyor…");
          urls.push(await uploadBlob(await compress(f)));
        }
      } catch { setErr(`“${f.name}” yüklenemedi. PDF veya fotoğraf olduğundan emin olup tekrar deneyin.`); }
    }
    setBusy("");
    if (fileRef.current) fileRef.current.value = "";
    setContent((c) => ({ ...c, brochure: { ...c.brochure, images: [...c.brochure.images, ...urls] } }));
  };
  const move = (i, d) => { const a = [...images]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setBro("images", a); };
  const remove = (i) => { if (confirm(`${i + 1}. sayfayı silmek istiyor musunuz?`)) setBro("images", images.filter((_, k) => k !== i)); };

  const setProducts = (fn) => setContent((c) => ({ ...c, products: fn(c.products || []) }));
  const patchProduct = (id, patch) => setProducts((l) => l.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const addProduct = (name = "") => {
    const id = `p${Date.now()}`;
    setProducts((l) => [{ id, cat: "manav", name, unit: "", image: "", art: "", tag: "" }, ...l]);
    setPq(""); setPcat("all");
    setEditing(id);
  };
  const matchP = (p) => (pcat === "all" || p.cat === pcat) && (!pq.trim() || p.name.toLocaleLowerCase("tr").includes(pq.trim().toLocaleLowerCase("tr")));
  const visible = products.filter(matchP);
  const moveProduct = (id, dir) => setProducts((l) => {
    const vis = l.filter(matchP);
    const nb = vis[vis.findIndex((x) => x.id === id) + dir];
    if (!nb) return l;
    const a = l.findIndex((x) => x.id === id), b = l.findIndex((x) => x.id === nb.id);
    const out = [...l];
    [out[a], out[b]] = [out[b], out[a]];
    return out;
  });
  const moveTop = (id) => setProducts((l) => { const p = l.find((x) => x.id === id); return p ? [p, ...l.filter((x) => x.id !== id)] : l; });
  const removeProduct = (p) => {
    if (!confirm(`“${p.name || "Bu ürün"}” silinsin mi?`)) return;
    setProducts((l) => l.filter((x) => x.id !== p.id));
    if (editing === p.id) setEditing(null);
  };
  const uploadProductPhoto = async (id, file) => {
    setErr(""); setOk(""); setBusy("Fotoğraf yükleniyor…");
    try {
      const fd = new FormData();
      fd.append("file", await compress(file, 900), "urun.jpg");
      fd.append("kind", "urun");
      const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
      if (!r.ok) throw new Error();
      patchProduct(id, { image: (await r.json()).url });
    } catch { setErr("Fotoğraf yüklenemedi. Tekrar deneyin."); }
    setBusy("");
  };

  const save = async () => {
    if ((content.specialDays || []).some((x) => !x.from)) { setOk(""); return setErr("Özel günlerde başlangıç tarihi boş olan var. Tarihi seçin veya günü silin."); }
    if (content.careers?.enabled && /\[[^\]]+\]/.test(content.careers.notice || "")) { setOk(""); return setErr("Aydınlatma metninde köşeli parantezle yazılmış yer var. Onu doldurmadan başvuru formunu açamazsınız."); }
    if (content.feedback?.enabled && /\[[^\]]+\]/.test(content.feedback.notice || "")) { setOk(""); return setErr("Görüş formunun aydınlatma metninde köşeli parantezle yazılmış yer var. Onu doldurmadan formu açamazsınız."); }
    if (content.privacy?.enabled && /\[[^\]]+\]/.test(content.privacy.text || "")) { setOk(""); return setErr("Gizlilik metninde köşeli parantezle yazılmış yer var ([ADRES], [İLETİŞİM E-POSTASI]). Doldurmadan sayfayı açamazsınız."); }
    if (products.some((p) => !p.name.trim())) { setOk(""); return setErr("Adı boş olan ürün var. Adını yazın veya ürünü silin."); }
    setErr(""); setOk(""); setBusy("Kaydediliyor…");
    const body = { ...content, store: { ...content.store, whatsapp: normalizeWa(content.store.whatsapp) } };
    const r = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setBusy("");
    if (!r.ok) return setErr("Kaydedilemedi. İnternetinizi kontrol edip tekrar deneyin.");
    setContent(body);
    setOk("Kaydedildi. Değişiklikler sitede yaklaşık 1 dakika içinde görünür.");
  };

  if (state === "loading") return <div className="grid min-h-screen place-items-center"><Loader2 className="h-8 w-8 animate-spin text-green-700" /></div>;

  if (state === "login") {
    return (
      <main className="grid min-h-screen place-items-center bg-mist px-5">
        <form method="post" action="/api/admin/login" onSubmit={login} className={`${card} w-full max-w-sm space-y-4`}>
          <h1 className="text-2xl font-extrabold"><span className="text-tag">Taş</span><span className="text-green-700">direk</span> Yönetim</h1>
          <p className="text-sm text-ink/60">Devam etmek için yönetici şifrenizi girin.</p>
          <input type="password" name="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Şifre" className={input} autoFocus />
          {need2fa && (
            <>
              <p className="text-sm text-ink/60">Telefonunuzdaki doğrulama uygulamasındaki 6 haneli kodu girin (ya da bir yedek kodunuzu).</p>
              <input value={code} onChange={(e) => setCode(e.target.value)} name="code" placeholder="Doğrulama kodu" autoComplete="one-time-code" className={input} autoFocus />
            </>
          )}
          {err && <p className="text-sm font-semibold text-tag">{err}</p>}
          <button className="w-full rounded-full bg-green-700 py-3.5 font-extrabold text-white hover:bg-leaf">Giriş yap</button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-mist pb-32">
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold"><span className="text-tag">Taş</span><span className="text-green-700">direk</span> Yönetim</h1>
          <div className="flex gap-2">
            <a href="/" target="_blank" className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-bold ring-1 ring-ink/10"><ExternalLink className="h-4 w-4" />Siteyi gör</a>
            <button onClick={logout} aria-label="Çıkış" className="rounded-full bg-white p-2.5 ring-1 ring-ink/10"><LogOut className="h-4 w-4" /></button>
          </div>
        </header>

        {local && (
          <div className="flex gap-3 rounded-2xl bg-sky-50 p-4 text-sm text-sky-900 ring-1 ring-sky-200">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <p><b>Yerel test modu.</b> Kaydettikleriniz ve yüklediğiniz fotoğraflar sadece bu bilgisayarda durur. Site internete alındığında yeniden girilmesi gerekir.</p>
          </div>
        )}
        {!configured && (
          <div className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <p>Fotoğraf depolama henüz kurulmamış (BLOB_READ_WRITE_TOKEN eksik). Kaydetme ve yükleme çalışmaz. Kurulumu yapan kişiye bildirin.</p>
          </div>
        )}

        <AdminMaintenance content={content} setContent={setContent} />
        <AdminSecurity onRevoked={() => setState("login")} />
        <AdminStats />
        <AdminApplications />
        <AdminMisses onAdd={(term) => addProduct(term.charAt(0).toLocaleUpperCase("tr") + term.slice(1))} />

        <section className={card}>
          <h2 className="text-lg font-extrabold">Haftalık aktüel broşür</h2>
          <p className="mt-1 text-sm text-ink/60">Broşürün PDF’ini ya da sayfa fotoğraflarını ekleyin; PDF’in sayfaları kendiliğinden ayrılır. Her hafta eski sayfaları temizleyip yenisini yükleyin.</p>
          <div className="mt-4 space-y-3">
            <label className="block text-sm font-bold">Başlık<input className={`${input} mt-1`} value={content.brochure.title} onChange={(e) => setBro("title", e.target.value)} /></label>
            <label className="block text-sm font-bold">Geçerlilik <span className="font-normal text-ink/50">(isteğe bağlı)</span>
              <input className={`${input} mt-1`} placeholder="Örn: 9 Kasım’a kadar geçerli" value={content.brochure.validUntil} onChange={(e) => setBro("validUntil", e.target.value)} />
            </label>
          </div>

          <ul className="mt-5 space-y-3">
            {images.map((url, i) => (
              <li key={url} className="flex items-center gap-3 rounded-xl bg-mist p-2.5">
                <img src={url} alt="" className="h-20 w-16 shrink-0 rounded-lg bg-white object-cover" />
                <span className="flex-1 text-sm font-bold">{i + 1}. sayfa</span>
                <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Yukarı taşı" className="rounded-full bg-white p-2.5 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                <button onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label="Aşağı taşı" className="rounded-full bg-white p-2.5 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                <button onClick={() => remove(i)} aria-label="Sil" className="rounded-full bg-red-50 p-2.5 text-tag"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
            {images.length === 0 && <li className="rounded-xl bg-mist p-4 text-sm text-ink/60">Henüz sayfa yok. Sitede örnek broşür görünüyor; sayfa ekleyince onun yerine sizinkiler görünür.</li>}
          </ul>

          <input ref={fileRef} type="file" accept="image/*,application/pdf,.pdf" multiple hidden onChange={(e) => e.target.files?.length && addFiles(e.target.files)} />
          <button onClick={() => fileRef.current?.click()} disabled={!!busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-green-700 py-3.5 font-extrabold text-white hover:bg-leaf disabled:opacity-60">
            <ImagePlus className="h-5 w-5" />Broşür PDF’i veya fotoğrafı ekle
          </button>
          {images.length > 0 && <button onClick={() => confirm("Broşürdeki tüm sayfalar silinsin mi?") && setBro("images", [])} className="mt-2 w-full rounded-full py-3 text-sm font-bold text-tag hover:bg-red-50">Tüm sayfaları temizle</button>}
        </section>

        <section className={card}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">Öne çıkan ürünler</h2>
              <p className="mt-1 text-sm text-ink/60">Sitede “Haftanın öne çıkan ürünleri” bölümünde görünür. Fiyat yazmanız gerekmez; müşteri fiyatı WhatsApp’tan sorar.</p>
            </div>
            <button onClick={() => addProduct()} className="flex shrink-0 items-center gap-1.5 rounded-full bg-green-700 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-leaf"><Plus className="h-4 w-4" />Ürün ekle</button>
          </div>
          <AdminImport products={products} onAdd={(list) => setProducts((l) => [...list, ...l])} />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <input aria-label="Ürün ara" className={`${input} min-w-0 flex-1 basis-full !py-2.5 text-sm sm:basis-0`} placeholder="Ürünlerde ara" value={pq} onChange={(e) => setPq(e.target.value)} />
            <select aria-label="Reyon filtresi" className={`${input} !w-auto !py-2.5 text-sm`} value={pcat} onChange={(e) => setPcat(e.target.value)}>
              <option value="all">Tüm reyonlar</option>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <span className="text-xs font-semibold text-ink/50">{visible.length === products.length ? `${products.length} ürün` : `${visible.length} / ${products.length} ürün`}</span>
          </div>
          <ul className="mt-3 space-y-3">
            {visible.map((p) => {
              const open = editing === p.id;
              return (
                <li key={p.id} className="rounded-xl bg-mist p-2.5">
                  <div className="flex items-center gap-3">
                    <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-white">
                      {p.image ? <img src={p.image} alt="" className="h-full w-full object-cover" /> : <ProductArt name={p.art || DEFAULT_ART[p.cat]} className="h-10 w-10" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold">{p.name || "Yeni ürün"}</div>
                      <div className="truncate text-xs text-ink/50">{catName(p.cat)}{p.unit ? ` · ${p.unit}` : ""}</div>
                    </div>
                    <button onClick={() => setEditing(open ? null : p.id)} aria-label={open ? "Tamam" : "Düzenle"} className="rounded-full bg-white p-2.5">{open ? <Check className="h-4 w-4 text-green-700" /> : <Pencil className="h-4 w-4" />}</button>
                    <button onClick={() => removeProduct(p)} aria-label="Sil" className="rounded-full bg-red-50 p-2.5 text-tag"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  {open && (
                    <div className="mt-3 space-y-3 border-t border-ink/10 pt-3">
                      <label className="block text-sm font-bold">Ürün adı<input className={`${input} mt-1`} placeholder="Örn: Kırmızı Elma" value={p.name} onChange={(e) => patchProduct(p.id, { name: e.target.value })} /></label>
                      <label className="block text-sm font-bold">Gramaj / paket<input className={`${input} mt-1`} placeholder="Örn: 1 kg, 500 g, 5 L" value={p.unit} onChange={(e) => patchProduct(p.id, { unit: e.target.value })} /></label>
                      <label className="block text-sm font-bold">Reyon
                        <select className={`${input} mt-1`} value={p.cat} onChange={(e) => patchProduct(p.id, { cat: e.target.value })}>
                          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                        </select>
                      </label>
                      <div>
                        <div className="text-sm font-bold">Ürün fotoğrafı</div>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <label className="flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold ring-1 ring-ink/15 hover:ring-leaf">
                            <ImagePlus className="h-4 w-4" />{p.image ? "Fotoğrafı değiştir" : "Fotoğraf yükle"}
                            <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) uploadProductPhoto(p.id, f); }} />
                          </label>
                          {p.image && <button onClick={() => patchProduct(p.id, { image: "" })} className="rounded-full px-3 py-2.5 text-sm font-bold text-tag">Fotoğrafı kaldır</button>}
                        </div>
                        <p className="mt-1 text-xs text-ink/50">En iyisi kare, düz zeminde çekilmiş fotoğraf. Fotoğraf yoksa sitede çizim görünür.</p>
                      </div>
                      {!p.image && (
                        <label className="block text-sm font-bold">Fotoğraf yoksa gösterilecek çizim
                          <select className={`${input} mt-1`} value={p.art || ""} onChange={(e) => patchProduct(p.id, { art: e.target.value })}>
                            <option value="">Reyona göre otomatik</option>
                            {ART_OPTIONS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                          </select>
                        </label>
                      )}
                      <label className="block text-sm font-bold">Etiket
                        <select className={`${input} mt-1`} value={tagOf(p)} onChange={(e) => patchProduct(p.id, { tag: e.target.value })}>
                          <option value="">Etiket yok</option>
                          <option value="deal">Haftanın fırsatı</option>
                          <option value="new">Yeni</option>
                          <option value="out">Stokta yok</option>
                        </select>
                      </label>
                      <div>
                        <div className="text-sm font-bold">Sıralama</div>
                        <div className="mt-1 flex flex-wrap gap-2">
                          <button onClick={() => moveProduct(p.id, -1)} className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-bold ring-1 ring-ink/15"><ArrowUp className="h-4 w-4" />Yukarı</button>
                          <button onClick={() => moveProduct(p.id, 1)} className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-bold ring-1 ring-ink/15"><ArrowDown className="h-4 w-4" />Aşağı</button>
                          <button onClick={() => moveTop(p.id)} className="rounded-full bg-white px-4 py-2.5 text-sm font-bold ring-1 ring-ink/15">En üste al</button>
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
            {products.length === 0 && <li className="rounded-xl bg-mist p-4 text-sm text-ink/60">Henüz ürün yok. “Ürün ekle” ile başlayın.</li>}
            {products.length > 0 && visible.length === 0 && <li className="rounded-xl bg-mist p-4 text-sm text-ink/60">Aramanıza uyan ürün yok.</li>}
          </ul>
        </section>

        <section className={card}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">Şubeler ve harita</h2>
              <p className="mt-1 text-sm text-ink/60">Her şube için sitede ayrı bir harita kutusu görünür. En fazla 4 şube.</p>
            </div>
            {locs.length < 4 && <button onClick={addLoc} className="flex shrink-0 items-center gap-1.5 rounded-full bg-green-700 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-leaf"><Plus className="h-4 w-4" />Şube ekle</button>}
          </div>
          <div className="mt-4 space-y-4">
            {locs.map((l, i) => (
              <div key={l.id || i} className="space-y-3 rounded-xl bg-mist p-3">
                <div className="flex items-center gap-2">
                  <input aria-label="Şube adı" className={input} placeholder="Şube adı (örn. Merkez Şube)" value={l.name} onChange={(e) => patchLoc(i, { name: e.target.value })} />
                  {locs.length > 1 && <button onClick={() => removeLoc(i)} aria-label="Şubeyi sil" className="shrink-0 rounded-full bg-red-50 p-2.5 text-tag"><Trash2 className="h-4 w-4" /></button>}
                </div>
                <label className="block text-sm font-bold">Açık adres<textarea rows={2} className={`${input} mt-1`} value={l.address} onChange={(e) => patchLoc(i, { address: e.target.value })} /></label>
                <label className="block text-sm font-bold">Telefon<input className={`${input} mt-1`} inputMode="tel" value={l.phone} onChange={(e) => patchLoc(i, { phone: e.target.value })} /></label>
                <label className="block text-sm font-bold">Haritada aranacak yazı
                  <input className={`${input} mt-1`} value={l.mapsQuery} onChange={(e) => patchLoc(i, { mapsQuery: e.target.value })} />
                  <span className="mt-1 block text-xs font-normal text-ink/50">Google Haritalar’ın arama kutusuna yazınca bu şubeyi bulduran yazı. Örn: Taşdirek AVM Nevşehir Merkez. Harita ve “Yol tarifi” butonu buna göre çalışır.</span>
                </label>
              </div>
            ))}
          </div>
        </section>

        <section className={card}>
          <h2 className="text-lg font-extrabold">Mağaza bilgileri</h2>
          <div className="mt-4 space-y-3">
            <label className="block text-sm font-bold">WhatsApp numarası
              <input className={`${input} mt-1`} inputMode="tel" placeholder="0532 123 45 67" value={content.store.whatsapp} onChange={(e) => setStore("whatsapp", e.target.value)} />
              <span className="mt-1 block text-xs font-normal text-ink/50">Müşteriler bu numaraya yazacak. Başında 0 ile de yazabilirsiniz.</span>
            </label>
          </div>
          <div className="mt-5 space-y-3">
            <div className="text-sm font-bold">Çalışma saatleri</div>
            {[["weekday", "Hafta içi"], ["sat", "Cumartesi"], ["sun", "Pazar"]].map(([k, label]) => {
              const d = content.store.hours[k];
              return (
                <div key={k} className="rounded-xl bg-mist p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{label}</span>
                    <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-5 w-5 accent-red-600" checked={!!d.closed} onChange={(e) => setDay(k, { closed: e.target.checked })} />Kapalı</label>
                  </div>
                  {!d.closed && (
                    <div className="mt-2 grid grid-cols-2 gap-3">
                      <select aria-label={`${label} açılış`} className={input} value={d.open} onChange={(e) => setDay(k, { open: Number(e.target.value) })}>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, "0")}:00</option>)}</select>
                      <select aria-label={`${label} kapanış`} className={input} value={d.close} onChange={(e) => setDay(k, { close: Number(e.target.value) })}>{Array.from({ length: 24 }, (_, h) => h + 1).map((h) => <option key={h} value={h}>{String(h % 24).padStart(2, "0")}:00</option>)}</select>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className={card}>
          <h2 className="text-lg font-extrabold">Duyuru bandı</h2>
          <p className="mt-1 text-sm text-ink/60">Sitenin en üstünde görünen kısa duyuru. Tarih verirseniz süre dolunca kendiliğinden kalkar.</p>
          <label className="mt-4 flex items-center gap-3 text-sm font-bold"><input type="checkbox" className="h-5 w-5 accent-green-700" checked={!!content.announcement.enabled} onChange={(e) => setAnn({ enabled: e.target.checked })} />Duyuruyu sitede göster</label>
          <div className="mt-3 space-y-3">
            <input aria-label="Duyuru metni" maxLength={160} className={input} placeholder="Örn: Bayramda 09:00–17:00 açığız" value={content.announcement.text} onChange={(e) => setAnn({ text: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-bold">Başlangıç <span className="font-normal text-ink/50">(isteğe bağlı)</span><input type="date" className={`${input} mt-1`} value={content.announcement.from} onChange={(e) => setAnn({ from: e.target.value })} /></label>
              <label className="block text-sm font-bold">Bitiş <span className="font-normal text-ink/50">(isteğe bağlı)</span><input type="date" className={`${input} mt-1`} value={content.announcement.to} onChange={(e) => setAnn({ to: e.target.value })} /></label>
            </div>
            <label className="block text-sm font-bold">Renk
              <select className={`${input} mt-1`} value={content.announcement.tone} onChange={(e) => setAnn({ tone: e.target.value })}><option value="green">Yeşil</option><option value="red">Kırmızı</option></select>
            </label>
          </div>
        </section>

        <section className={card}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">Özel gün saatleri</h2>
              <p className="mt-1 text-sm text-ink/60">Bayram ve tatillerde normal saatler yerine geçerli olur. Yaklaşan günler sitede “Özel gün saatleri” olarak görünür.</p>
            </div>
            <button onClick={() => setSpecials((l) => [...l, { label: "", from: "", to: "", closed: false, open: 9, close: 17 }])} className="flex shrink-0 items-center gap-1.5 rounded-full bg-green-700 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-leaf"><Plus className="h-4 w-4" />Gün ekle</button>
          </div>
          <div className="mt-4 space-y-3">
            {(content.specialDays || []).map((x, i) => (
              <div key={i} className="space-y-2 rounded-xl bg-mist p-3">
                <div className="flex items-center gap-2">
                  <input aria-label="Ad" className={input} placeholder="Örn: Kurban Bayramı" value={x.label} onChange={(e) => patchSpecial(i, { label: e.target.value })} />
                  <button onClick={() => setSpecials((l) => l.filter((_, k) => k !== i))} aria-label="Sil" className="shrink-0 rounded-full bg-red-50 p-2.5 text-tag"><Trash2 className="h-4 w-4" /></button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-xs font-bold">İlk gün<input type="date" className={`${input} mt-1`} value={x.from} onChange={(e) => patchSpecial(i, { from: e.target.value })} /></label>
                  <label className="block text-xs font-bold">Son gün <span className="font-normal text-ink/50">(tek günse boş)</span><input type="date" className={`${input} mt-1`} value={x.to} onChange={(e) => patchSpecial(i, { to: e.target.value })} /></label>
                </div>
                <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-5 w-5 accent-red-600" checked={!!x.closed} onChange={(e) => patchSpecial(i, { closed: e.target.checked })} />Bu günlerde kapalıyız</label>
                {!x.closed && (
                  <div className="grid grid-cols-2 gap-2">
                    <select aria-label="Açılış" className={input} value={x.open} onChange={(e) => patchSpecial(i, { open: Number(e.target.value) })}>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, "0")}:00</option>)}</select>
                    <select aria-label="Kapanış" className={input} value={x.close} onChange={(e) => patchSpecial(i, { close: Number(e.target.value) })}>{Array.from({ length: 24 }, (_, h) => h + 1).map((h) => <option key={h} value={h}>{String(h % 24).padStart(2, "0")}:00</option>)}</select>
                  </div>
                )}
              </div>
            ))}
            {(content.specialDays || []).length === 0 && <p className="rounded-xl bg-mist p-4 text-sm text-ink/60">Henüz özel gün yok.</p>}
          </div>
        </section>

        <AdminCareers content={content} setContent={setContent} />
        <AdminFeedback content={content} setContent={setContent} />
        <AdminPrivacy content={content} setContent={setContent} />

        <section className={card}>
          <h2 className="text-lg font-extrabold">Sosyal medya ve Google yorumları</h2>
          <p className="mt-1 text-sm text-ink/60">Boş bıraktığınız bağlantı sitede görünmez.</p>
          <div className="mt-4 space-y-3">
            <label className="block text-sm font-bold">Instagram<input className={`${input} mt-1`} placeholder="instagram.com/hesabiniz" value={content.store.instagram || ""} onChange={(e) => setStore("instagram", e.target.value)} /></label>
            <label className="block text-sm font-bold">Facebook<input className={`${input} mt-1`} placeholder="facebook.com/sayfaniz" value={content.store.facebook || ""} onChange={(e) => setStore("facebook", e.target.value)} /></label>
            <label className="block text-sm font-bold">YouTube<input className={`${input} mt-1`} placeholder="youtube.com/@kanaliniz" value={content.store.youtube || ""} onChange={(e) => setStore("youtube", e.target.value)} /></label>
            <label className="block text-sm font-bold">Google yorum bağlantısı
              <input className={`${input} mt-1`} placeholder="Google’daki mağaza sayfanızın bağlantısı" value={content.store.reviewsUrl || ""} onChange={(e) => setStore("reviewsUrl", e.target.value)} />
              <span className="mt-1 block text-xs font-normal text-ink/50">Google Haritalar’da mağazanızı açıp “Paylaş” ile bağlantıyı kopyalayın. Müşteriler “Google’da değerlendirin” butonuyla oraya gider.</span>
            </label>
          </div>
        </section>

        <section className={card}>
          <h2 className="text-lg font-extrabold">Hakkımızda ve rakamlar</h2>
          <p className="mt-1 text-sm text-ink/60">Yazıyı ve rakamları doldurursanız sitede “Hakkımızda” bölümü görünür. Boşsa hiç görünmez. Sadece gerçek bilgileri yazın.</p>
          <div className="mt-4 space-y-3">
            <label className="block text-sm font-bold">Başlık<input className={`${input} mt-1`} value={content.about.title} onChange={(e) => setAbout("title", e.target.value)} /></label>
            <label className="block text-sm font-bold">Yazı<textarea rows={4} className={`${input} mt-1`} placeholder="Mağazanızı birkaç cümleyle anlatın." value={content.about.text} onChange={(e) => setAbout("text", e.target.value)} /></label>
          </div>
          <div className="mt-4 space-y-2">
            <div className="text-sm font-bold">Rakamlar <span className="font-normal text-ink/50">(en fazla 4)</span></div>
            {(content.stats || []).map((st, i) => (
              <div key={i} className="flex items-center gap-2">
                <input aria-label="Rakam" className={`${input} !w-28 shrink-0`} placeholder="15" value={st.value} onChange={(e) => setStats((l) => l.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)))} />
                <input aria-label="Açıklama" className={input} placeholder="Yıldır Nevşehir’de" value={st.label} onChange={(e) => setStats((l) => l.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
                <button onClick={() => setStats((l) => l.filter((_, k) => k !== i))} aria-label="Sil" className="shrink-0 rounded-full bg-red-50 p-2.5 text-tag"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            {(content.stats || []).length < 4 && <button onClick={() => setStats((l) => [...l, { value: "", label: "" }])} className="flex items-center gap-1.5 rounded-full bg-mist px-4 py-2.5 text-sm font-bold ring-1 ring-ink/10"><Plus className="h-4 w-4" />Rakam ekle</button>}
          </div>
        </section>

        <section className={card}>
          <h2 className="text-lg font-extrabold">Ana sayfa kampanya yazıları</h2>
          <p className="mt-1 text-sm text-ink/60">Sitenin en üstündeki 3 kampanya bölümünün yazıları.</p>
          <div className="mt-4 space-y-4">
            {(content.slides || []).map((sl, i) => (
              <div key={sl.id} className="space-y-2 rounded-xl bg-mist p-3">
                <div className="text-xs font-extrabold text-ink/50">{i + 1}. KAMPANYA</div>
                <input aria-label="Kısa başlık" className={input} placeholder="Kısa başlık (sekmede görünür)" value={sl.tab} onChange={(e) => setSlide(sl.id, { tab: e.target.value })} />
                <input aria-label="Büyük başlık" className={input} placeholder="Büyük başlık" value={sl.title} onChange={(e) => setSlide(sl.id, { title: e.target.value })} />
                <textarea aria-label="Açıklama" rows={2} className={input} placeholder="Açıklama" value={sl.text} onChange={(e) => setSlide(sl.id, { text: e.target.value })} />
              </div>
            ))}
          </div>
        </section>
        <AdminBackups onRestored={load} />
      </div>

      <div className="glass fixed inset-x-0 bottom-0 z-10 border-t border-ink/10 p-4">
        <div className="mx-auto max-w-2xl">
          {err && <p className="mb-2 text-sm font-bold text-tag">{err}</p>}
          {ok && <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-green-700"><CheckCircle2 className="h-4 w-4" />{ok}</p>}
          <button onClick={save} disabled={!!busy} className="flex w-full items-center justify-center gap-2 rounded-full bg-tag py-4 text-base font-extrabold text-white shadow-lg hover:bg-red-700 disabled:opacity-60">
            {busy ? <><Loader2 className="h-5 w-5 animate-spin" />{busy}</> : "Kaydet ve yayınla"}
          </button>
        </div>
      </div>
    </main>
  );
}
