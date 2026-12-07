// Aşırı büyük istek gövdelerini reddeder (bellek tüketme saldırılarına karşı). Aşılırsa null döner.
export async function readLimitedText(req, max) {
  const len = Number(req.headers.get("content-length"));
  if (len && len > max) return null;
  const t = await req.text();
  return t.length > max ? null : t;
}
