# Taşdirek AVM

## Geliştirme
```bash
npm install     # pdfjs çalışanını da public/ içine kopyalar (postinstall)
npm run dev     # http://localhost:3000   |   yönetim paneli: /yonetim
                # Siteyi "Network" adresiyle değil, http://localhost:3000 ile açın.
```
`.env.local.example` dosyasını `.env.local` olarak kopyalayıp doldurun.

## Mağaza sahibi için
Yönetim paneli: `siteadresi.com/yonetim` (şifre ile). Broşür PDF'i/fotoğrafı yükler, ürün ekler/düzenler/siler,
çalışma ve özel gün saatlerini, duyuru bandını, sosyal medya ve mağaza bilgilerini günceller.

## Yayına alma
Adım adım rehber: `DEPLOY.md`

## Yerel test modu
`BLOB_READ_WRITE_TOKEN` tanımlı değilken `npm run dev` ile panel dosyaya yazar: içerik `.local/content.json`, fotoğraflar `public/uploads/`.
Bu veriler sadece o bilgisayarda kalır; canlıya (Vercel) otomatik taşınmaz.

## Hosting (Node.js) ve istatistik
Hosting için bkz. `HOSTING.md` (`npm run hosting-build`). Vercel Blob yoksa içerik, fotoğraflar, yedekler ve istatistikler
`DATA_DIR` klasörüne yazılır (geliştirmede `.local/`). İstatistik çerezsizdir; yalnızca disk modunda çalışır.

## Kılavuz
Mağaza sahibi için kısa kullanım kılavuzu: `docs/Tasdirek-AVM-Yonetim-Kilavuzu.pdf`

## Telefonda deneme (geliştirme)
`ipconfig` ile bilgisayarın Wi-Fi IPv4 adresini bulun, `.env.local` içine `DEV_ORIGINS=<adres>` yazın, `npm run dev`'i yeniden başlatın,
telefondan (aynı Wi-Fi) `http://<adres>:3000` açın. Gerekirse Windows Güvenlik Duvarı'nda 3000 portuna özel ağda izin verin.
