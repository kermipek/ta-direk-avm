"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X, BookOpen, MessageCircle } from "lucide-react";
import ProductArt from "./ProductArt";
import { BROCHURE_PAGES } from "@/data/store";
import { useContent, useWa } from "./ContentContext";

// Yönetim panelinden yüklenen gerçek görseller varsa onları, yoksa örnek sayfaları kullan
const getPages = (b) => (b.images?.length ? b.images.map((image, i) => ({ id: `s${i + 1}`, image, title: `Sayfa ${i + 1}` })) : BROCHURE_PAGES);

function Page({ page, index, big = false }) {
  if (page.image) {
    return (
      <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-white shadow-xl shadow-ink/20">
        <img src={page.image} alt={`Aktüel broşür sayfa ${index + 1}`} loading={big ? "eager" : "lazy"} className="h-full w-full object-contain" />
      </div>
    );
  }
  return (
    <div className="flex aspect-[3/4] w-full flex-col overflow-hidden rounded-lg bg-white text-ink shadow-xl shadow-ink/20">
      <div className={`${page.color} text-white ${big ? "px-6 py-5 sm:px-8" : "px-3 py-2.5"}`}>
        <div className={`${big ? "text-xs" : "text-[8px]"} font-bold text-white/80`}>{page.sub}</div>
        <div className={`${big ? "text-3xl sm:text-4xl" : "text-base"} font-extrabold leading-tight`}>{page.title}</div>
      </div>
      <div className={`grid flex-1 grid-cols-2 ${big ? "gap-3 p-4 sm:p-5" : "gap-1.5 p-2"}`}>
        {page.items.map((p) => (
          <div key={p.id} className="relative flex flex-col items-center justify-between rounded-lg bg-mist p-1.5 text-center">
            <span className={`absolute left-1 top-1 rounded bg-tag font-extrabold text-white ${big ? "px-1.5 py-0.5 text-[11px]" : "px-1 text-[7px]"}`}>Fırsat</span>
            <ProductArt name={p.art} className={big ? "h-24 w-24 sm:h-28 sm:w-28" : "h-12 w-12"} />
            <div className={`${big ? "text-sm" : "text-[8px]"} font-bold leading-tight`}>{p.name}</div>
            <div className={`${big ? "text-xs" : "text-[7px]"} text-ink/50`}>{p.unit}</div>
          </div>
        ))}
      </div>
      <div className={`flex justify-between pb-2 text-ink/40 ${big ? "px-6 text-xs sm:px-8" : "px-3 text-[7px]"}`}><span>Taşdirek AVM</span><span>{index + 1}</span></div>
    </div>
  );
}

function Viewer({ start, pages, onClose }) {
  const waLink = useWa();
  const [i, setI] = useState(start);
  const [dir, setDir] = useState(1);
  const n = pages.length;
  const go = useCallback((d) => { setDir(d); setI((v) => (v + d + n) % n); }, [n]);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [go, onClose]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Aktüel broşür"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink/85 p-4 backdrop-blur-md" onClick={onClose}>
      <button onClick={onClose} aria-label="Kapat" className="absolute right-4 top-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"><X className="h-5 w-5" /></button>
      <div className="flex w-full max-w-md items-center gap-3 sm:max-w-lg" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => go(-1)} aria-label="Önceki sayfa" className="rounded-full bg-white/15 p-2 text-white hover:bg-white/25"><ChevronLeft /></button>
        <div className="flex-1" style={{ perspective: 1600 }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={i} initial={{ rotateY: 55 * dir, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: -55 * dir, opacity: 0 }} transition={{ duration: 0.35 }}>
              <Page page={pages[i]} index={i} big />
            </motion.div>
          </AnimatePresence>
        </div>
        <button onClick={() => go(1)} aria-label="Sonraki sayfa" className="rounded-full bg-white/15 p-2 text-white hover:bg-white/25"><ChevronRight /></button>
      </div>
      <p className="mt-4 text-sm font-semibold text-white/70">
        Sayfa {i + 1} / {n}
        {pages[i].image && <> · <a onClick={(e) => e.stopPropagation()} href={pages[i].image} target="_blank" rel="noopener noreferrer" className="underline">Tam boyutta aç</a></>}
      </p>
      <a data-track="ask" onClick={(e) => e.stopPropagation()} href={waLink(`Merhaba, aktüel broşürdeki "${pages[i].title}" sayfasındaki ürünlerin fiyatını öğrenebilir miyim?`)} target="_blank" rel="noopener noreferrer"
        className="mt-4 flex items-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-green-500"><MessageCircle className="h-4 w-4" />Bu sayfanın fiyatlarını WhatsApp’tan sor</a>
    </motion.div>
  );
}

export default function BrochureSection() {
  const { brochure } = useContent();
  const pages = getPages(brochure);
  const [open, setOpen] = useState(null);
  return (
    <section id="brosur" className="mt-24 bg-fresh py-20">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{brochure.title}</h2>
            <p className="mt-2 text-ink/60">{brochure.validUntil ? `${brochure.validUntil}. ` : ""}Bir sayfaya dokunun, büyük ekranda inceleyin. Fiyatlar için WhatsApp’tan yazın.</p>
          </div>
          <button data-track="brochure" onClick={() => setOpen(0)} className="flex items-center gap-2 rounded-full bg-tag px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:scale-105"><BookOpen className="h-4 w-4" />Broşürü aç</button>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-7">
          {pages.map((p, n) => (
            <motion.button data-track="brochure" key={p.id} whileHover={{ y: -8, rotate: n % 2 ? 1.2 : -1.2 }} whileTap={{ scale: 0.98 }} onClick={() => setOpen(n)} aria-label={`${p.title} sayfasını aç`} className="text-left">
              <Page page={p} index={n} />
            </motion.button>
          ))}
        </div>
      </div>
      <AnimatePresence>{open !== null && <Viewer start={open} pages={pages} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  );
}
