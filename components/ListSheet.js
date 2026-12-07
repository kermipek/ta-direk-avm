"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ListChecks, MessageCircle, X, Trash2 } from "lucide-react";
import { useList } from "./ListContext";
import { useWa } from "./ContentContext";

export default function ListSheet() {
  const { items, remove, clear, max } = useList();
  const waLink = useWa();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => { if (!items.length) setOpen(false); }, [items.length]);
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  if (!items.length) return null;

  const text = `Merhaba, aşağıdaki ürünlerin güncel fiyat ve stok bilgisini öğrenebilir miyim?\n\n${items.map((i) => `• ${i.name}${i.unit ? ` (${i.unit})` : ""}`).join("\n")}${note.trim() ? `\n\nNot: ${note.trim()}` : ""}`;

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label={`Listem, ${items.length} ürün`}
        className="fixed bottom-24 left-4 z-40 flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-extrabold text-white shadow-xl shadow-ink/30 transition hover:scale-105 active:scale-95 md:bottom-6 md:left-6">
        <ListChecks className="h-5 w-5" />Listem
        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-tag px-1.5 text-xs">{items.length}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end bg-ink/60 backdrop-blur-sm md:items-center md:justify-center" onClick={() => setOpen(false)}>
            <motion.div role="dialog" aria-modal="true" aria-label="Fiyat sorulacak ürünler" initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }} transition={{ type: "spring", damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()} className="max-h-[88vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl md:max-w-md md:rounded-3xl">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold">Fiyat sorulacak ürünler</h2>
                <button onClick={() => setOpen(false)} aria-label="Kapat" className="rounded-full bg-mist p-2"><X className="h-5 w-5" /></button>
              </div>
              <p className="mt-1 text-sm text-ink/60">Listeyi tek mesajla WhatsApp’tan gönderin, size güncel fiyat ve stok bilgisini yazalım.</p>
              <ul className="mt-4 divide-y divide-ink/5">
                {items.map((i) => (
                  <li key={i.id} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1"><div className="truncate font-bold">{i.name}</div>{i.unit && <div className="text-xs text-ink/50">{i.unit}</div>}</div>
                    <button onClick={() => remove(i.id)} aria-label={`${i.name} listeden çıkar`} className="rounded-full bg-red-50 p-2 text-tag"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
              <label className="mt-3 block text-sm font-bold">Notunuz <span className="font-normal text-ink/50">(isteğe bağlı)</span>
                <textarea rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded-xl border border-ink/15 p-3 text-sm outline-none focus:border-leaf focus:ring-4 focus:ring-green-100" />
              </label>
              <a href={waLink(text)} data-track="ask" target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-full bg-green-700 px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-leaf">
                <MessageCircle className="h-4 w-4" />WhatsApp’tan fiyat sor ({items.length})
              </a>
              <button onClick={clear} className="mt-2 w-full rounded-full py-3 text-sm font-bold text-tag hover:bg-red-50">Listeyi temizle</button>
              {items.length >= max && <p className="mt-1 text-center text-xs text-ink/40">En fazla {max} ürün eklenebilir.</p>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
