import { list, put } from "@vercel/blob";
import { readDiskContent, writeDiskContent } from "./disk";
import { STORE, PRODUCTS, CATEGORIES, ART_OPTIONS, SLIDES } from "@/data/store";
import { BROCHURE } from "@/data/brosur";

const KEY = "content.json";
const DAY_KEYS = ["weekday", "sat", "sun"];
const str = (v, max) => String(v ?? "").trim().slice(0, max);
const hour = (v, fb) => { const n = Number(v); return Number.isInteger(n) && n >= 0 && n <= 24 ? n : fb; };
const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : "");
const url = (v) => {
  const s = str(v, 250);
  if (!s) return "";
  try { const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`); return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : ""; } catch { return ""; }
};

const NOTICE_DEFAULT = `KİŞİSEL VERİLERİN KORUNMASI HAKKINDA AYDINLATMA METNİ

Veri sorumlusu: Taşdirek AVM.

İş başvurusu formunda paylaştığınız ad soyad, telefon, e-posta adresi, CV'nizde yer alan bilgiler ve notunuz; başvurunuzu değerlendirmek ve sizinle iletişime geçmek amacıyla, açık rızanıza dayanılarak işlenir.

Bilgileriniz yalnızca işe alım sürecinde yetkili kişilerce görüntülenir ve üçüncü kişilerle paylaşılmaz. Başvurunuz {SAKLAMA_SURESI} süreyle saklanır, süre sonunda silinir.

6698 sayılı KVKK'nın 11. maddesi kapsamında verilerinize erişme, düzeltilmesini veya silinmesini isteme haklarına sahipsiniz. Taleplerinizi [İLETİŞİM E-POSTASI] adresine iletebilirsiniz.`;

const FEEDBACK_NOTICE_DEFAULT = `AYDINLATMA METNİ

Veri sorumlusu: Taşdirek AVM.

Görüş formunda paylaştığınız bilgiler (varsa adınız, iletişim bilginiz ve mesajınız); görüşünüzü değerlendirmek ve gerekirse size dönüş yapmak amacıyla, açık rızanıza dayanılarak işlenir. Bilgileriniz yalnızca yetkili kişilerce görüntülenir, üçüncü kişilerle paylaşılmaz ve {SAKLAMA_SURESI} sonra silinir.

6698 sayılı KVKK'nın 11. maddesi kapsamındaki haklarınız için [İLETİŞİM E-POSTASI] adresine başvurabilirsiniz.`;

const PRIVACY_DEFAULT = `GİZLİLİK VE KİŞİSEL VERİLERİN KORUNMASI (KVKK) AYDINLATMA METNİ

Veri sorumlusu: Taşdirek AVM. Adres: [ADRES]. İletişim: [İLETİŞİM E-POSTASI]

1. Hangi bilgileri topluyoruz?
• Sitede gezinirken: Ziyaretçi sayısı ve butonlara tıklama sayıları gibi anonim istatistikler. Bu istatistikler çerez kullanılmadan tutulur; kimliğinizi veya IP adresinizi saklamaz.
• Sitede aranıp bulunamayan ürünler: Yalnızca arama yazısı, anonim olarak saklanır.
• “Listem” özelliği: Seçtiğiniz ürünler yalnızca kendi cihazınızın tarayıcısında saklanır, bize gönderilmez. Listeyi WhatsApp'tan göndermeniz sizin tercihinizdir.
• İş başvurusu ve görüş/öneri formları: Formda yazdığınız ad, telefon, e-posta, mesaj ve (başvuruda) CV dosyanız.
• WhatsApp, telefon ve yol tarifi bağlantıları: Bağlantıya tıkladığınızda ilgili uygulama veya hizmet kendi kurallarıyla çalışır.

2. Bilgileri neden kullanıyoruz?
Başvuruları ve mesajları değerlendirmek, size dönüş yapmak ve hizmetimizi geliştirmek için.

3. Harita
“Haritayı göster” düğmesine bastığınızda Google'ın harita hizmetine bağlanılır; bu bağlantı Google'ın gizlilik politikasına tabidir. Haritayı yüklemezseniz Google'a bağlantı kurulmaz.

4. Bilgiler kimlerle paylaşılır?
Bilgileriniz üçüncü kişilere satılmaz veya pazarlama amacıyla paylaşılmaz. Formlar; e-posta ve barındırma hizmeti sağlayan firmalar üzerinden iletilir ve saklanır.

5. Ne kadar saklıyoruz?
İş başvuruları ve görüş mesajları, formda belirtilen sürenin sonunda otomatik silinir. Anonim istatistikler kimlik içermez.

6. Çerezler
Ziyaretçiler için çerez kullanmıyoruz. (Yönetim paneli yalnızca yetkili çalışanlar için oturum çerezi kullanır.)

7. Haklarınız
6698 sayılı KVKK'nın 11. maddesi kapsamında verilerinize erişme, düzeltilmesini veya silinmesini isteme gibi haklara sahipsiniz. Taleplerinizi [İLETİŞİM E-POSTASI] adresine iletebilirsiniz.`;

export const DEFAULT_CONTENT = {
  store: { whatsapp: STORE.whatsapp, instagram: "", facebook: "", youtube: "", reviewsUrl: "", hours: STORE.hours },
  locations: [
    { id: "l1", name: "Merkez Şube", address: STORE.address, phone: STORE.phone, mapsQuery: STORE.mapsQuery },
    { id: "l2", name: "İkinci Şube", address: "İkinci şubenin açık adresini yazın", phone: STORE.phone, mapsQuery: STORE.mapsQuery },
  ],
  brochure: { title: BROCHURE.title, validUntil: BROCHURE.validUntil, images: BROCHURE.images },
  products: PRODUCTS.map((p) => ({ ...p, id: String(p.id), image: p.image || "", tag: "deal" })),
  about: { title: "Hakkımızda", text: "" },
  stats: [],
  slides: SLIDES.map(({ id, tab, title, text }) => ({ id, tab, title, text })),
  announcement: { enabled: false, text: "", tone: "green", from: "", to: "" },
  specialDays: [],
  careers: { enabled: false, title: "Bizimle çalışın", intro: "Ekibimize katılmak ister misiniz? Formu doldurun, CV'nizi ekleyin; uygun bir pozisyon olduğunda sizinle iletişime geçelim.", positions: [], notice: NOTICE_DEFAULT, retentionDays: 180 },
  feedback: { enabled: false, title: "Görüş ve önerileriniz", intro: "Önerinizi, şikayetinizi ya da teşekkürünüzü bize iletin; bizim için değerli.", notice: FEEDBACK_NOTICE_DEFAULT, retentionDays: 180 },
  privacy: { enabled: false, title: "Gizlilik ve KVKK", text: PRIVACY_DEFAULT },
  // Canlıda (production) ilk açılışta bakım modu AÇIK gelir; hazır olunca panelden kapatılır
  maintenance: { enabled: process.env.NODE_ENV === "production", title: "Sitemiz kısa süreliğine bakımda", text: "Web sitemizi yeniliyoruz. Çok yakında yeniden yayında olacağız.", showContact: true },
};

export const blobConfigured = () => !!process.env.BLOB_READ_WRITE_TOKEN;
// Vercel Blob yoksa sunucu diskine (DATA_DIR) yazılır: hosting ve yerel geliştirme
export const diskMode = () => !blobConfigured();
export const localMode = () => diskMode() && process.env.NODE_ENV !== "production";
export const storageReady = () => blobConfigured() || !process.env.VERCEL;

// Eski kayıt (tek açılış-kapanış) ya da yeni kayıt (günlere göre) → yeni biçim
function hoursOf(h, fb) {
  if (h && typeof h.open === "number") { const t = { open: h.open, close: h.close, closed: false }; return { weekday: { ...t }, sat: { ...t }, sun: { ...t } }; }
  const out = {};
  for (const k of DAY_KEYS) out[k] = { open: hour(h?.[k]?.open, fb[k].open), close: hour(h?.[k]?.close, fb[k].close), closed: !!h?.[k]?.closed };
  return out;
}

// Eski kayıtta tek adres/telefon vardı; ilk şube olarak taşınır
function locationsOf(saved, d) {
  if (Array.isArray(saved?.locations) && saved.locations.length) return saved.locations;
  const s = saved?.store;
  if (s?.address) return [{ id: "l1", name: "Merkez Şube", address: s.address, phone: s.phone || "", mapsQuery: s.mapsQuery || d.locations[0].mapsQuery }];
  return d.locations;
}

function merge(saved) {
  const d = DEFAULT_CONTENT;
  return {
    store: { ...d.store, ...(saved?.store || {}), hours: hoursOf(saved?.store?.hours, d.store.hours) },
    locations: locationsOf(saved, d),
    brochure: { ...d.brochure, ...(saved?.brochure || {}) },
    products: Array.isArray(saved?.products) ? saved.products : d.products,
    about: { ...d.about, ...(saved?.about || {}) },
    stats: Array.isArray(saved?.stats) ? saved.stats : d.stats,
    slides: Array.isArray(saved?.slides) ? saved.slides : d.slides,
    announcement: { ...d.announcement, ...(saved?.announcement || {}) },
    specialDays: Array.isArray(saved?.specialDays) ? saved.specialDays : d.specialDays,
    careers: { ...d.careers, ...(saved?.careers || {}) },
    feedback: { ...d.feedback, ...(saved?.feedback || {}) },
    privacy: { ...d.privacy, ...(saved?.privacy || {}) },
    maintenance: { ...d.maintenance, ...(saved?.maintenance || {}) },
  };
}

// Acil durum: sunucuda MAINTENANCE=1 ayarlanırsa panelden bağımsız olarak site bakım modunda olur
export async function getContent() {
  const c = await getContentRaw();
  return process.env.MAINTENANCE === "1" ? { ...c, maintenance: { ...c.maintenance, enabled: true } } : c;
}

async function getContentRaw() {
  if (diskMode()) {
    const saved = await readDiskContent();
    return saved ? merge(saved) : DEFAULT_CONTENT;
  }
  try {
    const { blobs } = await list({ prefix: KEY, limit: 1 });
    if (!blobs.length) return DEFAULT_CONTENT;
    const res = await fetch(`${blobs[0].url}?t=${Date.now()}`, { cache: "no-store" });
    return merge(await res.json());
  } catch {
    return DEFAULT_CONTENT;
  }
}

export async function saveContent(content) {
  if (diskMode()) return writeDiskContent(content);
  await put(KEY, JSON.stringify(content), { access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
}

const CAT_IDS = new Set(CATEGORIES.map((c) => c.id));
const ART_IDS = new Set(ART_OPTIONS.map((a) => a.id));

function cleanProducts(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((p, i) => ({
      id: str(p?.id, 40) || `p${Date.now()}${i}`,
      cat: CAT_IDS.has(p?.cat) ? p.cat : "manav",
      name: str(p?.name, 80),
      unit: str(p?.unit, 40),
      image: typeof p?.image === "string" && (p.image.startsWith("https://") || p.image.startsWith("/uploads/")) ? p.image : "",
      art: ART_IDS.has(p?.art) ? p.art : "",
      tag: typeof p?.tag === "string" ? (["deal", "new", "out"].includes(p.tag) ? p.tag : "") : p?.deal === false ? "" : "deal",
    }))
    .filter((p) => p.name)
    .slice(0, 300);
}

function cleanLocations(list) {
  const out = (Array.isArray(list) ? list : [])
    .map((x, i) => ({ id: str(x?.id, 40) || `l${i + 1}`, name: str(x?.name, 40), address: str(x?.address, 200), phone: str(x?.phone, 30).replace(/[^\d\s+()\-./]/g, ""), mapsQuery: str(x?.mapsQuery, 200) || "Taşdirek AVM Nevşehir" }))
    .filter((x) => x.name || x.address)
    .slice(0, 4);
  return out.length ? out : DEFAULT_CONTENT.locations.slice(0, 1);
}

export function sanitize(body) {
  const s = body?.store || {}, b = body?.brochure || {}, a = body?.about || {};
  return {
    store: {
      whatsapp: str(s.whatsapp, 20).replace(/\D/g, ""),
      instagram: url(s.instagram), facebook: url(s.facebook), youtube: url(s.youtube), reviewsUrl: url(s.reviewsUrl),
      hours: hoursOf(s.hours, DEFAULT_CONTENT.store.hours),
    },
    brochure: {
      title: str(b.title, 80) || "Aktüel broşür",
      validUntil: str(b.validUntil, 80),
      images: Array.isArray(b.images) ? b.images.filter((u) => typeof u === "string" && (u.startsWith("https://") || u.startsWith("/uploads/"))).slice(0, 40) : [],
    },
    locations: cleanLocations(body?.locations),
    products: cleanProducts(body?.products),
    about: { title: str(a.title, 60) || "Hakkımızda", text: str(a.text, 1200) },
    stats: (Array.isArray(body?.stats) ? body.stats : []).map((x) => ({ value: str(x?.value, 16), label: str(x?.label, 40) })).filter((x) => x.value && x.label).slice(0, 4),
    slides: SLIDES.map((d) => {
      const x = (Array.isArray(body?.slides) ? body.slides : []).find((y) => y?.id === d.id) || {};
      return { id: d.id, tab: str(x.tab, 40) || d.tab, title: str(x.title, 80) || d.title, text: str(x.text, 200) || d.text };
    }),
    announcement: (() => {
      const n = body?.announcement || {};
      return { enabled: !!n.enabled, text: str(n.text, 160), tone: n.tone === "red" ? "red" : "green", from: date(n.from), to: date(n.to) };
    })(),
    specialDays: (Array.isArray(body?.specialDays) ? body.specialDays : [])
      .map((x) => {
        const from = date(x?.from);
        const to = date(x?.to);
        return { label: str(x?.label, 60), from, to: to && to >= from ? to : "", closed: !!x?.closed, open: Math.min(hour(x?.open, 9), 23), close: Math.max(hour(x?.close, 17), 1) };
      })
      .filter((x) => x.from)
      .slice(0, 30),
    careers: (() => {
      const k = body?.careers || {};
      return {
        enabled: !!k.enabled,
        title: str(k.title, 60) || "Bizimle çalışın",
        intro: str(k.intro, 400),
        positions: (Array.isArray(k.positions) ? k.positions : []).map((p) => str(p, 60)).filter(Boolean).slice(0, 12),
        notice: str(k.notice, 6000),
        retentionDays: [30, 90, 180, 365].includes(Number(k.retentionDays)) ? Number(k.retentionDays) : 180,
      };
    })(),
    feedback: (() => {
      const k = body?.feedback || {};
      return {
        enabled: !!k.enabled,
        title: str(k.title, 60) || "Görüş ve önerileriniz",
        intro: str(k.intro, 400),
        notice: str(k.notice, 6000),
        retentionDays: [30, 90, 180, 365].includes(Number(k.retentionDays)) ? Number(k.retentionDays) : 180,
      };
    })(),
    privacy: (() => {
      const k = body?.privacy || {};
      return { enabled: !!k.enabled, title: str(k.title, 60) || "Gizlilik ve KVKK", text: str(k.text, 20000) };
    })(),
    maintenance: (() => {
      const k = body?.maintenance || {};
      return { enabled: !!k.enabled, title: str(k.title, 80) || "Sitemiz kısa süreliğine bakımda", text: str(k.text, 400), showContact: k.showContact !== false };
    })(),
  };
}
