import { connection } from "next/server";
import Home from "@/components/Home";
import { getContent, diskMode } from "@/lib/content";
import { maintenanceState } from "@/lib/maintenance";
import Maintenance from "@/components/Maintenance";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getContent();
  if (c.maintenance?.enabled) return { title: "Bakımda | Taşdirek AVM", robots: { index: false, follow: false } };
  const description = `Taşdirek AVM haftalık fırsatlar, aktüel broşür ve taze reyonlar. ${c.locations[0]?.address || ""}`;
  const withUrl = !!process.env.SITE_URL;
  const title = "Taşdirek AVM | Nevşehir’in Büyük Marketi";
  return {
    description,
    ...(withUrl ? { alternates: { canonical: "/" } } : {}),
    openGraph: { title, description, locale: "tr_TR", type: "website", siteName: "Taşdirek AVM", ...(withUrl ? { images: [{ url: "/og.png", width: 1200, height: 630, alt: "Taşdirek AVM" }] } : {}) },
    twitter: { card: "summary_large_image", title, description, ...(withUrl ? { images: ["/og.png"] } : {}) },
  };
}

const t = (h) => (h === 24 ? "23:59" : `${String(h).padStart(2, "0")}:00`);

export default async function Page() {
  if (diskMode()) await connection(); // diskteki güncel içerik her istekte okunsun (derleme anında donmasın)
  const c = await getContent();
  const mt = await maintenanceState(c);
  if (mt.on && !mt.admin) return <Maintenance m={c.maintenance} whatsapp={c.store.whatsapp} phone={c.locations[0]?.phone} />;
  const h = c.store.hours;
  const sameAs = [c.store.instagram, c.store.facebook, c.store.youtube].filter(Boolean);
  const hoursSpec = [["weekday", ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]], ["sat", ["Saturday"]], ["sun", ["Sunday"]]]
    .filter(([k]) => !h[k].closed)
    .map(([k, d]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: d, opens: t(h[k].open), closes: t(h[k].close) }));
  const ld = c.locations.map((l) => ({
    "@context": "https://schema.org",
    "@type": "GroceryStore",
    name: c.locations.length > 1 && l.name ? `Taşdirek AVM – ${l.name}` : "Taşdirek AVM",
    telephone: l.phone,
    address: { "@type": "PostalAddress", streetAddress: l.address, addressLocality: "Nevşehir", addressCountry: "TR" },
    sameAs,
    openingHoursSpecification: hoursSpec,
  }));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Home content={c} />
      {mt.on && (
        <a href="/yonetim" className="fixed bottom-[5.5rem] left-1/2 z-[60] -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-400 px-4 py-1.5 text-xs font-extrabold text-ink shadow-lg md:bottom-4">
          Bakım modu açık · yalnızca siz görüyorsunuz
        </a>
      )}
    </>
  );
}
