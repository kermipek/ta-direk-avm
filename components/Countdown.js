"use client";
import { useEffect, useState } from "react";

function nextSunday() {
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

export default function Countdown() {
  const [left, setLeft] = useState(null);
  useEffect(() => {
    const target = nextSunday();
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  const s = left === null ? null : Math.floor(left / 1000);
  const v = s === null ? ["--", "--", "--", "--"] : [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0"));
  const l = ["gün", "saat", "dk", "sn"];
  return (
    <div role="timer" aria-label="Haftanın fırsatları için kalan süre">
      <p className="mb-2 text-xs font-bold text-white/80">Haftanın fırsatları için kalan süre</p>
      <div className="flex gap-2">
        {v.map((n, i) => (
          <div key={i} className="min-w-[3.6rem] rounded-xl bg-white px-2 py-2 text-center shadow-lg shadow-black/10">
            <div className="text-2xl font-extrabold tabular-nums leading-none text-tag">{n}</div>
            <div className="mt-1 text-[10px] font-bold text-ink/50">{l[i]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
