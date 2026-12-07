# Kurum hesabı: Firebase kurulumu — YAPILDI (2026-12-07, Claude, Kaan'ın onayıyla)

Proje: uygulamanın kendi projesi **okuma-ve-sesleri-ogreniyorum** (Spark/ücretsiz; google-services.json ile aynı). Yapılanlar:
- Realtime Database: Belçika (europe-west1), kilitli mod → `tools/hesap/database.rules.json` yayınlandı (kimliksiz okuma/yazma reddediliyor, denendi).
- Authentication: E-posta/Şifre açık; şablon dili Türkçe. Şablon metni bu projede değiştirilemiyor (Firebase kısıtı), uygulama adı %APP_NAME% olarak gelir.
- Web uygulaması "ilksozum-web" kaydedildi; apiKey + databaseURL `src/services/hesapAyar.ts`'de.
- Gizlilik politikası (privacyContent.ts + public/gizlilik.html) hesap paragrafı eklendi.
- Henüz gerçek bir deneme hesabı açılmadı (Kaan'a sorulacak).

Aşağıdaki adımlar başka bir projede yeniden kurmak gerekirse diye duruyor.


Kod hazır (`src/services/hesap.ts`, `src/components/ogrenci/HesapPenceresi.tsx`). `src/services/hesapAyar.ts` boş kaldıkça özellik görünmez.
Sayaç projesinden (ozarik-sayac) **ayrı** proje: kota, kurallar ve yönetici e-postası karışmasın.

1. https://console.firebase.google.com → **Proje ekle** → ad: `ilksozum-hesap` → Google Analytics **kapalı** → Oluştur.
2. Sol menü **Build › Authentication** → Başlayın → **Sign-in method** → **E-posta/Şifre** → Etkinleştir (alttaki "e-posta bağlantısı" kapalı kalsın) → Kaydet.
3. Authentication › **Templates** (Şablonlar) → kalem simgesi → şablon dili **Türkçe** → Kaydet. (Şifre sıfırlama e-postası Türkçe gelsin.)
4. Authentication › **Settings › Authorized domains**: `ilksozum.ozarik.org` ekleyin (şifre sıfırlama sayfası için).
5. **Build › Realtime Database** → Veritabanı oluştur → konum **Belçika (europe-west1)** → **Kilitli modda başlat**.
6. Realtime Database › **Rules** sekmesi → içini silip `tools/hesap/database.rules.json` dosyasının tamamını yapıştırın → **Yayınla**.
7. Proje ayarları (⚙️) › Genel › **Uygulamalarınız** → Web (`</>`) → takma ad `ilksozum-web` → Hosting işaretlemeyin → Kaydet.
   Çıkan `firebaseConfig` içindeki **apiKey** ve **databaseURL** değerlerini Claude'a yapıştırın (ikisi de gizli değil).
8. Ücretsiz (Spark) plan yeterli: 1 GB veri, ayda 10 GB indirme, 100 eş zamanlı bağlantı yok (REST kullanıyoruz). Faturalandırma açmayın.

Sonra Claude: `hesapAyar.ts`'yi doldurur, deneme hesabıyla iki tarayıcıda eşitlemeyi dener (Kaan izin verirse), deneme hesabını siler,
gizlilik politikasına `tools/hesap/gizlilik-ek.md`'deki metni ekler.

Yayından önce Kaan:
- Play Console › **Veri güvenliği**: "E-posta adresi" (hesap yönetimi, isteğe bağlı), "Ad" ve "Uygulama etkinliği" (uygulama işlevi, isteğe bağlı, aktarımda şifreli, silme isteği desteklenir) işaretlenir.
- Play Console › **Hesap silme** URL'si: `https://ilksozum.ozarik.org/hesap-sil.html`
