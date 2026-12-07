"use client";
import { useEffect, useState } from "react";
import { useContent } from "./ContentContext";
import { isOpenNow } from "@/data/format";

export default function useStoreStatus() {
  const { store, specialDays } = useContent();
  const [open, setOpen] = useState(null);
  const sig = JSON.stringify([store.hours, specialDays]);
  useEffect(() => {
    const check = () => setOpen(isOpenNow(store.hours, specialDays));
    check();
    const t = setInterval(check, 60000);
    return () => clearInterval(t);
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  return open;
}
