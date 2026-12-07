import Link from "next/link";

export const metadata = { title: "Sayfa bulunamadı | Taşdirek AVM" };

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <div className="text-7xl font-extrabold tracking-tight"><span className="text-tag">4</span><span className="text-green-700">0</span><span className="text-tag">4</span></div>
        <h1 className="mt-4 text-2xl font-extrabold">Aradığınız sayfa bulunamadı</h1>
        <p className="mx-auto mt-2 max-w-sm text-ink/60">Adres yanlış yazılmış ya da sayfa kaldırılmış olabilir.</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-green-700 px-7 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-leaf">Ana sayfaya dön</Link>
      </div>
    </main>
  );
}
