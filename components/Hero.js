"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Countdown from "./Countdown";
import ProductArt from "./ProductArt";
import { SLIDES } from "@/data/store";
import { useContent } from "./ContentContext";

const DURATION = 7000;
const POS = [
  "left-0 bottom-2 h-36 w-36 sm:h-48 sm:w-48",
  "left-[28%] top-6 h-44 w-44 sm:h-60 sm:w-60",
  "right-0 bottom-0 h-32 w-32 sm:h-44 sm:w-44",
];

export default function Hero() {
  const { slides: ov } = useContent();
  const slides = SLIDES.map((s) => ({ ...s, ...(ov?.find((o) => o.id === s.id) || {}) }));
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setI((v) => (v + 1) % slides.length), DURATION);
    return () => clearTimeout(t);
  }, [i]);
  const s = slides[i];

  return (
    <section className={`${s.bg} text-white transition-colors duration-700`}>
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-24 pt-36 md:pt-32 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="min-h-[15rem]">
            <AnimatePresence mode="wait">
              <motion.div key={s.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4 }}>
                <h1 className="max-w-xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">{s.title}</h1>
                <p className="mt-5 max-w-md text-base leading-relaxed text-white/85">{s.text}</p>
                <a href={s.href} className="mt-7 inline-block rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-ink shadow-lg shadow-black/10 transition hover:scale-105 active:scale-95">{s.cta}</a>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-8"><Countdown /></div>
          <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
            {slides.map((x, n) => (
              <button key={x.id} onClick={() => setI(n)} aria-current={n === i} className="group text-left">
                <span className="relative block h-1 w-full overflow-hidden rounded-full bg-white/25">
                  {n === i && <motion.span key={i} className="absolute inset-y-0 left-0 bg-white" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: DURATION / 1000, ease: "linear" }} />}
                </span>
                <span className={`mt-2 block text-xs font-bold ${n === i ? "text-white" : "text-white/55 group-hover:text-white/80"}`}>{x.tab}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative mx-auto h-72 w-full max-w-md sm:h-[22rem] lg:h-[26rem] lg:max-w-none">
          <div className="absolute inset-x-6 inset-y-6 rounded-full bg-white/10" aria-hidden />
          <AnimatePresence mode="wait">
            <motion.div key={s.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              {s.arts.map((a, n) => (
                <motion.div key={a} className={`absolute drop-shadow-2xl ${POS[n]}`} animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4 + n, ease: "easeInOut" }}>
                  <ProductArt name={a} className="h-full w-full" />
                </motion.div>
              ))}
              <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 8 }} transition={{ type: "spring", delay: 0.2 }}
                className="absolute right-2 top-0 grid h-28 w-28 place-items-center rounded-full bg-white text-center text-tag shadow-xl sm:h-32 sm:w-32">
                <span><span className={`block font-extrabold leading-none ${s.badge[0].length > 5 ? "text-xl sm:text-3xl" : "text-3xl sm:text-4xl"}`}>{s.badge[0]}</span><span className="block text-xs font-bold">{s.badge[1]}</span></span>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
