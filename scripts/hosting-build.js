// Siteyi hostinge yüklenecek tek klasör halinde derler: .next/standalone
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

process.env.HOSTING_BUILD = "1";
const r = spawnSync(process.execPath, [require.resolve("next/dist/bin/next"), "build", "--webpack"], { stdio: "inherit", env: process.env });
if (r.status !== 0) process.exit(r.status || 1);

const root = path.join(__dirname, "..");
const out = path.join(root, ".next", "standalone");
fs.cpSync(path.join(root, ".next", "static"), path.join(out, ".next", "static"), { recursive: true });
const pub = path.join(root, "public");
if (fs.existsSync(pub)) fs.cpSync(pub, path.join(out, "public"), { recursive: true, filter: (src) => !/[\\/]public[\\/]uploads/.test(src) });
fs.writeFileSync(path.join(out, "app.js"), 'process.env.NODE_ENV = "production";\nrequire("./server.js");\n');
console.log("\nHazır. .next/standalone klasörünün İÇİNDEKİLERİ hostinge yükleyin (başlangıç dosyası: app.js). Ayrıntı: HOSTING.md");
