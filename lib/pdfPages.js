// PDF'i tarayıcıda sayfa sayfa JPEG'e çevirir (sadece yönetim panelinde, istemci tarafında kullanılır)
export async function pdfToPages(file, onPage, maxPages = 40) {
  // "legacy" derleme eski tarayıcılarla da uyumludur
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
  const total = Math.min(doc.numPages, maxPages);
  for (let n = 1; n <= total; n++) {
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(3, 1500 / base.width) });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.85));
    page.cleanup();
    canvas.width = canvas.height = 0;
    await onPage(blob, n, total);
  }
  await doc.destroy();
  return doc.numPages > maxPages ? doc.numPages : 0; // sınırı aşan sayfa sayısı varsa toplamı döndür
}
