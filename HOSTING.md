# Taşdirek AVM – Hostinge (Node.js, cPanel) Yükleme Rehberi

Önerilen paket: İyi Buldum **Node JS Hosting – Giriş** (önce aylık alın). Satın almadan önce firmaya sorun:
"Node.js sürümü kaç (en az 18.17), Next.js uygulaması çalıştırabilir miyim?"

## A) Bilgisayarınızda hazırlık
1. Proje klasöründe: `npm install`
2. `npm run hosting-build` — site derlenir, `.next/standalone` klasörü oluşur. (birkaç dakika sürebilir)
3. `.next/standalone` klasörünün **içindekileri** seçip ZIP yapın (`site.zip`). Klasörün kendisini değil, içindekileri.

> Windows'ta "EPERM / symlink" hatası alırsanız: Ayarlar → Gizlilik ve güvenlik → Geliştiriciler için → **Geliştirici Modu**'nu açıp tekrar deneyin.

## B) Hostingde (cPanel)
1. **Dosya Yöneticisi** → ana dizinde (`/home/KULLANICI/`) iki klasör açın: `tasdirek` (site) ve `tasdirek-data` (veriler: içerik, fotoğraf, yedek, istatistik).
2. `site.zip`'i `tasdirek` klasörüne yükleyip **Extract** edin. `app.js`, `server.js`, `.next`, `public` dosyaları doğrudan `tasdirek` içinde görünmeli.
3. cPanel → **Setup Node.js App** → **Create Application**:
   - Node.js version: 20 (yoksa en yüksek 18.17+)
   - Application mode: **Production**
   - Application root: `tasdirek`
   - Application URL: alan adınız
   - Application startup file: `app.js`
4. Aynı ekranda **Environment variables** ekleyin:
   - `ADMIN_PASSWORD` = yönetici şifresi (uzun bir cümle)
   - `SESSION_SECRET` = rastgele uzun bir yazı
   - `DATA_DIR` = `/home/KULLANICI/tasdirek-data`  (KULLANICI yerine cPanel kullanıcı adınız)
   - `NODE_ENV` = `production`
5. **Save**, ardından **Restart**.
6. `https://alanadiniz.com` ve `https://alanadiniz.com/yonetim` adreslerini açın.

## B2) CV / iş başvurusu e-postası (SMTP)
Başvuruların e-postaya gelmesi için hostingde bir e-posta hesabı açın (cPanel → **E-posta Hesapları**, örn. `basvuru@alanadiniz.com`) ve Node.js uygulamasının ortam değişkenlerine ekleyin:
- `SMTP_HOST` = `mail.alanadiniz.com` (cPanel'deki "Mail Client Manual Settings"te yazar)
- `SMTP_PORT` = `465`
- `SMTP_USER` = `basvuru@alanadiniz.com`
- `SMTP_PASS` = e-posta hesabının şifresi
- `MAIL_FROM` = `basvuru@alanadiniz.com`
Sonra panelde **Kariyer / iş başvurusu** bölümünden alıcı adresi kaydedip **Test e-postası gönder**'e basın.
Firmaya sorun: "Node.js uygulamamdan SMTP ile mail gönderebilir miyim, giden mail sınırı var mı?"
CV'ler `tasdirek-data/applications` klasöründe saklanır; saklama süresi dolunca otomatik silinir.

## B2b) Site adresi (arama motoru ve paylaşım görseli)
Ortam değişkenlerine `SITE_URL` = `https://www.alanadiniz.com` (sonunda / olmadan) ekleyin. Böylece site haritası (`/sitemap.xml`) ve WhatsApp/sosyal medya paylaşım görseli çalışır.
Sonra Google Search Console'a (search.google.com/search-console) siteyi ekleyip site haritası adresini gönderin.
Görüş/öneri e-postaları için de isterseniz `FEEDBACK_TO` ekleyebilirsiniz (panelden de yazılabilir).

## B3a) Node.js sürümü (önemli)
Hostingte **Node.js 22 veya üstü** seçin. Node 20 artık güvenlik güncellemesi almıyor; mümkünse 22 veya 24 kullanın. Paketinizde 22+ yoksa firmaya sorun; yoksa başka bir pakete geçmeyi düşünün.

## B3) Panel güvenliği
- Sitenizde **SSL (https)** açık olmalı (cPanel → SSL/TLS Status → AutoSSL). Panel şifresi yalnızca https üzerinden girilmeli.
- `ADMIN_PASSWORD` en az 12 karakterlik uzun bir cümle olsun; `SESSION_SECRET` en az 16 karakterlik rastgele bir yazı olsun. Zayıfsa panelin en üstünde sarı uyarı çıkar.
- Art arda 5 hatalı şifrede o adresten giriş 15 dakika (tekrarlanırsa 30, sonra 60 dakika) kapanır. Oturum 7 gün sürer.
- Panelin altında **Güvenlik ve giriş kayıtları**: son girişler, cihaz ve kısmi IP; **Tüm cihazlarda oturumu kapat** düğmesi.
- Şifreyi değiştirirseniz tüm oturumlar otomatik kapanır.
- **İki adımlı doğrulama:** Panelde **Güvenlik ve giriş kayıtları** → **İki adımlı doğrulamayı aç**. Telefondaki doğrulama uygulamasıyla çalışır. Kurulumda verilen **yedek kodları** mutlaka bir yere yazın.
- **Telefon kaybolursa:** Yedek kodlardan biriyle girin. Yedek kod da yoksa hostingte ortam değişkenine `ADMIN_2FA_OFF` = `1` ekleyip uygulamayı yeniden başlatın; şifreyle girip ikinci adımı yeniden kurun, sonra bu değişkeni silin.
- **Güncellemeler:** Ayda bir proje klasöründe `npm audit` çalıştırın; "high/critical" uyarı varsa bana iletin.

## B4) Yayına çıkış sırası (bakım modu)
Canlıda site **ilk açılışta bakım modunda** gelir: ziyaretçiler yalnızca "Sitemiz kısa süreliğine bakımda" sayfasını görür.
1. Siteyi yükleyin; ziyaretçiler bakım sayfasını görür.
2. `/yonetim`'e girin; içeriği (ürün, broşür, saatler, şubeler, bilgiler) girin. Giriş yaptığınız için siteyi normal görürsünüz, altta sarı "Bakım modu açık" uyarısı çıkar.
3. Telefondan ve bilgisayardan gezip her şeyi deneyin (formlar bakımdayken yalnızca yönetici için çalışır).
4. Hazır olunca panelde **Bakım modu** kutusunu kapatıp **Kaydet ve yayınla**'ya basın; site herkese açılır.
- Bakım sayfası arama motorlarına "dizine ekleme" bilgisiyle verilir (noindex). Teknik olarak 503 değil, normal sayfa olarak döner.
- **Acil durum:** Panele girilemezken siteyi hemen kapatmak için hostingte ortam değişkeni `MAINTENANCE` = `1` ekleyip uygulamayı yeniden başlatın. Kaldırınca panelden verilen ayar geçerli olur.

## C) Kontrol listesi
- Panelde ürün ekleyin, bir broşür PDF'i yükleyin, **Kaydet ve yayınla**'ya basın; ana sayfada görünüyor mu?
- Telefondan siteye girip birkaç butona basın; panelin üstündeki **Ziyaret istatistikleri** 15-20 saniye içinde sayıyor mu?
- Ziyaretçi sayısı gerçekçi değil de hep 1-2 çıkıyorsa, hosting ziyaretçi IP'sini uygulamaya iletmiyor olabilir; bunu destek ekibine sorun veya bana yazın.

## D) Siteyi güncellemek (kodda değişiklik olduğunda)
Yalnızca `tasdirek` klasörünün içindekini yenileriyle değiştirin; **`tasdirek-data` klasörüne dokunmayın** (tüm içerik ve fotoğraflar orada). Sonra Setup Node.js App'ten **Restart**.

## E) Yedek
- Panelde her kayıt öncesinde önceki hali otomatik saklanır (son 20): panelin altındaki **Önceki sürümler**.
- Ayrıca `tasdirek-data` klasörünü ara sıra indirip saklayın (hosting günlük yedek veriyor, ama kendi kopyanız da olsun).
