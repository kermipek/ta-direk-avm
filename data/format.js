// Hazır mesajla WhatsApp bağlantısı
export const waUrl = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
export const productMsg = (p) => `Merhaba, ${p.name} (${p.unit}) için güncel fiyat ve stok bilgisi alabilir miyim?`;

// Telefon ve e-posta bağlantıları: yalnızca güvenli karakterler/biçim kabul edilir
export const telHref = (p) => `tel:${String(p || "").replace(/[^\d+]/g, "")}`;
export const mailHref = (e) => (/^[^\s@<>"',;()]+@[^\s@<>"',;()]+\.[^\s@<>"',;()]{2,}$/.test(String(e || "")) ? `mailto:${e}` : undefined);

const pad = (n) => String(n).padStart(2, "0");
export const DAYS = [["weekday", "Hafta içi"], ["sat", "Cumartesi"], ["sun", "Pazar"]];
export const fmtRange = (h) => (!h || h.closed ? "Kapalı" : `${pad(h.open)}:00 – ${pad(h.close % 24)}:00`);
export const hoursLines = (hours) => DAYS.map(([k, label]) => [label, fmtRange(hours[k])]);

// --- Tarihler (İstanbul saatiyle, YYYY-MM-DD) ---
export const istanbulToday = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(new Date());
const addDays = (iso, n) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const fmtDay = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" });
export const fmtDateRange = (s) => (!s.to || s.to === s.from ? fmtDay(s.from) : `${fmtDay(s.from)} – ${fmtDay(s.to)}`);

// Şu güne denk gelen özel günü (bayram, tatil) döndürür
export const activeSpecial = (list, today = istanbulToday()) => (list || []).find((s) => s.from && today >= s.from && today <= (s.to || s.from));
// Önümüzdeki 30 gün içindeki özel günler
export const upcomingSpecial = (list, today = istanbulToday(), days = 30) => {
  const limit = addDays(today, days);
  return (list || []).filter((s) => s.from && (s.to || s.from) >= today && s.from <= limit).sort((a, b) => a.from.localeCompare(b.from));
};

// Şu an İstanbul'da mağaza açık mı? (özel gün varsa o geçerli)
export function isOpenNow(hours, special = []) {
  const parts = new Intl.DateTimeFormat("en-US", { weekday: "short", hour: "2-digit", hour12: false, timeZone: "Europe/Istanbul" }).formatToParts(new Date());
  const wd = parts.find((p) => p.type === "weekday").value;
  const h = Number(parts.find((p) => p.type === "hour").value) % 24;
  const sp = activeSpecial(special);
  const t = sp || hours[wd === "Sun" ? "sun" : wd === "Sat" ? "sat" : "weekday"];
  return !!t && !t.closed && h >= t.open && h < t.close;
}
