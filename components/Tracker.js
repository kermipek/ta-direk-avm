"use client";
import { useEffect } from "react";

const send = (t) => {
  try {
    const body = JSON.stringify({ t });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", body);
    else fetch("/api/track", { method: "POST", body, keepalive: true });
  } catch {}
};

// Sayfa görüntüleme ve data-track işaretli butonlara tıklamaları anonim olarak sayar
export default function Tracker() {
  useEffect(() => {
    send("view");
    const onClick = (e) => {
      const el = e.target.closest?.("[data-track]");
      if (el) send(el.getAttribute("data-track"));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
