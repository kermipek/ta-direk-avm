"use client";
import { Instagram, Facebook, Youtube, Star } from "lucide-react";
import { Logo } from "./Header";
import { useContent } from "./ContentContext";
import { hoursLines, telHref } from "@/data/format";

export default function Footer() {
  const { store, locations, careers, feedback, privacy } = useContent();
  const socials = [[store.instagram, Instagram, "Instagram"], [store.facebook, Facebook, "Facebook"], [store.youtube, Youtube, "YouTube"]].filter(([u]) => u);
  return (
    <footer className="mt-24 bg-pine-deep pb-32 pt-12 text-white md:pb-10">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-[1.3fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo dark />
          {locations.map((l) => (
            <div key={l.id} className="text-sm text-white/60">
              {locations.length > 1 && l.name && <div className="font-bold text-white/80">{l.name}</div>}
              <p className="max-w-xs">{l.address}</p>
              {l.phone && <a href={telHref(l.phone)} data-track="phone" className="hover:text-white">{l.phone}</a>}
            </div>
          ))}
          {socials.length > 0 && (
            <div className="flex gap-2 pt-1">
              {socials.map(([u, Icon, n]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" aria-label={n} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-tag"><Icon className="h-4 w-4" /></a>)}
            </div>
          )}
        </div>
        <div>
          <div className="text-sm font-bold">Çalışma saatleri</div>
          <ul className="mt-3 space-y-1.5 text-sm text-white/60">{hoursLines(store.hours).map(([d, r]) => <li key={d} className="flex justify-between gap-4"><span>{d}</span><span>{r}</span></li>)}</ul>
        </div>
        <ul className="space-y-2 text-sm font-semibold text-white/75">
          <li><a href="#kategoriler" className="hover:text-white">Kategoriler</a></li>
          <li><a href="#firsatlar" className="hover:text-white">Fırsatlar</a></li>
          <li><a href="#brosur" className="hover:text-white">Aktüel Broşür</a></li>
          <li><a href="#konum" className="hover:text-white">Yol Tarifi</a></li>
          {careers?.enabled && <li><a href="#kariyer" className="hover:text-white">Kariyer</a></li>}
          {feedback?.enabled && <li><a href="#gorus" className="hover:text-white">Görüş / Öneri</a></li>}
          {privacy?.enabled && <li><a href="/gizlilik" className="hover:text-white">Gizlilik / KVKK</a></li>}
          {store.reviewsUrl && <li><a href={store.reviewsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-white"><Star className="h-4 w-4 text-amber-400" />Google’da değerlendirin</a></li>}
        </ul>
      </div>
      <p className="mx-auto mt-10 max-w-7xl border-t border-white/10 px-5 pt-5 text-xs text-white/40">Güncel fiyat ve stok bilgisi için WhatsApp’tan yazın. Online satış yapılmamaktadır. Ziyaretçi istatistikleri çerezsiz ve anonim tutulur.</p>
    </footer>
  );
}
