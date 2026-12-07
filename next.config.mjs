const isProd = process.env.NODE_ENV === "production";

// İçerik güvenlik politikası: sayfanın hangi kaynaklardan ne yükleyebileceğini sınırlar.
// Next.js'in kendi satır içi betik/stilleri için 'unsafe-inline' gerekir; 'unsafe-eval' ve websocket yalnızca geliştirme (hot reload) içindir.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com",
  "font-src 'self' data:",
  `connect-src 'self'${isProd ? "" : " ws: wss:"}`,
  "frame-src https://*.google.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=15552000" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  images: { unoptimized: true },
  // Geliştirmede siteye telefondan açmak için: .env.local içine DEV_ORIGINS=192.168.1.23 (bilgisayarın Wi-Fi adresi) yazın
  allowedDevOrigins: ["192.168.56.1", ...(process.env.DEV_ORIGINS || "").split(",").map((x) => x.trim()).filter(Boolean)],
  ...(process.env.HOSTING_BUILD ? { output: "standalone" } : {}),
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/yonetim", headers: [{ key: "Cache-Control", value: "no-store" }] },
      { source: "/api/admin/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  webpack: (config, { isServer }) => {
    config.resolve.alias.canvas = false;
    config.resolve.alias["@napi-rs/canvas"] = false;
    if (!isServer) config.resolve.fallback = { ...(config.resolve.fallback || {}), fs: false, path: false, zlib: false, http: false, https: false, url: false, stream: false, os: false };
    return config;
  },
};
export default nextConfig;
