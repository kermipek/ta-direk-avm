// SITE_URL (örn. https://www.alanadiniz.com) tanımlıysa site haritası üretilir
export default function sitemap() {
  const base = (process.env.SITE_URL || "").replace(/\/$/, "");
  if (!base) return [];
  return [{ url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 }];
}
