// Özel eğitim etkinlikleri (Kaan, 2026-10-29; öneriler: özel eğitimciler, MEB otizm programı).
// Görseller: public/images/ozel/<klasör>/ (tools/gorsel-envanter/ozel-isle.mjs, promptlar flow-ozel-egitim-2.md).
// Fotoğraf: berber, kaydırak, selam, el yıkama. Çizgi film: geri kalanı (fotoğrafta çocuklu kareler filtreye takıldı).
import { DOGUM_GUNU, TOPLU_TASIMA, GUVENLIK_OYKULERI, oykuHazir, type YeniOyku } from '../../data/hocaIcerik2.ts';
const g = (yol: string) => `/images/ozel/${yol}.webp`;

// --- Sosyal öyküler: birinci ağızdan, kısa cümleler (Carol Gray tarzı) ---
// grup 'beceri': Sosyal Öyküler listesinde değil, Sosyal Beceriler kartında (Gökhan Hoca 2026-11-29)
// grup 'guvenlik': Günlük Yaşam › Güvenlik bölümünde (Gökhan Hoca 2026-12-05)
export interface Oyku { id: string; emoji: string; ad: string; sayfalar: { url: string; yazi: string }[]; grup?: 'beceri' | 'guvenlik' }
export const OYKULER: Oyku[] = [
  { id: 'berber', emoji: '💈', ad: 'Berbere Gidiyorum', sayfalar: [
    { url: g('sosyal-oyku/berber-1'), yazi: 'Bugün babamla berbere gidiyorum. Berbere merhaba derim.' },
    { url: g('sosyal-oyku/berber-2'), yazi: 'Sıramı beklerim. Beklerken oyuncak arabamla oynarım.' },
    { url: g('sosyal-oyku/berber-3'), yazi: 'Sıra bana gelince koltuğa otururum. Berber boynuma önlük takar.' },
    { url: g('sosyal-oyku/berber-4'), yazi: 'Berber saçımı makasla keser. Makas çıt çıt ses çıkarır. Kıpırdamadan otururum.' },
    { url: g('sosyal-oyku/berber-5'), yazi: 'Aynaya bakarım. Saçım kısacık oldu. Çok yakıştı!' },
  ] },
  { id: 'doktor', emoji: '🩺', ad: 'Doktora Gidiyorum', sayfalar: [
    { url: g('sosyal-oyku/doktor-1'), yazi: 'Bugün annemle doktora geldik. Kitap okuyarak sıramızı bekleriz.' },
    { url: g('sosyal-oyku/doktor-2'), yazi: 'Doktor kapıyı açar ve merhaba der. Ben de el sallarım.' },
    { url: g('sosyal-oyku/doktor-3'), yazi: 'Annemin kucağına otururum. Doktor bana nasıl olduğumu sorar.' },
    { url: g('sosyal-oyku/doktor-4'), yazi: 'Doktor önce ayıcığı dinler. Sonra beni de dinler. Hiç acımaz.' },
    { url: g('sosyal-oyku/doktor-5'), yazi: 'Doktor bana bir yıldız verir. Teşekkür ederim ve hoşça kal derim.' },
  ] },
  { id: 'kaydirak', emoji: '🛝', ad: 'Sıra Beklerim', sayfalar: [
    { url: g('sosyal-oyku/kaydirak-1'), yazi: 'Parkta kaydıraktan kaymak istiyorum. Kaydırağın önünde çocuklar var.' },
    { url: g('sosyal-oyku/kaydirak-2'), yazi: 'Sıranın en sonuna geçerim ve beklerim.' },
    { url: g('sosyal-oyku/kaydirak-3'), yazi: 'Önümdeki çocuk merdivene çıkar. Şimdi sıra bende.' },
    { url: g('sosyal-oyku/kaydirak-4'), yazi: 'Merdivene tutunarak dikkatlice çıkarım.' },
    { url: g('sosyal-oyku/kaydirak-5'), yazi: 'Kaydıraktan kayarım. Sıra bekleyince herkes oynayabilir.' },
  ] },
  { id: 'market', emoji: '🛒', ad: 'Markete Gidiyorum', sayfalar: [
    { url: g('sosyal-oyku/market-1'), yazi: 'Babamla markete gidiyoruz. Babam alışveriş arabasını iter.' },
    { url: g('sosyal-oyku/market-2'), yazi: 'Elmayı ben seçerim ve arabaya koyarım.' },
    { url: g('sosyal-oyku/market-3'), yazi: 'Kurabiye istiyorum. Babam "Bugün olmaz." der. Üzülsem de sakin kalırım.' },
    { url: g('sosyal-oyku/market-4'), yazi: 'Kasada sıramızı bekleriz.' },
    { url: g('sosyal-oyku/market-5'), yazi: 'Alışveriş bitti. Poşeti taşıyarak babama yardım ederim.' },
  ] },
  { id: 'selam', emoji: '👋', ad: 'Arkadaşımla Oynarım', sayfalar: [
    { url: g('sosyal-oyku/selam-1'), yazi: 'Sabah okula gelince öğretmenime günaydın derim.' },
    { url: g('sosyal-oyku/selam-2'), yazi: 'Bir arkadaşım bloklarla oynuyor.' },
    { url: g('sosyal-oyku/selam-3'), yazi: 'Yanına giderim ve "Ben de oynayabilir miyim?" diye sorarım.' },
    { url: g('sosyal-oyku/selam-4'), yazi: 'Birlikte kocaman bir kule yaparız.' },
    { url: g('sosyal-oyku/selam-5'), yazi: 'Kule bitince çak yaparız. Arkadaşımla oynamak çok güzel!' },
  ] },
  // Gökhan Hoca 2026-11-29: yeni sosyal öyküler ve sosyal beceri öyküleri
  { id: 'okul', emoji: '🏫', ad: 'Okula Gidiyorum', sayfalar: [
    { url: g('sosyal-oyku/okul-1'), yazi: 'Sabah kalkarım, kahvaltımı yaparım. Bugün okula gidiyorum.' },
    { url: g('sosyal-oyku/okul-2'), yazi: 'Annemle okula yürürüm. Çantamı ben taşırım.' },
    { url: g('sosyal-oyku/okul-3'), yazi: 'Öğretmenim beni kapıda karşılar. Annemle vedalaşırım. Annem okul bitince beni alacak.' },
    { url: g('sosyal-oyku/okul-4'), yazi: 'Sınıfta arkadaşlarımla oyun oynarım, resim yaparım.' },
    { url: g('sosyal-oyku/okul-5'), yazi: 'Okul bitince annem gelir. Ona sarılırım. Okulda güzel vakit geçirdim.' },
  ] },
  { id: 'park', emoji: '🌳', ad: 'Parka Gidiyorum', sayfalar: [
    { url: g('sosyal-oyku/park-1'), yazi: 'Babamla parka gidiyoruz. Parkta başka çocuklar da olabilir.' },
    { url: g('sosyal-oyku/park-2'), yazi: 'Salıncağa binerim. Babam beni yavaşça iter.' },
    { url: g('sosyal-oyku/park-3'), yazi: 'Kum havuzunda kova ve kürekle oynarım.' },
    { url: g('sosyal-oyku/park-4'), yazi: 'Babam "Beş dakika sonra eve gidiyoruz." der. Biraz daha oynarım.' },
    { url: g('sosyal-oyku/park-5'), yazi: 'Eve gitme zamanı. Kovamı alırım, babamın elini tutarım.' },
  ] },
  { id: 'restoran', emoji: '🍝', ad: 'Restorana Gidiyorum', sayfalar: [
    { url: g('sosyal-oyku/restoran-1'), yazi: 'Bugün ailemle restorana gidiyoruz.' },
    { url: g('sosyal-oyku/restoran-2'), yazi: 'Masaya otururuz. Garson bize menüyü getirir.' },
    { url: g('sosyal-oyku/restoran-3'), yazi: 'Yemeğin gelmesini sakin beklerim. Beklerken boyama yaparım.' },
    { url: g('sosyal-oyku/restoran-4'), yazi: 'Yemeğim gelir. Çatalımla yerim.' },
    { url: g('sosyal-oyku/restoran-5'), yazi: 'Yemek bitince garsona teşekkür ederiz.' },
  ] },
  { id: 'misafirlik', emoji: '🏠', ad: 'Misafirliğe Gidiyorum', sayfalar: [
    { url: g('sosyal-oyku/misafirlik-1'), yazi: 'Bugün annemle anneanneme misafirliğe gidiyoruz.' },
    { url: g('sosyal-oyku/misafirlik-2'), yazi: 'Anneannem kapıyı açar. Ona merhaba derim ve sarılırım.' },
    { url: g('sosyal-oyku/misafirlik-3'), yazi: 'Ayakkabılarımı kapının yanında çıkarırım.' },
    { url: g('sosyal-oyku/misafirlik-4'), yazi: 'Anneannem bize meyve ikram eder. "Teşekkür ederim." derim.' },
    { url: g('sosyal-oyku/misafirlik-5'), yazi: 'Eve dönme zamanı. "Hoşça kal." der, el sallarım.' },
  ] },
  { id: 'misafir', emoji: '🚪', ad: 'Misafir Geliyor', sayfalar: [
    { url: g('sosyal-oyku/misafir-1'), yazi: 'Bugün evimize misafir geliyor. Teyzem ve kuzenim gelecek.' },
    { url: g('sosyal-oyku/misafir-2'), yazi: 'Kapı zili çalar. Annemle kapıyı açarız. "Hoş geldiniz." derim.' },
    { url: g('sosyal-oyku/misafir-3'), yazi: 'Kuzenime oyuncaklarımı gösteririm.' },
    { url: g('sosyal-oyku/misafir-4'), yazi: 'Ev biraz kalabalık ve gürültülü olabilir. Yorulursam odamda biraz dinlenirim.' },
    { url: g('sosyal-oyku/misafir-5'), yazi: 'Misafirler gider. "Yine gelin." der, el sallarım.' },
  ] },
  { id: 'araba', emoji: '🚗', ad: 'Arabayla Gidiyorum', sayfalar: [
    { url: g('sosyal-oyku/araba-1'), yazi: 'Babamla arabayla bir yere gideceğiz.' },
    { url: g('sosyal-oyku/araba-2'), yazi: 'Çocuk koltuğuma otururum. Babam emniyet kemerimi takar.' },
    { url: g('sosyal-oyku/araba-3'), yazi: 'Yolda pencereden bakarım, şarkı dinlerim.' },
    { url: g('sosyal-oyku/araba-4'), yazi: 'Kırmızı ışıkta araba durur. Sabırla beklerim.' },
    { url: g('sosyal-oyku/araba-5'), yazi: 'Geldik! Babam kemerimi çözer, arabadan birlikte ineriz.' },
  ] },
  { id: 'paylas', emoji: '🧸', ad: 'Oyuncağımı Paylaşırım', grup: 'beceri', sayfalar: [
    { url: g('sosyal-oyku/paylas-1'), yazi: 'Arkadaşım da oyuncak arabamla oynamak istiyor.' },
    { url: g('sosyal-oyku/paylas-2'), yazi: 'Arabamı ona veririm. Paylaşmak arkadaşımı mutlu eder.' },
    { url: g('sosyal-oyku/paylas-3'), yazi: 'Ben de kamyonla oynarım.' },
    { url: g('sosyal-oyku/paylas-4'), yazi: 'Sonra oyuncakları değiştiririz.' },
    { url: g('sosyal-oyku/paylas-5'), yazi: 'Birlikte oynamak daha eğlenceli!' },
  ] },
  { id: 'alabilir', emoji: '⚽', ad: 'Alabilir miyim?', grup: 'beceri', sayfalar: [
    { url: g('sosyal-oyku/alabilir-1'), yazi: 'Arkadaşımın topuyla oynamak istiyorum.' },
    { url: g('sosyal-oyku/alabilir-2'), yazi: 'Topu elinden çekip almam.' },
    { url: g('sosyal-oyku/alabilir-3'), yazi: 'Arkadaşıma "Alabilir miyim?" diye sorarım.' },
    { url: g('sosyal-oyku/alabilir-4'), yazi: 'Arkadaşım "Biraz sonra." derse beklerim.' },
    { url: g('sosyal-oyku/alabilir-5'), yazi: 'Arkadaşım topu bana verir. "Teşekkür ederim." derim.' },
  ] },
  { id: 'yardim', emoji: '🙋', ad: 'Yardım İsterim', grup: 'beceri', sayfalar: [
    { url: g('sosyal-oyku/yardim-1'), yazi: 'Su şişemin kapağını açamıyorum.' },
    { url: g('sosyal-oyku/yardim-2'), yazi: 'Bir daha denerim ama yine olmuyor.' },
    { url: g('sosyal-oyku/yardim-3'), yazi: 'Öğretmenime giderim. "Bana yardım eder misin?" derim.' },
    { url: g('sosyal-oyku/yardim-4'), yazi: 'Öğretmenim kapağı açar.' },
    { url: g('sosyal-oyku/yardim-5'), yazi: '"Teşekkür ederim." derim. Yardım istemek iyidir.' },
  ] },
  { id: 'hayir', emoji: '✋', ad: 'Hayır Derim', grup: 'beceri', sayfalar: [
    { url: g('sosyal-oyku/hayir-1'), yazi: 'Arkadaşım bana kurabiye uzatıyor. Ama ben kurabiye istemiyorum.' },
    { url: g('sosyal-oyku/hayir-2'), yazi: 'Sakin bir sesle "Hayır, istemiyorum." derim.' },
    { url: g('sosyal-oyku/hayir-3'), yazi: 'Başımı da sallayabilirim.' },
    { url: g('sosyal-oyku/hayir-4'), yazi: 'Arkadaşım "Tamam." der.' },
    { url: g('sosyal-oyku/hayir-5'), yazi: 'İstemediğim şeye hayır diyebilirim. Sonra birlikte oynarız.' },
  ] },
  { id: 'kaybetme', emoji: '🎲', ad: 'Kaybetsem de Devam Ederim', grup: 'beceri', sayfalar: [
    { url: g('sosyal-oyku/kaybetme-1'), yazi: 'Arkadaşımla zarlı bir oyun oynuyoruz.' },
    { url: g('sosyal-oyku/kaybetme-2'), yazi: 'Arkadaşım kazandı. Ben kaybettim.' },
    { url: g('sosyal-oyku/kaybetme-3'), yazi: 'Biraz üzülürüm. Derin bir nefes alırım.' },
    { url: g('sosyal-oyku/kaybetme-4'), yazi: 'Arkadaşıma "Tebrikler!" derim.' },
    { url: g('sosyal-oyku/kaybetme-5'), yazi: 'Yeniden oynarız. Oyun eğlenceli, her seferinde kazanmak gerekmez.' },
  ] },
  { id: 'tesekkur', emoji: '🙏', ad: 'Lütfen ve Teşekkür Ederim', grup: 'beceri', sayfalar: [
    { url: g('sosyal-oyku/tesekkur-1'), yazi: 'Yemekte su istiyorum.' },
    { url: g('sosyal-oyku/tesekkur-2'), yazi: 'Anneme "Su verir misin, lütfen?" derim.' },
    { url: g('sosyal-oyku/tesekkur-3'), yazi: 'Annem bana su verir. "Teşekkür ederim." derim.' },
    { url: g('sosyal-oyku/tesekkur-4'), yazi: 'Arkadaşım bana boya kalemi verir. Ona da "Teşekkür ederim." derim.' },
    { url: g('sosyal-oyku/tesekkur-5'), yazi: '"Lütfen" ve "teşekkür ederim" demek herkesi mutlu eder.' },
  ] },
];
// Gökhan Hoca 2026-12-05 ikinci liste: bütün sayfa görselleri gelince listeye girer (hocaIcerik2.ts)
const yeniOyku = (o: YeniOyku, grup?: Oyku['grup'], onEk = ''): Oyku =>
  ({ id: onEk + o.id, emoji: o.emoji, ad: o.ad, grup, sayfalar: o.sayfalar.map((s) => ({ url: g(s.gorsel), yazi: s.yazi })) });
OYKULER.push(
  ...[DOGUM_GUNU, TOPLU_TASIMA].filter(oykuHazir).map((o) => yeniOyku(o)),
  ...GUVENLIK_OYKULERI.filter(oykuHazir).map((o) => yeniOyku(o, 'guvenlik', 'guvenlik-')),
);

// --- Öz bakım adımları. sirala: false olan adım sıralama oyununa girmez (aynı resim iki kez) ---
export interface Rutin { id: string; emoji: string; ad: string; adimlar: { url: string; yazi: string; soz: string; sirala?: false }[] }
export const RUTINLER: Rutin[] = [
  { id: 'el', emoji: '🧼', ad: 'El Yıkama', adimlar: [
    { url: g('oz-bakim/el-1'), yazi: 'Musluğu aç', soz: 'Musluğu aç.' },
    { url: g('oz-bakim/el-2'), yazi: 'Ellerini ıslat', soz: 'Ellerini ıslat.' },
    { url: g('oz-bakim/el-3'), yazi: 'Sabun al', soz: 'Sabun al.' },
    { url: g('oz-bakim/el-4'), yazi: 'Ellerini ovala', soz: 'Ellerini ovala.' },
    { url: g('oz-bakim/el-2'), yazi: 'Ellerini durula', soz: 'Ellerini durula.', sirala: false },
    { url: g('oz-bakim/el-6'), yazi: 'Ellerini kurula', soz: 'Ellerini havluyla kurula.' },
  ] },
  { id: 'dis', emoji: '🪥', ad: 'Diş Fırçalama', adimlar: [
    { url: g('oz-bakim/dis-1'), yazi: 'Fırçanı al', soz: 'Fırçanı ve macununu al.' },
    { url: g('oz-bakim/dis-2'), yazi: 'Macun sür', soz: 'Fırçaya biraz macun sür.' },
    { url: g('oz-bakim/dis-3'), yazi: 'Dişlerini fırçala', soz: 'Dişlerini fırçala.' },
    { url: g('oz-bakim/dis-4'), yazi: 'Ağzını çalkala', soz: 'Ağzını suyla çalkala.' },
    { url: g('oz-bakim/dis-5'), yazi: 'Aynaya bak', soz: 'Aynaya bak. Dişlerin tertemiz!' },
  ] },
  { id: 'giyinme', emoji: '🧥', ad: 'Dışarı Çıkmaya Hazırlan', adimlar: [
    { url: g('oz-bakim/giyinme-1'), yazi: 'Eşyalarını hazırla', soz: 'Dışarı çıkıyoruz. Eşyalarını hazırla.' },
    { url: g('oz-bakim/giyinme-2'), yazi: 'Ayakkabını giy', soz: 'Ayakkabılarını giy.' },
    { url: g('oz-bakim/giyinme-3'), yazi: 'Montunu giy', soz: 'Montunu giy, fermuarını çek.' },
    { url: g('oz-bakim/giyinme-4'), yazi: 'Bereni tak', soz: 'Bereni tak.' },
    { url: g('oz-bakim/giyinme-5'), yazi: 'Çantanı tak', soz: 'Çantanı tak. Hazırsın!' },
  ] },
  // Gökhan Hoca 2026-11-29: yeni günlük yaşam rutinleri
  { id: 'yuz', emoji: '💧', ad: 'Yüz Yıkama', adimlar: [
    { url: g('oz-bakim/yuz-1'), yazi: 'Musluğu aç', soz: 'Musluğu aç.' },
    { url: g('oz-bakim/yuz-2'), yazi: 'Ellerine su al', soz: 'Ellerine su al.' },
    { url: g('oz-bakim/yuz-3'), yazi: 'Yüzünü yıka', soz: 'Yüzünü yıka.' },
    { url: g('oz-bakim/yuz-4'), yazi: 'Musluğu kapat', soz: 'Musluğu kapat.' },
    { url: g('oz-bakim/yuz-5'), yazi: 'Yüzünü kurula', soz: 'Yüzünü havluyla kurula.' },
  ] },
  { id: 'sac', emoji: '💇', ad: 'Saç Tarama', adimlar: [
    { url: g('oz-bakim/sac-1'), yazi: 'Tarağı al', soz: 'Tarağını al.' },
    { url: g('oz-bakim/sac-2'), yazi: 'Aynaya bak', soz: 'Aynaya bak.' },
    { url: g('oz-bakim/sac-3'), yazi: 'Saçını tara', soz: 'Saçını yavaşça tara.' },
    { url: g('oz-bakim/sac-4'), yazi: 'Tarağı yerine koy', soz: 'Tarağı yerine koy.' },
    { url: g('oz-bakim/sac-5'), yazi: 'Aynaya gülümse', soz: 'Saçın taranmış. Aynaya gülümse!' },
  ] },
  { id: 'burun', emoji: '🤧', ad: 'Burun Temizleme', adimlar: [
    { url: g('oz-bakim/burun-1'), yazi: 'Mendil al', soz: 'Bir mendil al.' },
    { url: g('oz-bakim/burun-2'), yazi: 'Mendili burnuna tut', soz: 'Mendili burnuna tut.' },
    { url: g('oz-bakim/burun-3'), yazi: 'Burnunu sil', soz: 'Burnunu sil.' },
    { url: g('oz-bakim/burun-4'), yazi: 'Mendili çöpe at', soz: 'Mendili çöpe at.' },
    { url: g('oz-bakim/burun-5'), yazi: 'Ellerini yıka', soz: 'Ellerini yıka.' },
  ] },
  { id: 'ayakkabi', emoji: '👟', ad: 'Ayakkabı Giyme', adimlar: [
    { url: g('oz-bakim/ayakkabi-1'), yazi: 'Ayakkabılarını al', soz: 'Ayakkabılarını al.' },
    { url: g('oz-bakim/ayakkabi-2'), yazi: 'Otur', soz: 'Otur.' },
    { url: g('oz-bakim/ayakkabi-3'), yazi: 'Ayağını sok', soz: 'Ayağını ayakkabıya sok.' },
    { url: g('oz-bakim/ayakkabi-4'), yazi: 'Cırt cırtı kapat', soz: 'Cırt cırtı kapat.' },
    { url: g('oz-bakim/ayakkabi-5'), yazi: 'Ayağa kalk', soz: 'Ayağa kalk. Hazırsın!' },
  ] },
  { id: 'tisort', emoji: '👕', ad: 'Tişört Giyme', adimlar: [
    { url: g('oz-bakim/tisort-1'), yazi: 'Tişörtünü al', soz: 'Tişörtünü al, önünü bul.' },
    { url: g('oz-bakim/tisort-2'), yazi: 'Başını sok', soz: 'Başını tişörte sok.' },
    { url: g('oz-bakim/tisort-3'), yazi: 'Bir kolunu sok', soz: 'Bir kolunu sok.' },
    { url: g('oz-bakim/tisort-4'), yazi: 'Öbür kolunu sok', soz: 'Öbür kolunu sok.' },
    { url: g('oz-bakim/tisort-5'), yazi: 'Aşağı çek', soz: 'Tişörtünü aşağı çek. Aferin!' },
  ] },
];

// --- Durumdan duygu ---
export type Duygu = 'mutlu' | 'uzgun' | 'korkmus' | 'kizgin' | 'sasirmis';
export const DUYGULAR: Record<Duygu, { emoji: string; ad: string }> = {
  mutlu: { emoji: '😊', ad: 'Mutlu' },
  uzgun: { emoji: '😢', ad: 'Üzgün' },
  korkmus: { emoji: '😨', ad: 'Korkmuş' },
  kizgin: { emoji: '😠', ad: 'Kızgın' },
  sasirmis: { emoji: '😲', ad: 'Şaşırmış' },
};
export const DURUMLAR: { url: string; durum: string; duygu: Duygu; dogru: string }[] = [
  { url: g('durum-duygu/1'), durum: 'Dondurması yere düştü.', duygu: 'uzgun', dogru: 'Evet, üzgün. Dondurması düştü.' },
  { url: g('durum-duygu/2'), durum: 'Hediyesini açıyor.', duygu: 'mutlu', dogru: 'Evet, mutlu. Hediyesini açıyor.' },
  { url: g('durum-duygu/3'), durum: 'Köpek ona havlıyor.', duygu: 'korkmus', dogru: 'Evet, korkmuş. Köpek ona havlıyor.' },
  { url: g('durum-duygu/4'), durum: 'Kulesi yıkıldı.', duygu: 'uzgun', dogru: 'Evet, üzgün. Kulesi yıkıldı.' },
  { url: g('durum-duygu/5'), durum: 'Doğum günü pastasını görüyor.', duygu: 'mutlu', dogru: 'Evet, mutlu. Doğum günü pastası var.' },
  { url: g('durum-duygu/6'), durum: 'Yeşil kazaklı çocuğun arabasını alıyorlar.', duygu: 'kizgin', dogru: 'Evet, kızgın. Arabasını alıyorlar.' },
  { url: g('durum-duygu/7'), durum: 'Oda karanlık.', duygu: 'korkmus', dogru: 'Evet, korkmuş. Oda karanlık.' },
  { url: g('durum-duygu/8'), durum: 'Kutudan oyuncak fırladı.', duygu: 'sasirmis', dogru: 'Evet, şaşırmış. Kutudan oyuncak fırladı.' },
];

// --- Zamirler: iki grup, şıklar aynı gruptan ---
export interface Zamir { id: string; ad: string; url: string; soz: string }
export const ZAMIR_GRUPLARI: Zamir[][] = [
  [
    { id: 'ben', ad: 'Ben', url: g('zamir/ben'), soz: 'Ben. Çocuk kendini gösteriyor.' },
    { id: 'sen', ad: 'Sen', url: g('zamir/sen'), soz: 'Sen. Çocuk seni gösteriyor.' },
    { id: 'o', ad: 'O', url: g('zamir/o'), soz: 'O. Çocuk kadını gösteriyor.' },
  ],
  [
    { id: 'benim', ad: 'Benim', url: g('zamir/benim'), soz: 'Benim topum. Top çocuğun.' },
    { id: 'senin', ad: 'Senin', url: g('zamir/senin'), soz: 'Senin topun. Çocuk topu sana veriyor.' },
    { id: 'onun', ad: 'Onun', url: g('zamir/onun'), soz: 'Onun topu. Top kadının.' },
  ],
];
// Sorular çocuğun ağzından: "Çocuk 'ben' diyor. Hangi resim?"
export const zamirSoru = (z: Zamir) => `Çocuk "${z.ad.toLocaleLowerCase('tr-TR')}" diyor. Hangi resim?`;

// --- Mevsimler ---
export type Mevsim = 'ilkbahar' | 'yaz' | 'sonbahar' | 'kis';
export const MEVSIMLER: { id: Mevsim; ad: string; emoji: string; agac: string; cocuk: string; agacSoz: string; cocukSoz: string }[] = [
  { id: 'ilkbahar', ad: 'İlkbahar', emoji: '🌸', agac: g('mevsim/ilkbahar-agac'), cocuk: g('mevsim/ilkbahar-cocuk'),
    agacSoz: 'İlkbahar. Ağaç çiçek açar.', cocukSoz: 'İlkbaharda yağmur yağar. Şemsiyemizi alırız.' },
  { id: 'yaz', ad: 'Yaz', emoji: '☀️', agac: g('mevsim/yaz-agac'), cocuk: g('mevsim/yaz-cocuk'),
    agacSoz: 'Yaz. Ağaçta elmalar olur.', cocukSoz: 'Yazın hava sıcaktır. Denize gideriz.' },
  { id: 'sonbahar', ad: 'Sonbahar', emoji: '🍂', agac: g('mevsim/sonbahar-agac'), cocuk: g('mevsim/sonbahar-cocuk'),
    agacSoz: 'Sonbahar. Yapraklar sararır ve düşer.', cocukSoz: 'Sonbaharda yapraklar yere düşer.' },
  { id: 'kis', ad: 'Kış', emoji: '❄️', agac: g('mevsim/kis-agac'), cocuk: g('mevsim/kis-cocuk'),
    agacSoz: 'Kış. Kar yağar, ağacın yaprağı yoktur.', cocukSoz: 'Kışın hava soğuktur. Mont, bere ve eldiven giyeriz.' },
];

// --- Saklanan kedi: x, y, r resmin kenarına oranla (0-1) ---
export const KEDILER: { url: string; x: number; y: number; r: number; yer: string }[] = [
  { url: g('saklanan/1'), x: 0.50, y: 0.75, r: 0.09, yer: 'Kedi masanın altında.' },
  { url: g('saklanan/2'), x: 0.60, y: 0.66, r: 0.08, yer: 'Kedi saksının arkasında.' },
  { url: g('saklanan/3'), x: 0.28, y: 0.18, r: 0.09, yer: 'Kedi buzdolabının üstünde.' },
  { url: g('saklanan/4'), x: 0.54, y: 0.63, r: 0.07, yer: 'Kedi battaniyenin altında.' },
  { url: g('saklanan/5'), x: 0.69, y: 0.63, r: 0.07, yer: 'Kedi kaydırağın arkasında.' },
  { url: g('saklanan/6'), x: 0.56, y: 0.51, r: 0.09, yer: 'Kedi küvetin içinde.' },
  { url: g('saklanan/7'), x: 0.49, y: 0.52, r: 0.08, yer: 'Kedi kitapların arasında.' },
  { url: g('saklanan/8'), x: 0.43, y: 0.75, r: 0.07, yer: 'Kedi bankın altında.' },
];

// --- Sesin yeri (Gökhan Hoca: "Hangisinde A sesi var", sonra sesin yeri başta/ortada/sonda; kısa sözcükten uzuna) ---
export type Yer = 'bas' | 'orta' | 'son';
export const YERLER: Record<Yer, string> = { bas: 'Başta', orta: 'Ortada', son: 'Sonda' };
export const SES_HARFLERI = 'ANETİLOKURIMÜSÖYDZÇBGCŞPHVFJ'.split(''); // ANETİL grup sırası (constants LETTER_GROUPS); Ğ yok: kendi sesi yok, başta hiç geçmez
export const sesinYeriSoru = (harf: string) => `${harf} sesi nerede?`;
export const sesinYeriDogru = (y: Yer) => `Evet, ${YERLER[y].toLocaleLowerCase('tr-TR')}.`;

// --- İşlevsel okuma (Gökhan Hoca: resim–sözcük eşleme, çocuğun sevdiği yiyecek ve içeceklerle) ---
export const OKUMA_SORU = 'Ne yazıyor? Resmini bul.';
export const YAZI_SORU = 'Bu ne? Yazısını bul.';
// --- Ne yapıyor? (eylem tanıma). Yalnız eylemi açıkça gösteren İfade Tahtası fotoğrafları;
// boş oda, berber, kaydırak (kimse yok), dans (zıplamayla aynı fotoğraf), boyama (resim yapmaya çok benzer) çıkarıldı ---
export interface Eylem { id: string; url: string; soz: string; soru: string; dogru: string }
const ey = (no: number, soz: string, cogul = false): Eylem => {
  const fiil = soz.charAt(0).toLocaleLowerCase('tr-TR') + soz.slice(1);
  return { id: String(no), url: `/images/${no}.webp`, soz: `${soz}.`, soru: cogul ? `Kimler ${fiil.replace(/lar$/, '')}?` : `Kim ${fiil}?`, dogru: `Evet, ${fiil}.` };
};
export const EYLEMLER: Eylem[] = [
  ey(6338, 'Yemek yiyor'), ey(9108, 'Su içiyor'), ey(6342, 'Uyuyor'), ey(9100, 'Giyiniyor'), ey(8875, 'Banyo yapıyor'),
  ey(6334, 'Dişlerini fırçalıyor'), ey(9118, 'Ellerini yıkıyor'), ey(9104, 'Yürüyor'), ey(9084, 'Zıplıyor'), ey(9105, 'Tırmanıyor'),
  ey(9115, 'Yüzüyor'), ey(9123, 'Bisiklet sürüyor'), ey(9124, 'Top oynuyor'), ey(9085, 'Salıncakta sallanıyor'), ey(9121, 'Konuşuyorlar', true),
  ey(9101, 'El sallıyor'), ey(9119, 'El sıkışıyorlar', true), ey(9102, 'Paylaşıyor'), ey(9114, 'Resim yapıyor'), ey(8876, 'Şarkı söylüyor'),
  ey(9116, 'Müzik dinliyor'), ey(6341, 'Kitap okuyor'),
];

// --- Yönerge takibi: nesne ve yönelme hali (elle: ünsüz yumuşaması ve kaynaştırma harfi şaşmasın) ---
export const YONERGE_NESNELER: [string, string][] = [
  ['top', 'topa'], ['elma', 'elmaya'], ['araba', 'arabaya'], ['kalem', 'kaleme'], ['kitap', 'kitaba'], ['bardak', 'bardağa'],
  ['ayakkabı', 'ayakkabıya'], ['şapka', 'şapkaya'], ['kaşık', 'kaşığa'], ['köpek', 'köpeğe'], ['kedi', 'kediye'], ['muz', 'muza'],
  ['anahtar', 'anahtara'], ['balon', 'balona'], ['çiçek', 'çiçeğe'], ['bebek', 'bebeğe'], ['çanta', 'çantaya'], ['havuç', 'havuca'],
  ['çilek', 'çileğe'], ['portakal', 'portakala'], ['tren', 'trene'], ['uçak', 'uçağa'], ['balık', 'balığa'], ['kuş', 'kuşa'],
  ['masa', 'masaya'], ['sandalye', 'sandalyeye'], ['tabak', 'tabağa'], ['makas', 'makasa'], ['telefon', 'telefona'], ['şemsiye', 'şemsiyeye'],
  ['inek', 'ineğe'], ['at', 'ata'], ['gözlük', 'gözlüğe'], ['saat', 'saate'], ['yatak', 'yatağa'], ['tavuk', 'tavuğa'],
];
const ilkBuyuk = (s: string) => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);
export const dokunCumle = (yonelme: string) => `${ilkBuyuk(yonelme)} dokun.`;
export const onceCumle = (yonelme: string) => `Önce ${yonelme} dokun.`;
export const sonraCumle = (yonelme: string) => `Sonra ${yonelme} dokun.`;

// --- Dinle, bul: Ses Taklit'in kayıtlı sesleri (soundImitationImages) → resmi bul. Benzer sesler aynı soruda çıkmaz ---
export interface DinleSes { kelime: string; ses: string; hayvan: boolean }
const ds = (hayvan: boolean, l: string) => l.split(',').map((x) => { const [kelime, ses] = x.split('='); return { kelime: kelime.trim(), ses: ses.trim(), hayvan }; });
export const DINLE_SESLER: DinleSes[] = [
  ...ds(true, 'köpek=hav hav, kedi=miyav, koyun=meee, tavuk=gıt gıt, civciv=cik cik, inek=möö, at=dıgıdık, kurbağa=vrak, arı=vızzz, baykuş=hu hu, horoz=ü-ü-rü-üü, ördek=vak vak, eşek=a-i a-i, kurt=auuu, maymun=u-u-a-a, yılan=ssss, hindi=glu glu, domuz=oink, fare=viyk'),
  ...ds(false, 'araba=düt düt, tren=çuf çuf, uçak=vuuu, polis=nino nino, itfaiye=dida dida, helikopter=pat pat, robot=bip bop, bisiklet=çın çın, davul=güm güm, marakas=şıkır şıkır, keman=gıy gıy, çekiç=tak tak, makas=kırt kırt, telefon=alo, saat=zırrr / tik tak'),
].filter((s) => !s.ses.includes('/'));
export const dinleSoru = (s: DinleSes) => `${ilkBuyuk(s.ses)}. ${s.hayvan ? 'Bu ses kimin?' : 'Bu ses neyin?'}`;

// --- Nesneyle toplama ---
export const SAYI_ADLARI = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on'];
export const TOPLAMA_SORU = 'Hepsi kaç tane?';
export const toplamaDogru = (n: number) => `Evet, hepsi ${SAYI_ADLARI[n]} tane.`;

// --- Matematik ekleri (Gökhan Hoca 2026-11-23: çıkarma, sayı karşılaştırma, sayı–nesne eşleme) ---
const buyukHarf = (s: string) => s.replace(/^./, (c) => c.toLocaleUpperCase('tr-TR'));
export const CIKARMA_SORU = 'Bazıları gitti. Kaç tane kaldı?';
export const cikarmaDogru = (n: number) => `Evet, ${SAYI_ADLARI[n]} tane kaldı.`;
export const KAC_TANE_SORU = 'Kaç tane var?';
export const kacTaneDogru = (n: number) => `Evet, ${SAYI_ADLARI[n]} tane.`;
export const taneBulSoru = (n: number) => `${buyukHarf(SAYI_ADLARI[n])} tane olanı bul.`;
export const taneBulDogru = (n: number) => `Evet, burada ${SAYI_ADLARI[n]} tane var.`;
export const BUYUK_SORU = 'Hangi sayı daha büyük?';
export const EN_BUYUK_SORU = 'En büyük sayı hangisi?';
export const buyukDogru = (n: number) => `Evet, ${SAYI_ADLARI[n]} daha büyük.`;
export const enBuyukDogru = (n: number) => `Evet, en büyük sayı ${SAYI_ADLARI[n]}.`;

// --- Ritim Taklit, Nefes Al, Bugün Nasılım? (Müzik ve Duygular, 2026-11-29) ---
export const RITIM = { giris: 'Önce ben çalarım, sonra sen.', dinle: 'Dinle.', senCal: 'Şimdi sen çal.', dogru: 'Aferin, aynısını çaldın!', tekrar: 'Bir daha dinleyelim.' };
export const NEFES = { giris: 'Birlikte nefes alalım.', al: 'Nefes al.', ver: 'Yavaşça ver.', son: 'Aferin. Şimdi daha sakinsin.' };
export const NASILIM_SORU = 'Bugün nasıl hissediyorsun?';
export const NASILIM: { id: 'mutlu' | 'uzgun' | 'kizgin' | 'korkmus'; emoji: string; ad: string; soz: string; cevap: string }[] = [
  { id: 'mutlu', emoji: '😊', ad: 'Mutlu', soz: 'Ben mutluyum.', cevap: 'Ne güzel!' },
  { id: 'uzgun', emoji: '😢', ad: 'Üzgün', soz: 'Ben üzgünüm.', cevap: 'Üzgünsün. Birlikte nefes alalım mı?' },
  { id: 'kizgin', emoji: '😠', ad: 'Kızgın', soz: 'Ben kızgınım.', cevap: 'Kızgınsın. Birlikte nefes alalım mı?' },
  { id: 'korkmus', emoji: '😨', ad: 'Korkmuş', soz: 'Ben korkuyorum.', cevap: 'Korkuyorsun. Birlikte nefes alalım mı?' },
];

// --- Günler ve aylar ---
export const GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const GUN_DEN = ['Pazartesiden', 'Salıdan', 'Çarşambadan', 'Perşembeden', 'Cumadan', 'Cumartesiden', 'Pazardan'];
export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const AY_DEN = ['Ocaktan', 'Şubattan', 'Marttan', 'Nisandan', 'Mayıstan', 'Hazirandan', 'Temmuzdan', 'Ağustostan', 'Eylülden', 'Ekimden', 'Kasımdan', 'Aralıktan'];
const kucukHarf = (s: string) => s.toLocaleLowerCase('tr-TR');
export const gunSoru = (i: number) => `${GUN_DEN[i]} sonra hangi gün gelir?`;
export const aySoru = (i: number) => `${AY_DEN[i]} sonra hangi ay gelir?`;
export const evetAd = (ad: string) => `Evet, ${kucukHarf(ad)}.`;
export const bugunCumle = (i: number) => `Bugün ${kucukHarf(GUNLER[i])}.`;
export const buAyCumle = (i: number) => `Bu ay ${kucukHarf(AYLAR[i])}.`;
// --- Paralarımız: banknot ön yüzleri TCMB "Paralarımızı tanıyalım" afişinden (üstüne "ÖRNEKTİR" eklendi), madeni paralar aynı afişten ---
export interface Para { id: string; ad: string; url: string; kagit: boolean; kurus: number }
const pr = (id: string, ad: string, kurus: number, kagit: boolean): Para => ({ id, ad, url: g(`para/${id}`), kagit, kurus });
export const PARALAR: Para[] = [
  pr('5-tl', 'Beş lira', 500, true), pr('10-tl', 'On lira', 1000, true), pr('20-tl', 'Yirmi lira', 2000, true),
  pr('50-tl', 'Elli lira', 5000, true), pr('100-tl', 'Yüz lira', 10000, true), pr('200-tl', 'İki yüz lira', 20000, true),
  pr('kurus-5', 'Beş kuruş', 5, false), pr('kurus-10', 'On kuruş', 10, false), pr('kurus-25', 'Yirmi beş kuruş', 25, false),
  pr('kurus-50', 'Elli kuruş', 50, false), pr('lira-1', 'Bir lira', 100, false),
];
export const paraSoru = (p: Para) => `Hangisi ${kucukHarf(p.ad)}?`;
export const DAHA_COK_SORU = 'Hangisi daha çok?';
export const dahaCokDogru = (p: Para) => `Evet, ${kucukHarf(p.ad)} daha çok.`;
// --- Kediyi Yakala (dikkat, bekle-dokun; Kaan, 2026-11-10): çalıların arkasından hayvan çıkar, yalnız hedefe dokunulur ---
// Tavuk yok: resmi horozla aynı. Hedef olabilenlerin gerçek sesi var (public/audio/gercek).
export const YAKALA_HAYVANLAR = ['kedi', 'köpek', 'eşek', 'koyun', 'horoz', 'inek', 'aslan', 'ördek'];
export const YAKALA_HEDEFLER: Record<string, { belirtme: string; ses: string }> = {
  kedi: { belirtme: 'Kediyi', ses: 'kedi' }, köpek: { belirtme: 'Köpeği', ses: 'kopek' }, eşek: { belirtme: 'Eşeği', ses: 'esek' },
  horoz: { belirtme: 'Horozu', ses: 'horoz' }, inek: { belirtme: 'İneği', ses: 'inek' }, aslan: { belirtme: 'Aslanı', ses: 'aslan' },
};
export const yakalaCumle = (hedef: string) => `${YAKALA_HEDEFLER[hedef].belirtme} yakala!`;
