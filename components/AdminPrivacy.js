"use client";

const card = "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6";
const input = "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-leaf focus:ring-4 focus:ring-green-100";

export default function AdminPrivacy({ content, setContent }) {
  const p = content.privacy;
  const set = (patch) => setContent((x) => ({ ...x, privacy: { ...x.privacy, ...patch } }));
  return (
    <section className={card}>
      <h2 className="text-lg font-extrabold">Gizlilik / KVKK sayfası</h2>
      <p className="mt-1 text-sm text-ink/60">Açarsanız sitenin altında “Gizlilik / KVKK” bağlantısı ve <code>/gizlilik</code> adresinde bir sayfa görünür.</p>
      <label className="mt-4 flex items-center gap-3 text-sm font-bold"><input type="checkbox" className="h-5 w-5 accent-green-700" checked={!!p.enabled} onChange={(e) => set({ enabled: e.target.checked })} />Sayfayı sitede göster</label>
      <div className="mt-4 space-y-3">
        <label className="block text-sm font-bold">Başlık<input className={`${input} mt-1`} value={p.title} onChange={(e) => set({ title: e.target.value })} /></label>
        <label className="block text-sm font-bold">Metin
          <textarea rows={14} className={`${input} mt-1 text-sm`} value={p.text} onChange={(e) => set({ text: e.target.value })} />
          <span className="mt-1 block text-xs font-normal text-ink/50">Bu metin örnektir ve sitenin şu anki işleyişine göre yazılmıştır. Köşeli parantez [ ] içindeki yerleri doldurun ve yayından önce bir hukuk/KVKK danışmanına onaylatın. Numaralı satırlar başlık, • ile başlayan satırlar madde olarak görünür.</span>
        </label>
      </div>
    </section>
  );
}
