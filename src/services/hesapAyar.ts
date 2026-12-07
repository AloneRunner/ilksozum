// Kurum hesabı (isteğe bağlı) Firebase ayarı: uygulamanın kendi projesi "okuma-ve-sesleri-ogreniyorum" (google-services.json ile aynı;
// sayaç projesinden ayrı, kota ve kurallar karışmasın). Web uygulaması "ilksozum-web", veritabanı Belçika (2026-12-07).
// Boş kaldıkça hesap özelliği hiç görünmez. Kurulum: tools/hesap/KURULUM.md.
// apiKey gizli değildir (Firebase web anahtarı uygulamaya gömülür); veriyi veritabanı kuralları korur.
export const HESAP_AYAR = {
  apiKey: 'AIzaSyCqRo-ZYgwXkWX33D15t7PVRvtjKl0lz8Q',
  dbUrl: 'https://okuma-ve-sesleri-ogreniyorum-default-rtdb.europe-west1.firebasedatabase.app',
};

export const hesapAcik = () => !!HESAP_AYAR.apiKey && !!HESAP_AYAR.dbUrl;
