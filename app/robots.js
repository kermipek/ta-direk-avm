// Yönetim paneli ve API arama motorlarına kapalı
export default function robots() {
  const base = (process.env.SITE_URL || "").replace(/\/$/, "");
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/yonetim", "/api/"] }], ...(base ? { sitemap: `${base}/sitemap.xml` } : {}) };
}
