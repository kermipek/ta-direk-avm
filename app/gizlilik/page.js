import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getContent, diskMode } from "@/lib/content";
import { blocksPublic } from "@/lib/maintenance";
import Maintenance from "@/components/Maintenance";

export async function generateMetadata() {
  const c = await getContent();
  return { title: `${c.privacy?.title || "Gizlilik"} | Taşdirek AVM`, robots: { index: true, follow: true } };
}

function Body({ text }) {
  return String(text || "").split("\n").map((line, i) => {
    const t = line.trim();
    if (!t) return null;
    if (/^\d+\.\s/.test(t)) return <h2 key={i} className="mt-8 text-xl font-extrabold">{t}</h2>;
    if (t.startsWith("•")) return <p key={i} className="mt-2 flex gap-3 text-ink/75"><span className="text-green-700">•</span><span>{t.slice(1).trim()}</span></p>;
    if (i === 0 || t === t.toUpperCase()) return <p key={i} className="text-sm font-bold tracking-wide text-ink/50">{t}</p>;
    return <p key={i} className="mt-3 leading-relaxed text-ink/75">{t}</p>;
  });
}

export default async function Page() {
  if (diskMode()) await connection();
  const c = await getContent();
  if (await blocksPublic(c)) return <Maintenance m={c.maintenance} whatsapp={c.store.whatsapp} phone={c.locations[0]?.phone} />;
  if (!c.privacy?.enabled) notFound();
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <Link href="/" className="text-sm font-bold text-green-700 hover:underline">← Ana sayfaya dön</Link>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">{c.privacy.title}</h1>
      <div className="mt-6"><Body text={c.privacy.text} /></div>
    </main>
  );
}
