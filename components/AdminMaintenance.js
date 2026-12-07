"use client";
import { Wrench } from "lucide-react";

const input = "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-leaf focus:ring-4 focus:ring-green-100";

export default function AdminMaintenance({ content, setContent }) {
  const m = content.maintenance;
  const set = (patch) => setContent((x) => ({ ...x, maintenance: { ...x.maintenance, ...patch } }));
  return (
    <section className={`rounded-2xl p-5 shadow-sm ring-1 sm:p-6 ${m.enabled ? "bg-amber-50 ring-amber-300" : "bg-white ring-ink/5"}`}>
      <h2 className="flex items-center gap-2 text-lg font-extrabold"><Wrench className="h-5 w-5 text-green-700" />Bakım modu</h2>
      <p className="mt-1 text-sm text-ink/70">
        {m.enabled
          ? "Şu an AÇIK: ziyaretçiler ana siteyi görmüyor, bakım sayfasını görüyor. Giriş yapmış olduğunuz için siz siteyi normal görürsünüz (altta sarı bir uyarı çıkar). Her şey hazır olunca bakım modunu kapatıp “Kaydet ve yayınla”ya basın."
          : "Kapalı: site herkese açık. Açarsanız ziyaretçiler bakım sayfasını görür, siz siteyi görmeye devam edersiniz."}
      </p>
      <label className="mt-4 flex items-center gap-3 text-sm font-extrabold"><input type="checkbox" className="h-6 w-6 accent-amber-500" checked={!!m.enabled} onChange={(e) => set({ enabled: e.target.checked })} />Bakım modu açık (ziyaretçiler siteyi göremez)</label>
      <div className="mt-4 space-y-3">
        <label className="block text-sm font-bold">Bakım sayfası başlığı<input className={`${input} mt-1`} value={m.title} onChange={(e) => set({ title: e.target.value })} /></label>
        <label className="block text-sm font-bold">Bakım sayfası yazısı<textarea rows={3} className={`${input} mt-1`} value={m.text} onChange={(e) => set({ text: e.target.value })} /></label>
        <label className="flex items-center gap-3 text-sm font-bold"><input type="checkbox" className="h-5 w-5 accent-green-700" checked={m.showContact !== false} onChange={(e) => set({ showContact: e.target.checked })} />Bakım sayfasında WhatsApp ve telefon düğmelerini göster</label>
      </div>
    </section>
  );
}
