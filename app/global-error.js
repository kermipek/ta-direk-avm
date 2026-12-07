"use client";

// Kök düzen bozulduğunda gösterilir; stil dosyası yüklenmeyebileceği için satır içi stil kullanılır
export default function GlobalError({ reset }) {
  return (
    <html lang="tr">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", color: "#12241A" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center", padding: 20 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800 }}>Bir şeyler ters gitti</h1>
            <p style={{ color: "#5b6b62" }}>Site şu anda açılamadı. Lütfen birkaç saniye sonra tekrar deneyin.</p>
            <button onClick={() => reset()} style={{ marginTop: 16, padding: "12px 28px", borderRadius: 999, border: 0, background: "#15803D", color: "#fff", fontWeight: 800, cursor: "pointer" }}>Tekrar dene</button>
          </div>
        </main>
      </body>
    </html>
  );
}
