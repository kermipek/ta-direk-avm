import { Wrench, MessageCircle, Phone } from "lucide-react";
import { telHref } from "@/data/format";

// Bakım modunda ziyaretçilere gösterilir; sitenin başka hiçbir içeriğini barındırmaz
export default function Maintenance({ m, whatsapp, phone }) {
  const wa = whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent("Merhaba, bilgi almak istiyorum.")}` : "";
  return (
    <main className="grid min-h-screen place-items-center bg-mist px-5">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl shadow-ink/10 ring-1 ring-ink/5 sm:p-10">
        <div className="text-3xl font-extrabold tracking-tight">
          <span className="text-tag">Taş</span><span className="text-green-700">direk</span>
          <span className="ml-2 rounded-md bg-tag px-1.5 py-0.5 align-middle text-[11px] font-extrabold text-white">AVM</span>
        </div>
        <span className="mx-auto mt-8 grid h-16 w-16 place-items-center rounded-2xl bg-green-50 text-green-700"><Wrench className="h-8 w-8" /></span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">{m.title}</h1>
        {m.text && <p className="mt-3 whitespace-pre-line leading-relaxed text-ink/70">{m.text}</p>}
        {m.showContact && (wa || phone) && (
          <div className="mt-7 flex flex-col gap-3">
            {wa && <a href={wa} className="flex items-center justify-center gap-2 rounded-full bg-green-700 px-6 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-leaf"><MessageCircle className="h-4 w-4" />WhatsApp ile ulaşın</a>}
            {phone && <a href={telHref(phone)} className="flex items-center justify-center gap-2 rounded-full bg-mist px-6 py-3.5 text-sm font-extrabold ring-1 ring-ink/10 hover:bg-white"><Phone className="h-4 w-4" />{phone}</a>}
          </div>
        )}
      </div>
    </main>
  );
}
