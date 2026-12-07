"use client";
import { useEffect, useState } from "react";
import { istanbulToday } from "@/data/format";

// Şu anki İstanbul tarihi; sunucu ile tarayıcı çıktısı farklı olmasın diye ilk çizimden sonra hesaplanır.
export default function useToday() {
  const [t, setT] = useState(null);
  useEffect(() => {
    setT(istanbulToday());
    const i = setInterval(() => setT(istanbulToday()), 60000);
    return () => clearInterval(i);
  }, []);
  return t;
}
