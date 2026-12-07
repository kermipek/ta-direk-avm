// Telefonda "Ana ekrana ekle" için
export default function manifest() {
  return {
    name: "Taşdirek AVM",
    short_name: "Taşdirek",
    description: "Nevşehir’in büyük marketi: haftalık fırsatlar, aktüel broşür ve taze reyonlar.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#15803D",
    lang: "tr",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
