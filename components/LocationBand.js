"use client";
import { useState } from "react";
import { Navigation, MessageCircle, MapPin, Clock, Phone, Star } from "lucide-react";
import { useContent } from "./ContentContext";
import { hoursLines, fmtRange, fmtDateRange, upcomingSpecial, telHref } from "@/data/format";
import useToday from "./useToday";

const enc = encodeURIComponent;

function Branch({ l, multi }) {
  const [show, setShow] = useState(false);
  const dir = `https://www.google.com/maps/dir/?api=1&destination=${enc(l.mapsQuery)}`;
  const map = `https://www.google.com/maps?q=${enc(l.mapsQuery)}&output=embed`;
  return (
    <article className="overflow-hidden rounded-3xl bg-white shadow-xl shadow-ink/10 ring-1 ring-ink/5">
      <div className="relative aspect-[4/3] bg-green-100">
        {show ? (
          <iframe title={`${l.name || "Mağaza"} konumu`} src={map} referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 h-full w-full border-0" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-green-50 to-green-100 p-5 text-center">
            <MapPin className="h-9 w-9 text-green-700" />
            <p className="max-w-xs text-sm font-semibold text-ink/70">{l.address}</p>
            <button onClick={() => setShow(true)} className="rounded-full bg-white px-5 py-2.5 text-sm font-extrabold shadow ring-1 ring-ink/10 transition hover:ring-leaf">Haritayı göster</button>
            <p className="max-w-xs text-[11px] text-ink/50">Haritayı yüklediğinizde Google’ın harita hizmetine bağlanılır.</p>
          </div>
        )}
      </div>
      <div className="space-y-4 p-6">
        {multi && l.name && <h3 className="text-xl font-extrabold">{l.name}</h3>}
        <ul className="space-y-3 text-sm font-semibold">
          <li className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-green-50 text-green-700"><MapPin className="h-4 w-4" /></span><span className="pt-2">{l.address}</span></li>
          {l.phone && <li className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-green-50 text-green-700"><Phone className="h-4 w-4" /></span><a href={telHref(l.phone)} data-track="phone" className="hover:text-tag">{l.phone}</a></li>}
        </ul>
        <a href={dir} data-track="directions" target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-full bg-tag px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:scale-[1.02] active:scale-95"><Navigation className="h-4 w-4" />Yol tarifi al</a>
      </div>
    </article>
  );
}

export default function LocationBand() {
  const { store, locations, specialDays } = useContent();
  const today = useToday();
  const specials = today ? upcomingSpecial(specialDays, today) : [];
  const multi = locations.length > 1;
  const wa = `https://wa.me/${store.whatsapp}?text=${enc("Merhaba, Taşdirek AVM hakkında bilgi almak istiyorum.")}`;
  return (
    <section id="konum" className="mx-auto max-w-7xl px-5 pt-24">
      <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{multi ? "Şubelerimiz" : "Bize uğrayın"}</h2>
      <div className={`mt-8 grid gap-5 ${multi ? "md:grid-cols-2" : "max-w-xl"}`}>
        {locations.map((l) => <Branch key={l.id} l={l} multi={multi} />)}
      </div>

      <div className="mt-5 grid gap-8 rounded-3xl bg-white p-6 shadow-xl shadow-ink/10 ring-1 ring-ink/5 sm:p-8 md:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-start gap-3 text-sm font-semibold">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-green-50 text-green-700"><Clock className="h-4 w-4" /></span>
            <span className="space-y-0.5 pt-1">{hoursLines(store.hours).map(([d, r]) => <span key={d} className="flex gap-3"><span className="w-20 text-ink/50">{d}</span>{r}</span>)}</span>
          </div>
          {specials.length > 0 && (
            <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
              <div className="font-extrabold">Özel gün saatleri</div>
              <ul className="mt-1.5 space-y-1">
                {specials.map((s, i) => <li key={i}><span className="font-bold">{fmtDateRange(s)}</span> · {s.label ? `${s.label}: ` : ""}{fmtRange(s)}</li>)}
              </ul>
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center gap-3">
          <a href={wa} data-track="whatsapp" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-green-700 px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:scale-[1.02] active:scale-95"><MessageCircle className="h-4 w-4" />WhatsApp ile yazın</a>
          {store.reviewsUrl && <a href={store.reviewsUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-mist px-6 py-3.5 text-sm font-extrabold ring-1 ring-ink/10 transition hover:bg-white"><Star className="h-4 w-4 text-amber-500" />Google’da değerlendirin</a>}
        </div>
      </div>
    </section>
  );
}
