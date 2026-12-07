"use client";
import { Search, X, MessageCircle } from "lucide-react";
import { useContent, useWa } from "./ContentContext";
import Announcement from "./Announcement";
import useStoreStatus from "./useStoreStatus";

export function Logo({ dark = false }) {
  return (
    <a href="#top" className="flex items-center gap-2" aria-label="Taşdirek AVM ana sayfa">
      <span className="text-2xl font-extrabold leading-none tracking-tight"><span className="text-tag">Taş</span><span className={dark ? "text-green-400" : "text-green-700"}>direk</span></span>
      <span className="rounded-md bg-tag px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-white">AVM</span>
    </a>
  );
}

function Status() {
  const open = useStoreStatus();
  const { store } = useContent();
  if (open === null) return <span className="h-8 w-28" />;
  return (
    <span className={`flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${open ? "bg-green-50 text-green-700" : "bg-mist text-ink/60"}`}>
      <span className="relative flex h-2 w-2">
        {open && <span className="absolute inline-flex h-full w-full animate-ring rounded-full bg-leaf" />}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${open ? "bg-leaf" : "bg-ink/30"}`} />
      </span>
      {open ? "Mağaza Açık · Hizmetinizdeyiz" : "Şu an kapalı"}
    </span>
  );
}

const links = [["#kategoriler", "Kategoriler"], ["#brosur", "Aktüel Broşür"], ["#konum", "Yol Tarifi"]];

export default function Header({ query, setQuery }) {
  const waLink = useWa();
  return (
    <header className="glass fixed inset-x-0 top-0 z-40 border-b border-ink/5">
      <Announcement />
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 md:flex-nowrap">
        <Logo />
        <div className="relative order-3 w-full md:order-none md:flex-1 md:max-w-lg">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input id="search-input" type="search" maxLength={80} value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Ürün ara" placeholder="Ürün ara: domates, yağ, peynir…"
            className="w-full rounded-full border border-ink/10 bg-mist py-2.5 pl-11 pr-10 text-sm outline-none transition placeholder:text-ink/40 focus:border-leaf focus:bg-white focus:ring-4 focus:ring-green-100" />
          {query && <button onClick={() => setQuery("")} aria-label="Aramayı temizle" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink"><X className="h-4 w-4" /></button>}
        </div>
        <nav className="ml-auto hidden items-center gap-6 lg:flex" aria-label="Hızlı erişim">
          {links.map(([h, l]) => <a key={h} href={h} className="text-sm font-bold text-ink/70 transition hover:text-tag">{l}</a>)}
        </nav>
        <a href={waLink("Merhaba, bilgi almak istiyorum.")} data-track="whatsapp" target="_blank" rel="noopener noreferrer" className="hidden items-center gap-2 rounded-full bg-green-700 px-4 py-2 text-sm font-extrabold text-white transition hover:bg-leaf md:flex"><MessageCircle className="h-4 w-4" />WhatsApp</a>
        <div className="ml-auto md:ml-0"><Status /></div>
      </div>
    </header>
  );
}
