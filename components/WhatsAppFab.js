"use client";
import { MessageCircle } from "lucide-react";
import { useWa } from "./ContentContext";

export default function WhatsAppFab() {
  const waLink = useWa();
  return (
    <a href={waLink("Merhaba, Taşdirek AVM hakkında bilgi almak istiyorum.")} data-track="whatsapp" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ile bilgi alın"
      className="fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full bg-green-600 px-4 py-3 text-sm font-extrabold text-white shadow-xl shadow-green-900/30 transition hover:scale-105 active:scale-95 md:bottom-6 md:right-6">
      <MessageCircle className="h-5 w-5" /><span className="hidden sm:inline">Bilgi alın</span>
    </a>
  );
}
