"use client";
import { useMemo, useRef, useState } from "react";
import { FileSpreadsheet, Download } from "lucide-react";
import { CATEGORIES } from "@/data/store";

const norm = (s) => String(s ?? "").toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function parseTable(text) {
  text = text.replace(/^\uFEFF/, "");
  const first = text.split(/\r?\n/).find((l) => l.trim()) || "";
  const delim = first.includes("\t") ? "\t" : first.split(";").length >= first.split(",").length ? ";" : ",";
  const rows = [];
  let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === delim) { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.some((c) => c.trim())) rows.push(row); row = []; }
    else cur += ch;
  }
  row.push(cur);
  if (row.some((c) => c.trim())) rows.push(row);
  return rows.map((r) => r.map((c) => c.trim()));
}

const catKeys = CATEGORIES.map((c) => [c.id, [c.id, norm(c.title), ...c.title.split("&").map(norm)].filter((k) => k.length >= 3)]);
function matchCat(v) {
  const n = norm(v);
  if (n.length < 3) return null;
  for (const [id, keys] of catKeys) if (keys.some((k) => n.includes(k) || k.includes(n))) return id;
  return null;
}
function matchTag(v) {
  const n = norm(v);
  if (!n) return "";
  if (n.includes("yeni")) return "new";
  if (n.includes("yok") || n.includes("tükendi") || n.includes("tukendi")) return "out";
  if (n.includes("fırsat") || n.includes("firsat") || n === "evet") return "deal";
  return "";
}

function build(text, defaultCat, existing) {
  const rows = parseTable(text);
  if (!rows.length) return { items: [], skipped: 0, dup: 0 };
  const head = rows[0].map(norm);
  const hasHeader = head.some((h) => /(ürün|urun|isim|^ad$|^adı$|gram|reyon|kategori)/.test(h));
  const find = (re, fb) => { const i = head.findIndex((h) => re.test(h)); return hasHeader && i >= 0 ? i : fb; };
  const ci = { name: find(/(ürün|urun|isim|^ad|adı)/, 0), unit: find(/(gram|paket|birim|miktar)/, 1), cat: find(/(reyon|kategori)/, 2), tag: find(/(etiket|durum|fırsat|firsat)/, 3) };
  const items = [];
  let skipped = 0, dup = 0;
  const seen = new Set(existing);
  for (const r of rows.slice(hasHeader ? 1 : 0)) {
    const name = (r[ci.name] || "").slice(0, 80);
    if (!name) { skipped++; continue; }
    const unit = (r[ci.unit] || "").slice(0, 40);
    const key = `${norm(name)}|${norm(unit)}`;
    if (seen.has(key)) { dup++; continue; }
    seen.add(key);
    items.push({ name, unit, cat: matchCat(r[ci.cat]) || defaultCat, tag: matchTag(r[ci.tag]) });
  }
  return { items, skipped, dup };
}

async function readFile(file) {
  const buf = await file.arrayBuffer();
  try { return new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch { return new TextDecoder("windows-1254").decode(buf); }
}

export default function AdminImport({ products, onAdd }) {
  const [text, setText] = useState("");
  const [defCat, setDefCat] = useState("manav");
  const [msg, setMsg] = useState("");
  const fileRef = useRef(null);
  const existing = useMemo(() => products.map((p) => `${norm(p.name)}|${norm(p.unit)}`), [products]);
  const res = useMemo(() => (text.trim() ? build(text, defCat, existing) : null), [text, defCat, existing]);
  const room = Math.max(0, 300 - products.length);
  const toAdd = res ? res.items.slice(0, room) : [];

  const onFile = async (f) => {
    setMsg("");
    if (!f) return;
    if (/\.xlsx?$/i.test(f.name)) return setMsg("Excel dosyasını doğrudan okuyamıyorum. Excel’de hücreleri kopyalayıp aşağıya yapıştırın veya dosyayı “CSV UTF-8” olarak kaydedip seçin.");
    setText(await readFile(f));
  };
  const sample = () => {
    const csv = "\uFEFFÜrün adı;Gramaj;Reyon;Etiket\nKırmızı Elma;1 kg;Manav;Yeni\nBeyaz Peynir;600 g;Şarküteri;\nAyçiçek Yağı;5 L;Temel Gıda;Stokta yok\n";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "ornek-urun-listesi.csv";
    a.click();
  };
  const add = () => {
    const stamp = Date.now();
    onAdd(toAdd.map((x, i) => ({ id: `p${stamp}${i}`, cat: x.cat, name: x.name, unit: x.unit, image: "", art: "", tag: x.tag })));
    setMsg(`${toAdd.length} ürün eklendi. Yayınlamak için en alttaki “Kaydet ve yayınla”ya basmayı unutmayın.`);
    setText("");
  };

  return (
    <details className="mt-4 rounded-xl bg-mist p-3">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-extrabold"><FileSpreadsheet className="h-4 w-4 text-green-700" />Excel / CSV’den toplu ürün ekle</summary>
      <p className="mt-2 text-xs text-ink/60">Excel’de ürün listenizi seçip kopyalayın (Ctrl+C), aşağıya yapıştırın (Ctrl+V). Sütunlar sırayla: <b>Ürün adı · Gramaj · Reyon · Etiket</b>. Reyon ve etiket boş olabilir. İlk satır başlıksa otomatik anlaşılır.</p>
      <textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder={"Kırmızı Elma\t1 kg\tManav\nBeyaz Peynir\t600 g\tŞarküteri"} className="mt-2 w-full rounded-xl border border-ink/15 bg-white p-3 font-mono text-xs outline-none focus:border-leaf" />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input ref={fileRef} type="file" accept=".csv,.txt,.tsv,.xls,.xlsx" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
        <button onClick={() => fileRef.current?.click()} className="rounded-full bg-white px-4 py-2 text-sm font-bold ring-1 ring-ink/15 hover:ring-leaf">CSV dosyası seç</button>
        <button onClick={sample} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold text-green-700"><Download className="h-4 w-4" />Örnek dosya</button>
        <label className="ml-auto flex items-center gap-2 text-xs font-bold">Reyon yazılmamışsa
          <select value={defCat} onChange={(e) => setDefCat(e.target.value)} className="rounded-lg border border-ink/15 bg-white px-2 py-1.5 text-xs">{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
        </label>
      </div>

      {res && (
        <div className="mt-3 rounded-xl bg-white p-3 text-sm">
          <div className="font-extrabold">{toAdd.length} ürün eklenecek</div>
          <ul className="mt-1 space-y-0.5 text-xs text-ink/70">
            {toAdd.slice(0, 5).map((x, i) => <li key={i}>{x.name}{x.unit ? ` · ${x.unit}` : ""} <span className="text-ink/40">— {CATEGORIES.find((c) => c.id === x.cat)?.title}</span></li>)}
            {toAdd.length > 5 && <li className="text-ink/40">… ve {toAdd.length - 5} ürün daha</li>}
          </ul>
          {(res.dup > 0 || res.skipped > 0 || res.items.length > room) && (
            <p className="mt-2 text-xs font-semibold text-amber-700">
              {res.dup > 0 && `${res.dup} ürün listenizde zaten var, atlanacak. `}
              {res.skipped > 0 && `${res.skipped} satırda ürün adı boş, atlanacak. `}
              {res.items.length > room && `En fazla 300 ürün tutulabilir; ${res.items.length - room} ürün sığmayacak.`}
            </p>
          )}
          <button disabled={!toAdd.length} onClick={add} className="mt-3 rounded-full bg-green-700 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-leaf disabled:opacity-50">{toAdd.length} ürünü ekle</button>
        </div>
      )}
      {msg && <p className="mt-2 text-sm font-bold text-green-700">{msg}</p>}
    </details>
  );
}
