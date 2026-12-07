"use client";

export default function Error({ reset }) {
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <h1 className="text-2xl font-extrabold">Bir şeyler ters gitti</h1>
        <p className="mx-auto mt-2 max-w-sm text-ink/60">Sayfa şu anda açılamadı. Birkaç saniye sonra tekrar deneyebilirsiniz.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => reset()} className="rounded-full bg-green-700 px-7 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-leaf">Tekrar dene</button>
          <a href="/" className="rounded-full bg-mist px-7 py-3.5 text-sm font-extrabold ring-1 ring-ink/10">Ana sayfa</a>
        </div>
      </div>
    </main>
  );
}
