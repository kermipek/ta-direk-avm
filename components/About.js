"use client";
import { useContent } from "./ContentContext";

export default function About() {
  const { about, stats } = useContent();
  if (!about.text && !stats.length) return null;
  return (
    <section id="hakkimizda" className="mx-auto max-w-7xl px-5 pt-24">
      <div className={`grid gap-10 ${about.text && stats.length ? "md:grid-cols-2 md:items-center" : ""}`}>
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{about.title}</h2>
          {about.text && <p className="mt-4 max-w-xl whitespace-pre-line leading-relaxed text-ink/70">{about.text}</p>}
        </div>
        {stats.length > 0 && (
          <dl className="grid grid-cols-2 gap-3">
            {stats.map((s, i) => (
              <div key={i} className={`rounded-2xl p-5 ${i % 2 ? "bg-red-50" : "bg-green-50"}`}>
                <dt className={`text-4xl font-extrabold tracking-tight sm:text-5xl ${i % 2 ? "text-tag" : "text-green-700"}`}>{s.value}</dt>
                <dd className="mt-1 text-sm font-semibold text-ink/60">{s.label}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
