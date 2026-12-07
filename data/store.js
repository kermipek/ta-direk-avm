// Varsayılan mağaza bilgileri (canlıda yönetim panelinden değiştirilir).
export const STORE = {
  name: "Taşdirek AVM",
  city: "Nevşehir",
  address: "Nevşehir Merkez (açık adresi buraya yazın)",
  phone: "+90 384 000 00 00",
  whatsapp: "903840000000", // ülke kodu ile, + ve boşluk olmadan
  mapsQuery: "Taşdirek AVM Nevşehir",
  hours: { // Europe/Istanbul saati; close: 24 = gece yarısı
    weekday: { open: 8, close: 22, closed: false },
    sat: { open: 8, close: 22, closed: false },
    sun: { open: 8, close: 22, closed: false },
  },
};

export const CATEGORIES = [
  { id: "manav", title: "Manav & Taze Gıda", note: "Her sabah tezgâha yeni geliyor.", arts: ["cucumber", "tomato", "apple"], tone: "bg-green-700 text-white", tint: "bg-green-50", span: "col-span-2 md:row-span-2" },
  { id: "sarkuteri", title: "Şarküteri & Et Ürünleri", note: "Günlük kesim, soğuk zincir.", arts: ["steak", "cheese"], tone: "bg-tag text-white", tint: "bg-red-50", span: "col-span-2" },
  { id: "temel", title: "Temel Gıda & Bakliyat", note: "Yağ, un, pirinç, makarna.", arts: ["oil"], tone: "bg-fresh text-ink ring-1 ring-green-100", tint: "bg-mist", span: "" },
  { id: "temizlik", title: "Temizlik & Kozmetik", note: "Ev ve kişisel bakım.", arts: ["detergent"], tone: "bg-mist text-ink ring-1 ring-black/5", tint: "bg-mist", span: "" },
  { id: "aktuel", title: "Aktüel & Züccaciye", note: "Mutfak, sofra ve haftanın aktüel ürünleri.", arts: ["pot", "glass"], tone: "bg-pine-deep text-white", tint: "bg-mist", span: "col-span-2 md:col-span-4" },
];

export const SLIDES = [
  { id: 1, tab: "Haftanın fırsatları", title: "Haftanın fiyatları yenilendi.", text: "Manav, şarküteri ve temel gıdada bu haftanın ürünleri. Güncel bilgi için WhatsApp’tan yazın.", cta: "Fırsatlara git", href: "#firsatlar", bg: "bg-tag", arts: ["tomato", "steak", "oil"], badge: ["Haftanın", "fırsatları"] },
  { id: 2, tab: "Taze reyonlar", title: "Tezgâh her sabah taze.", text: "Sebze, meyve ve et ürünleri gün içinde tazelenir. Reyonlara göz atın.", cta: "Reyonlara göz at", href: "#kategoriler", bg: "bg-green-700", arts: ["apple", "cucumber", "banana"], badge: ["Taze", "her gün"] },
  { id: 3, tab: "Aktüel broşür", title: "Bu haftanın broşürü hazır.", text: "Tüm aktüel ürünleri sayfa sayfa, büyük ekranda inceleyin. Fiyat için WhatsApp’tan sorun.", cta: "Broşürü aç", href: "#brosur", bg: "bg-wine", arts: ["cheese", "rice", "pot"], badge: ["4 sayfa", "aktüel"] },
];

export const PRODUCTS = [
  { id: 1, cat: "manav", art: "apple", name: "Kırmızı Elma", unit: "1 kg" },
  { id: 2, cat: "manav", art: "tomato", name: "Salkım Domates", unit: "1 kg" },
  { id: 3, cat: "sarkuteri", art: "steak", name: "Dana Kuşbaşı", unit: "500 g" },
  { id: 4, cat: "sarkuteri", art: "cheese", name: "Beyaz Peynir", unit: "600 g teneke" },
  { id: 5, cat: "temel", art: "oil", name: "Ayçiçek Yağı", unit: "5 L" },
  { id: 6, cat: "temel", art: "rice", name: "Baldo Pirinç", unit: "2,5 kg" },
  { id: 7, cat: "temizlik", art: "detergent", name: "Sıvı Bulaşık Deterjanı", unit: "1,5 L" },
  { id: 8, cat: "aktuel", art: "pot", name: "Çelik Tencere Seti", unit: "6 parça" },
];

const P = PRODUCTS;
export const BROCHURE_PAGES = [
  { id: "kapak", title: "Haftanın fırsatları", sub: "Taşdirek AVM aktüel", color: "bg-tag", items: [P[0], P[2], P[4], P[7]] },
  { id: "manav", title: "Manav", sub: "Taze ve günlük", color: "bg-green-700", items: [P[0], P[1], { id: 21, art: "cucumber", name: "Salatalık", unit: "1 kg" }, { id: 22, art: "banana", name: "Muz", unit: "1 kg" }] },
  { id: "sarkuteri", title: "Şarküteri", sub: "Et, süt ve peynir", color: "bg-wine", items: [P[2], P[3], { id: 23, art: "cheese", name: "Kaşar Peyniri", unit: "400 g" }, { id: 24, art: "chicken", name: "Tavuk Baget", unit: "1 kg" }] },
  { id: "ev", title: "Ev & Mutfak", sub: "Temizlik ve züccaciye", color: "bg-pine-deep", items: [P[6], P[7], { id: 25, art: "detergent", name: "Çamaşır Deterjanı", unit: "6 kg" }, { id: 26, art: "glass", name: "Cam Su Bardağı", unit: "6’lı" }] },
];

// Fotoğraf yoksa gösterilecek çizimler (yönetim panelinde seçilebilir)
export const ART_OPTIONS = [
  { id: "apple", label: "Elma" }, { id: "tomato", label: "Domates" }, { id: "cucumber", label: "Salatalık" }, { id: "banana", label: "Muz" },
  { id: "steak", label: "Et" }, { id: "chicken", label: "Tavuk" }, { id: "cheese", label: "Peynir" }, { id: "oil", label: "Yağ şişesi" },
  { id: "rice", label: "Pirinç / bakliyat" }, { id: "detergent", label: "Temizlik şişesi" }, { id: "pot", label: "Tencere" }, { id: "glass", label: "Bardak" },
];
export const DEFAULT_ART = { manav: "apple", sarkuteri: "steak", temel: "oil", temizlik: "detergent", aktuel: "pot" };
