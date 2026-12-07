# Taşdirek AVM – Siteyi İnternette Yayına Alma Rehberi

Bu işlem **bir kez** yapılır. Sonrasında mağaza sahibi her şeyi `siteadresi.com/yonetim` panelinden yönetir.
Toplam süre: yaklaşık 30–40 dakika. Gerekenler: bir e-posta adresi, bilgisayar.

---

## 1) Kodu GitHub'a yükleyin

1. https://github.com adresinde hesap açın (ücretsiz).
2. Sağ üstteki **+** → **New repository**. Ad: `tasdirek-avm`. **Private** seçin. **Create repository**.
3. Açılan sayfada **"uploading an existing file"** bağlantısına tıklayın.
4. Proje klasörünün **içindekileri** (app, components, data, lib, public, scripts klasörleri ve package.json gibi dosyalar) sürükleyip bırakın.
   - `node_modules` ve `.next` klasörlerini **yüklemeyin** (varsa).
   - `.env.local` dosyasını **yüklemeyin** (şifre içerir).
5. Aşağıdaki **Commit changes** butonuna basın.

> Not: GitHub tek seferde en fazla 100 dosya alır. Gerekirse klasörleri iki seferde yükleyin.

## 2) Vercel'e bağlayın

1. https://vercel.com → **Sign Up** → **Continue with GitHub**.
2. **Add New… → Project** → `tasdirek-avm` deposunu seçip **Import**.
3. Hiçbir ayara dokunmadan **Deploy**'a basın. 1–2 dakika sürer.
4. Bitince size `tasdirek-avm.vercel.app` gibi bir adres verir. Site açılır, ama yönetim paneli henüz kaydetmez (3. ve 4. adım).

## 2.5) Pro plana geçin (ticari kullanım için gerekli)

Vercel'in ücretsiz planı ticari kullanıma izin vermiyor; mağaza sitesi için **Pro** plan gerekir.
Vercel'de sol üst köşedeki hesap adınıza tıklayın → **Settings → Billing** → **Upgrade to Pro**. Kart bilgisi istenir.
Hesabı **mağaza sahibinin e-postasıyla** açmanız önerilir; fatura ve sahiplik ona ait olur. Güncel fiyatı vercel.com/pricing'den kontrol edin.

## 3) Fotoğraf depolamasını (Blob) bağlayın

1. Vercel'de projenize girin → üstteki **Storage** sekmesi.
2. **Create Database / Create Store → Blob** seçin → ad verin → **Create**.
3. Projeye bağlamasını isteyen ekranda projenizi seçip **Connect**.
   `BLOB_READ_WRITE_TOKEN` otomatik eklenir.

## 4) Yönetici şifresini belirleyin

1. Proje → **Settings → Environment Variables**.
2. İki değişken ekleyin:
   - `ADMIN_PASSWORD` → uzun, tahmin edilmesi zor bir şifre (4–5 kelimelik bir cümle iyi olur)
   - `SESSION_SECRET` → rastgele uzun bir yazı (klavyeye rastgele 30 karakter basmanız yeter)
3. **Deployments** sekmesi → en üstteki yayının sağındaki **⋯ → Redeploy**.

## 5) Deneyin

1. `adresiniz.vercel.app/yonetim` → şifreyi girin.
2. Sırayla: WhatsApp numarası, adres, saatler → örnek ürünleri silip gerçeklerini ekleyin → broşür PDF'i yükleyin → **Kaydet ve yayınla**.
3. Ana sayfayı **telefondan** açıp kontrol edin. Değişiklikler en geç 1 dakikada görünür.
4. "Fiyat sor" butonuna basıp WhatsApp'ın doğru numarayla açıldığını doğrulayın.

## 6) Kendi alan adınız (örn. tasdirekavm.com)

1. Alan adını bir firmadan satın alın (.com.tr için Nevşehir'deki bir bilişim firması veya herhangi bir alan adı satıcısı).
2. Vercel → Proje → **Settings → Domains** → alan adını yazın → Vercel'in gösterdiği DNS kayıtlarını alan adı panelinizde girin.

---

## Önemli notlar

- **Plan:** Site Vercel Pro planında çalışır (ticari kullanım için). Kullanım ücretlere dahil olan sınırların altında kalmalı; Vercel panelinden **Usage** sekmesinden takip edilir.
- **Şifreyi değiştirmek:** Settings → Environment Variables'tan `ADMIN_PASSWORD` değerini güncelleyip Redeploy yapın.
- **Kodda değişiklik:** GitHub'daki dosyayı değiştirip commit ettiğinizde Vercel siteyi otomatik yeniler.
- **Ürün/broşür/saat gibi günlük işler** için koda dokunmak gerekmez; hepsi `/yonetim` panelinde.
