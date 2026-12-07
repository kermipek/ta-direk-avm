"use client";
import { motion } from "framer-motion";
import ProductArt from "./ProductArt";
import { CATEGORIES } from "@/data/store";

export default function CategoryBento({ onSelect }) {
  return (
    <section id="kategoriler" className="mx-auto max-w-7xl px-5 pt-20">
      <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Reyonlarımız</h2>
      <p className="mt-2 text-ink/60">Bir reyon seçin, o reyonun fırsatlarını görün.</p>
      <div className="mt-8 grid auto-rows-[11rem] grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {CATEGORIES.map((c) => (
          <motion.button key={c.id} whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} onClick={() => onSelect(c.id)}
            className={`group relative overflow-hidden rounded-3xl p-5 text-left shadow-sm ${c.tone} ${c.span}`}>
            <h3 className="relative z-10 max-w-[62%] text-base font-extrabold leading-tight sm:text-lg md:text-xl">{c.title}</h3>
            <p className="relative z-10 mt-1 max-w-[55%] text-xs opacity-80">{c.note}</p>
            <div className="absolute -bottom-3 right-1 flex items-end">
              {c.arts.map((a, n) => (
                <ProductArt key={a} name={a} className={`transition duration-300 group-hover:-translate-y-1 group-hover:scale-105 drop-shadow-lg ${n === 0 ? "h-24 w-24 sm:h-28 sm:w-28 md:h-36 md:w-36" : "-ml-5 h-20 w-20 sm:-ml-6 sm:h-24 sm:w-24 md:h-32 md:w-32"} ${c.span.includes("row-span-2") ? "md:!h-44 md:!w-44" : ""}`} />
              ))}
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
