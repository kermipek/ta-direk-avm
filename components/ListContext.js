"use client";
import { createContext, useContext, useEffect, useState } from "react";

const Ctx = createContext(null);
const KEY = "tasdirek-liste";
const MAX = 25;

// Müşterinin "fiyat sorulacak ürünler" listesi; sadece kendi tarayıcısında saklanır
export function ListProvider({ children }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(v)) setItems(v.slice(0, MAX)); } catch {}
  }, []);
  const save = (next) => { setItems(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {} };
  const has = (id) => items.some((i) => i.id === id);
  const toggle = (p) => save(has(p.id) ? items.filter((i) => i.id !== p.id) : items.length >= MAX ? items : [...items, { id: p.id, name: p.name, unit: p.unit }]);
  const remove = (id) => save(items.filter((i) => i.id !== id));
  const clear = () => save([]);
  return <Ctx.Provider value={{ items, has, toggle, remove, clear, max: MAX }}>{children}</Ctx.Provider>;
}

export const useList = () => useContext(Ctx);
