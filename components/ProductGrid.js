"use client";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SearchX, MessageCircle, Plus, Check } from "lucide-react";
import { useList } from "./ListContext";
import ProductArt from "./ProductArt";
import { CATEGORIES, DEFAULT_ART } from "@/data/store";
import { productMsg } from "@/data/format";
import { useContent, useWa } from "./ContentContext";

const TINT = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.tint]));

function Card({ p }) {
  const waLink = useWa();
  const tag = p.tag ?? (p.deal === false ? "" : "deal");
  const { has, toggle } = useList();
  const inList = has(p.id);
  return (
    <motion.article layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-ink/5 hover:z-10 hover:shadow-xl ${tag === "out" ? "opacity-70" : ""}`}>
      {tag && <span className={`absolute left-2.5 top-2.5 z-10 rounded-full px-2 py-1 text-[10px] font-extrabold text-white shadow sm:px-2.5 sm:text-xs ${tag === "deal" ? "bg-tag" : tag === "new" ? "bg-green-600" : "bg-ink/70"}`}>{tag === "deal" ? "Haftanın fırsatı" : tag === "new" ? "Yeni" : "Stokta yok"}</span>}
      <button data-track="list" onClick={() => toggle(p)} aria-pressed={inList} aria-label={inList ? "Listeden çıkar" : "Fiyat sorulacak listeye ekle"} title={inList ? "Listeden çıkar" : "Listeye ekle"}
        className={`absolute right-2.5 top-2.5 z-10 grid h-9 w-9 place-items-center rounded-full shadow ring-1 transition ${inList ? "bg-green-700 text-white ring-green-700" : "bg-white/95 text-green-700 ring-ink/10 hover:ring-green-700"}`}>
        {inList ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      </button>
      <div className={`grid aspect-[4/3] place-items-center ${TINT[p.cat] || "bg-mist"}`}>
        {p.image ? <img src={p.image} alt={p.name} className="h-full w-full object-cover" /> : <ProductArt name={p.art || DEFAULT_ART[p.cat]} className="h-[4.5rem] w-[4.5rem] drop-shadow-lg transition duration-300 group-hover:scale-110 sm:h-28 sm:w-28 md:h-32 md:w-32" />}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-bold leading-snug">{p.name}</h3>
        <p className="text-xs text-ink/50">{p.unit}</p>
        <a href={waLink(tag === "out" ? `Merhaba, ${p.name} (${p.unit}) stokta görünüyor mu, ne zaman gelir?` : productMsg(p))} data-track="ask" target="_blank" rel="noopener noreferrer"
          className="mt-4 flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-green-700 px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-leaf sm:px-4 sm:text-sm">
          <MessageCircle className="h-4 w-4" />{tag === "out" ? "Ne zaman gelir?" : "Fiyat sor"}
        </a>
        
      </div>
    </motion.article>
  );
}

export default function ProductGrid({ query, category, setCategory }) {
  const waLink = useWa();
  const { products: PRODUCTS } = useContent();
  const q = query.trim().toLocaleLowerCase("tr");
  const list = PRODUCTS.filter((p) => (category === "all" || p.cat === category) && (!q || p.name.toLocaleLowerCase("tr").includes(q)));
  // Bulunamayan aramaları (anonim) kaydet: panelde "bulunamayan aramalar" olarak görünür
  const sentMiss = useRef(new Set());
  useEffect(() => {
    if (category !== "all" || q.length < 3 || list.length > 0 || sentMiss.current.has(q)) return;
    const t = setTimeout(() => {
      sentMiss.current.add(q);
      try {
        const body = JSON.stringify({ t: "miss", q });
        if (navigator.sendBeacon) navigator.sendBeacon("/api/track", body); else fetch("/api/track", { method: "POST", body, keepalive: true });
      } catch {}
    }, 1200);
    return () => clearTimeout(t);
  }, [q, category, list.length]);

  const tabs = [{ id: "all", title: "Tümü" }, ...CATEGORIES.map((c) => ({ id: c.id, title: c.title.split(" & ")[0] }))];

  return (
    <section id="firsatlar" className="mx-auto max-w-7xl px-5 pt-24">
      <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Haftanın öne çıkan ürünleri</h2>
      <p className="mt-2 text-ink/60">Güncel fiyat ve stok bilgisi için WhatsApp’tan yazın. Birkaç ürünü birden sormak için + ile listenize ekleyin.</p>
      <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setCategory(t.id)} aria-pressed={category === t.id}
            className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-bold transition ${category === t.id ? "bg-green-700 text-white shadow-md" : "bg-mist text-ink/70 hover:bg-green-50 hover:text-green-700"}`}>
            {t.title}
          </button>
        ))}
      </div>
      <motion.div layout className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">{list.map((p) => <Card key={p.id} p={p} />)}</AnimatePresence>
      </motion.div>
      {list.length === 0 && (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl bg-mist py-14 text-center text-ink/60">
          <SearchX className="h-8 w-8" />
          <p className="font-bold text-ink">{query ? `“${query}” listede yok` : "Bu reyonda henüz ürün yok"}</p>
          <p className="text-sm">Ürünümüz olabilir; WhatsApp’tan sorabilirsiniz.</p>
          <a data-track="ask" href={waLink(query ? `Merhaba, ${query} ürününüz var mı?` : "Merhaba, ürünleriniz hakkında bilgi almak istiyorum.")} target="_blank" rel="noopener noreferrer" className="mt-1 flex items-center gap-2 rounded-full bg-green-700 px-5 py-2.5 text-sm font-extrabold text-white"><MessageCircle className="h-4 w-4" />WhatsApp’tan sor</a>
        </div>
      )}
    </section>
  );
}
