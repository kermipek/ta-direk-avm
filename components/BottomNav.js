"use client";
import { useEffect, useState } from "react";
import { Home, LayoutGrid, BookOpen, Search } from "lucide-react";

const items = [
  { id: "top", label: "Ana Sayfa", href: "#top", Icon: Home },
  { id: "kategoriler", label: "Kategoriler", href: "#kategoriler", Icon: LayoutGrid },
  { id: "brosur", label: "Broşür", href: "#brosur", Icon: BookOpen },
  { id: "ara", label: "Ara", href: "#top", Icon: Search },
];

export default function BottomNav() {
  const [active, setActive] = useState("top");
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-40% 0px -50% 0px" });
    ["kategoriler", "brosur"].forEach((id) => { const el = document.getElementById(id); el && io.observe(el); });
    const onScroll = () => window.scrollY < 200 && setActive("top");
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);

  const click = (it) => {
    if (it.id === "ara") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => document.getElementById("search-input")?.focus(), 350);
    }
    setActive(it.id === "ara" ? "top" : it.id);
  };

  return (
    <nav aria-label="Alt menü" className="glass pb-safe fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-white/70 shadow-xl shadow-ink/15 md:hidden">
      <ul className="grid grid-cols-4">
        {items.map((it) => {
          const on = active === it.id;
          return (
            <li key={it.id}>
              <a href={it.href} onClick={() => click(it)} aria-current={on ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold transition ${on ? "text-tag" : "text-ink/50"}`}>
                <span className={`rounded-full px-4 py-1 transition ${on ? "bg-red-50" : ""}`}><it.Icon className="h-5 w-5" /></span>
                {it.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
