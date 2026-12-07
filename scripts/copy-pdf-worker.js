// PDF'i tarayıcıda sayfalara çeviren çalışanı public klasörüne kopyalar (npm install sonrası otomatik çalışır)
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const dst = path.join(root, "public", "pdf.worker.min.mjs");
const candidates = ["legacy/build/pdf.worker.min.mjs", "build/pdf.worker.min.mjs"];
try {
  const src = candidates.map((c) => path.join(root, "node_modules", "pdfjs-dist", c)).find((p) => fs.existsSync(p));
  if (!src) throw new Error("pdfjs-dist çalışan dosyası bulunamadı");
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  console.log("pdf worker kopyalandi");
} catch (e) {
  console.warn("pdf worker kopyalanamadi:", e.message);
}
