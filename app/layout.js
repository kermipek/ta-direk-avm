import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-jakarta", display: "swap" });

export const metadata = {
  ...(process.env.SITE_URL ? { metadataBase: new URL(process.env.SITE_URL) } : {}),
  title: "Taşdirek AVM | Nevşehir’in Büyük Marketi",
  description: "Taşdirek AVM haftalık fırsatlar, aktüel broşür ve taze reyonlar. Nevşehir’in büyük marketi.",
};
export const viewport = { themeColor: "#15803D", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="tr" className={jakarta.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
