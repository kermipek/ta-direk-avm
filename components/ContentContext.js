"use client";
import { createContext, useCallback, useContext } from "react";
import { waUrl } from "@/data/format";

const Ctx = createContext(null);
export const ContentProvider = ({ value, children }) => <Ctx.Provider value={value}>{children}</Ctx.Provider>;
export const useContent = () => useContext(Ctx);
export function useWa() {
  const { store } = useContent();
  return useCallback((text) => waUrl(store.whatsapp, text), [store.whatsapp]);
}
