// Gökhan Hoca 5 Aralık 2026 ikinci liste (HOCA-5-ARALIK-2-PLANI.md): yeni içeriklerin metinleri.
// Bütün söylenecek cümleler burada; ses paketi (tools/ses/paket-hoca2.mjs) ve Hoca'ya giden PDF buradan üretilir,
// ekranlar da aynı metni okur (kayıt anahtarı = metin). Görseller sonra gelir: gorsel alanı public/images/ozel/<yol>.webp.
// Görseli olmayan rutin/öykü menüde gösterilmez (gorselVar listesi, ekranlar bağlanırken).

import { HAZIR_GORSELLER } from './hazirGorseller.ts';

export interface Adim { yazi: string; soz: string; gorsel: string }
export type RutinGrup = 'temizlik' | 'giyinme' | 'yemek' | 'ev';
export interface BeceriRutini { id: string; emoji: string; ad: string; grup: RutinGrup; adimlar: Adim[] }

export const RUTIN_GRUP_ADLARI: Record<RutinGrup, string> = { temizlik: 'Temizlik', giyinme: 'Giyinme', yemek: 'Yemek', ev: 'Ev İşleri' };

// Beceri analizi: her adım tek hareket, çocuk ağzından değil yönerge olarak ("Musluğu aç.").
// yazi kartta görünür, soz okunur. Hoca onayına gidecek (D:\projeler\Hocaya Gidecek).
// Üçüncü alan: var olan görsel (oz-bakim/… eski rutinlerden ya da aynı çocuğun başka rutindeki adımı). Yoksa oz-bakim2/<id>-<sıra> üretilir.
// Böylece 159 adımın 40'ı hazır görselle gelir; üretilecek liste HOCA-2-GORSEL-PROMPTLARI.md.
const r = (id: string, emoji: string, ad: string, grup: RutinGrup, adimlar: [string, string?, string?][]): BeceriRutini => ({
  id, emoji, ad, grup,
  adimlar: adimlar.map(([yazi, soz, gorsel], i) => ({ yazi, soz: soz ?? `${yazi}.`, gorsel: gorsel ?? `oz-bakim2/${id}-${i + 1}` })),
});
const E = (g: string): [undefined, string] => [undefined, `oz-bakim/${g}`]; // eski rutin görseli
const Y = (g: string): [undefined, string] => [undefined, `oz-bakim2/${g}`]; // yeni rutinlerden ortak görsel

export const BECERI_RUTINLERI: BeceriRutini[] = [
  // --- Temizlik ---
  r('el', '🧼', 'El Yıkama', 'temizlik', [
    ['Kollarını sıva'], ['Musluğu aç'], ['Ellerini ıslat'], ['Sabunu al'], ['Ellerini köpürt'], ['Sabunu yerine koy'],
    ['Avuçlarını ovala'], ['Ellerinin üstünü ovala'], ['Parmak aralarını ovala'], ['Ellerini durula'], ['Musluğu kapat'],
    ['Ellerini kurula', 'Ellerini havluyla kurula.'], ['Havluyu as'],
  ]),
  r('yuz', '💧', 'Yüz Yıkama', 'temizlik', [
    ['Kollarını sıva'], ['Musluğu aç', ...E('yuz-1')], ['Avucuna su doldur', ...E('yuz-2')], ['Gözlerini kapat'], ['Yüzünü yıka', ...E('yuz-3')],
    ['Musluğu kapat', ...E('yuz-4')], ['Havluyu al'], ['Yüzünü kurula', ...E('yuz-5')], ['Havluyu as'],
  ]),
  r('dis', '🪥', 'Diş Fırçalama', 'temizlik', [
    ['Fırçanı ve macununu al', ...E('dis-1')], ['Macunun kapağını aç'], ['Fırçaya bezelye kadar macun sür', ...E('dis-2')], ['Kapağı kapat'],
    ['Ön dişlerini fırçala', ...E('dis-3')], ['Sağdaki dişlerini fırçala'], ['Soldaki dişlerini fırçala'], ['Dişlerinin üstünü fırçala'],
    ['Ağzını çalkala', 'Ağzına su al, çalkala.', 'oz-bakim/dis-4'], ['Suyu tükür'], ['Fırçanı yıka'],
    // Hoca 5 Aralık akşam (banyo notu): suyu kapatma adımı; sonraki görsel adları kaymasın
    ['Musluğu kapat', ...Y('dis-musluk')], ['Fırçanı yerine koy', ...Y('dis-12')], ['Ağzını kurula', ...Y('dis-13')],
  ]),
  r('burun', '🤧', 'Burun Temizleme', 'temizlik', [
    ['Mendil al', 'Bir mendil al.', 'oz-bakim/burun-1'], ['Mendili aç'], ['Mendili burnuna tut', ...E('burun-2')], ['Burnunu hafifçe üfle'],
    ['Burnunu sil', ...E('burun-3')], ['Mendili katla'], ['Mendili çöpe at', ...E('burun-4')], ['Ellerini yıka', ...E('burun-5')],
  ]),
  r('sac', '💇', 'Saç Tarama', 'temizlik', [
    ['Tarağını al', ...E('sac-1')], ['Aynanın karşısına geç', ...E('sac-2')], ['Önden arkaya tara', ...E('sac-3')], ['Sağ yanını tara'],
    ['Sol yanını tara'], ['Arkasını tara'], ['Aynaya bak', ...E('sac-5')], ['Tarağı yerine koy', ...E('sac-4')],
  ]),
  r('banyo', '🛁', 'Banyo', 'temizlik', [
    ['Havlunu hazırla'], ['Kıyafetlerini çıkar'], ['Kirlileri sepete at'], ['Suyu yetişkin ayarlar', 'Suyun sıcaklığını yetişkin ayarlar.'],
    ['Vücudunu ıslat'], ['Saçına şampuan sür'], ['Saçını ovala'], ['Saçını durula'], ['Vücudunu sabunla'], ['Vücudunu durula'],
    // Hoca 5 Aralık akşam: "suyu kapat ve banyodan çık kısmı yok"; sonraki adımların görsel adları değişmesin
    ['Suyu kapat', ...Y('banyo-su-kapat')], ['Havluya sarın', ...Y('banyo-11')],
    ['Banyodan çık', 'Yavaşça banyodan çık.', 'oz-bakim2/banyo-cik'], ['Kurulan', ...Y('banyo-12')], ['Temiz kıyafetlerini giy', ...Y('banyo-13')],
  ]),
  // --- Giyinme ---
  r('tisort', '👕', 'Tişört Giyme', 'giyinme', [
    ['Tişörtünü al', ...E('tisort-1')], ['Etiketi bul', 'Etiketi bul. Etiket arkada olsun.'], ['Tişörtü altından tut'], ['Başını sok', ...E('tisort-2')],
    ['Bir kolunu sok', ...E('tisort-3')], ['Öbür kolunu sok', ...E('tisort-4')], ['Tişörtünü aşağı çek', ...E('tisort-5')], ['Aynaya bak'],
  ]),
  r('pantolon', '👖', 'Pantolon Giyme', 'giyinme', [
    ['Pantolonunu al'], ['Otur'], ['Önünü bul', 'Pantolonun önünü bul.'], ['Belinden tut'], ['Bir ayağını sok'],
    ['Öbür ayağını sok'], ['Ayağa kalk'], ['Beline kadar çek', 'Pantolonunu beline kadar çek.'], ['Belini düzelt'],
  ]),
  r('corap', '🧦', 'Çorap Giyme', 'giyinme', [
    ['Çorabını al'], ['Otur'], ['Topuğu bul', 'Topuğu bul. Topuk aşağıda olsun.'], ['Çorabın ağzını aç', 'İki elinle çorabın ağzını aç.'],
    ['Parmaklarını sok', 'Ayak parmaklarını sok.'], ['Topuğa kadar çek'], ['Yukarı çek', 'Çorabını yukarı çek.'], ['Öbür çorabını giy'],
  ]),
  r('ayakkabi', '👟', 'Ayakkabı Giyme', 'giyinme', [
    ['Ayakkabılarını al', ...E('ayakkabi-1')], ['Otur', ...E('ayakkabi-2')], ['Doğru yana koy', 'Ayakkabıları doğru yana koy.'], ['Cırt cırtı aç'],
    ['Ayağını sok', 'Ayağını ayakkabıya sok.', 'oz-bakim/ayakkabi-3'], ['Topuğunu yerleştir'], ['Cırt cırtı kapat', ...E('ayakkabi-4')],
    ['Öbür ayağını giy'], ['Ayağa kalk', ...E('ayakkabi-5')],
  ]),
  r('mont', '🧥', 'Mont Giyme', 'giyinme', [
    ['Montunu al'], ['Yakasından tut'], ['Bir kolunu sok'], ['Montu arkandan dolaştır'], ['Öbür kolunu sok'],
    ['Omuzlarına yerleştir', 'Montu omuzlarına yerleştir.'], ['Önünü kapat'],
  ]),
  r('dugme', '🔘', 'Düğme İlikleme', 'giyinme', [
    ['En alttaki düğmeyi bul'], ['Karşısındaki iliği bul'], ['İliği aç', 'İliği bir elinle aç.'], ['Düğmeyi yarıya kadar sok'],
    ['Düğmeyi çek', 'Öbür elinle düğmeyi çek.'], ['Sıradaki düğmeye geç'],
  ]),
  r('fermuar', '🤐', 'Fermuar Çekme', 'giyinme', [
    ['Fermuarın iki ucunu bul'], ['Ucu kızağa sok', 'Alttaki ucu kızağa sok.'], ['Altından tut', 'Fermuarı altından tut.'],
    ['Çekeceği tut', 'Öbür elinle çekeceği tut.'], ['Yukarı çek'], ['Yakana kadar çek'],
  ]),
  // Hoca 14 Kasım (Düğümlü/Çözük): bağcık bağlama öz bakıma. Tek ilmek yöntemi (bir ilmek, öteki dolaşır, delikten geçer).
  r('bagcik', '🎀', 'Bağcık Bağlama', 'giyinme', [
    ['Ayakkabını giy', 'Ayakkabını giy, otur.'], ['İki bağcığı tut', 'İki bağcığın ucunu tut.'], ['Bağcıkları çaprazla', 'Bağcıkları çaprazla. Çarpı yap.'],
    ['Birini alttan geçir', 'Üstteki bağcığı alttan geçir.'], ['İki ucu çek', 'İki ucu çek, sık.'], ['Bir ilmek yap', 'Bir bağcıkla ilmek yap.'],
    ['Ötekini dolaştır', 'Öteki bağcığı ilmeğin etrafından dolaştır.'], ['Delikten geçir', 'Bağcığı aradaki delikten geçir.'],
    ['İki ilmeği çek', 'İki ilmeği tut, sıkıca çek.'],
  ]),
  r('giyinme', '🎒', 'Dışarı Çıkmaya Hazırlan', 'giyinme', [
    ['Eşyalarını hazırla', 'Dışarı çıkıyoruz. Eşyalarını hazırla.', 'oz-bakim/giyinme-1'], ['Ayakkabını giy', 'Ayakkabılarını giy.', 'oz-bakim/giyinme-2'],
    ['Montunu giy', 'Montunu giy, fermuarını çek.', 'oz-bakim/giyinme-3'], ['Bereni tak', ...E('giyinme-4')], ['Çantanı tak', 'Çantanı tak. Hazırsın!', 'oz-bakim/giyinme-5'],
  ]),
  // --- Yemek ---
  r('kasik', '🥄', 'Kaşıkla Yemek', 'yemek', [
    ['Ellerini yıka'], ['Masaya otur'], ['Kaşığını al'], ['Kaşığı doğru tut'], ['Yemeği kaşığa al'], ['Kaşığı ağzına götür'],
    ['Yavaş çiğne'], ['Yut'], ['Ağzını peçeteyle sil'], ['Kaşığı tabağa bırak'],
  ]),
  // Çatal ve sofra aynı çocukla: ortak adımlar Kaşıkla Yemek'in görselini kullanır
  r('catal', '🍴', 'Çatalla Yemek', 'yemek', [
    ['Ellerini yıka', ...Y('kasik-1')], ['Masaya otur', ...Y('kasik-2')], ['Çatalını al'], ['Çatalı doğru tut'], ['Yemeğe batır', 'Çatalı yemeğe batır.'],
    ['Çatalı ağzına götür'], ['Yavaş çiğne', ...Y('kasik-7')], ['Yut', ...Y('kasik-8')], ['Ağzını peçeteyle sil', ...Y('kasik-9')], ['Çatalı tabağa bırak'],
  ]),
  r('sofra', '🍽️', 'Sofra Kurma', 'yemek', [
    ['Ellerini yıka', ...Y('kasik-1')], ['Örtüyü ser'], ['Tabakları koy', 'Herkese bir tabak koy.'], ['Kaşıkları koy', 'Kaşığı tabağın sağına koy.'],
    ['Çatalları koy', 'Çatalı tabağın soluna koy.'], ['Bardakları koy'], ['Peçeteleri koy'], ['Ekmeği ortaya koy'], ['Sandalyeleri yerleştir'],
  ]),
  // --- Ev işleri ---
  r('yatak', '🛏️', 'Yatak Toplama', 'ev', [
    ['Yastığı kenara koy'], ['Çarşafı düzelt'], ['Yorganı tut'], ['Yorganı yukarı çek'], ['Yorganı düzelt'],
    ['Yastığı yerine koy'], ['Pijamanı katla'], ['Pijamanı yastığın altına koy'],
  ]),
];
export const RUTIN_BITTI = 'Aferin! Hepsini yaptın.';

// --- Öyküler (birinci ağızdan, Carol Gray tarzı); sayfa yazısı okunur ---
export interface YeniOyku { id: string; emoji: string; ad: string; sayfalar: { yazi: string; gorsel: string }[] }
const o = (id: string, klasor: string, emoji: string, ad: string, yazilar: string[]): YeniOyku => ({
  id, emoji, ad, sayfalar: yazilar.map((yazi, i) => ({ yazi, gorsel: `${klasor}/${id}-${i + 1}` })),
});

export const GUVENLIK_OYKULERI: YeniOyku[] = [
  o('kaybolma', 'guvenlik', '🧭', 'Kaybolursam', [
    'Markette annemi göremiyorum.',
    'Önce dururum. Koşmam.',
    'Çevreme bakarım.',
    'Yardımcı birini bulurum: market görevlisi, polis ya da çocuklu bir anne.',
    'Ona "Annemi kaybettim." derim.',
    'Annem gelene kadar orada beklerim.',
  ]),
  o('yol', 'guvenlik', '🚦', 'Yoldan Geçerim', [
    'Annemle yürüyoruz. Karşıya geçeceğiz.',
    'Kaldırımın kenarında dururum.',
    'Annemin elini tutarım.',
    'Işığa bakarım. Kırmızı yanıyor, bekleriz.',
    'Yeşil yandı. Sağa ve sola bakarız.',
    'Elimi bırakmadan karşıya geçeriz.',
  ]),
  o('yabanci', 'guvenlik', '🙅', 'Tanımadığım Biri', [
    'Parktayım. Tanımadığım biri yanıma geldi.',
    'Bana "Gel, sana şeker vereyim." dedi.',
    'Tanımadığım birinin yanına gitmem.',
    '"Hayır!" derim.',
    'Hemen anneme koşarım.',
    'Anneme olanları anlatırım.',
  ]),
  o('yardim', 'guvenlik', '🆘', 'Yardım İstesem', [
    'Arkadaşım düştü. Kalkamıyor.',
    'Bir yetişkin bulurum.',
    '"Yardım edin!" derim.',
    "Gerekirse yetişkin 112'yi arar.",
    'Yardım gelene kadar arkadaşımın yanında beklerim.',
  ]),
  o('vucut', 'guvenlik', '🛡️', 'Vücudum Benim', [
    'Vücudum benim.',
    'Mayomun kapattığı yerler özeldir.',
    'Özel yerlerime kimse dokunamaz.',
    'Biri dokunmak isterse "Hayır!" derim.',
    'Hemen anneme ya da öğretmenime söylerim.',
    'Doktor bakacaksa annem yanımda olur.',
  ]),
];

export const DOGUM_GUNU: YeniOyku = o('dogum', 'sosyal-oyku', '🎂', 'Doğum Günü', [
  'Bugün arkadaşımın doğum günü.',
  'Hediyemi alıp partiye giderim.',
  'Arkadaşıma "İyi ki doğdun!" derim ve hediyemi veririm.',
  'Hep birlikte doğum günü şarkısı söyleriz.',
  'Mumları arkadaşım üfler. Sıra onda.',
  'Pastadan bir dilim yerim.',
  'Giderken "Teşekkür ederim." derim.',
]);

// Hoca (WhatsApp, Aralık): toplu taşıma öyküsü. Görselleri gelince Sosyal Öyküler'de görünür.
export const TOPLU_TASIMA: YeniOyku = o('otobus', 'sosyal-oyku', '🚌', 'Otobüse Biniyorum', [
  'Annemle otobüse bineceğiz.',
  'Durakta otobüsü beklerim.',
  'Otobüs gelince sırayla binerim.',
  'Annem kartı okutur.',
  'Boş bir yere otururum.',
  'Yolculukta sessiz otururum.',
  'Durağa gelince düğmeye basar, ineriz.',
]);

// Vücut haritasında özel bölgeye dokununca (İfade Tahtası › Neresi ağrıyor)
export const OZEL_BOLGE = { soz: 'Burası özel. Hayır, dokunma!', oyku: 'Vücudum Benim öyküsünü okuyalım mı?' };
// Vücut haritasının yeni zemini (çizilmiş çocuk, önden, mayolu); dokunma bölgeleri görünmez katman
export const VUCUT_HARITA_GORSEL = { kiz: 'guvenlik/vucut-kiz', erkek: 'guvenlik/vucut-erkek' };

// Kaybolursam sonundaki sahne: kalabalık markette kimden yardım istenir
export const KAYBOLMA_OYUN = {
  gorsel: 'guvenlik/kaybolma-sahne', // soldan sağa 6 kişi: görevli, genç, polis, adam, çocuklu anne, kadın (prompt dosyasında)
  soru: 'Kimden yardım istersin?',
  dogru: { gorevli: 'Evet, market görevlisi yardım eder.', polis: 'Evet, polis yardım eder.', anne: 'Evet, çocuklu anne yardım eder.' },
  tekrar: 'Tekrar bak.',
};

// --- Bu Tehlikeli mi? (yanlışta ceza sesi yok, yalnız "Tekrar bak.") ---
export const TEHLIKE_SORU = 'Hangisi tehlikeli?';
export const TEHLIKELILER: { kelime: string; dogru: string }[] = [
  { kelime: 'ocak', dogru: 'Evet, ocak sıcak. Dokunmam.' },
  { kelime: 'priz', dogru: 'Evet, priz tehlikeli. Dokunmam.' },
  { kelime: 'makas', dogru: 'Evet, makas keskin. Dikkat ederim.' },
  { kelime: 'bıçak', dogru: 'Evet, bıçak keskin. Dokunmam.' },
  { kelime: 'ütü', dogru: 'Evet, ütü sıcak. Dokunmam.' },
  { kelime: 'çaydanlık', dogru: 'Evet, çaydanlık sıcak. Dokunmam.' },
  { kelime: 'balkon', dogru: 'Evet, balkon kenarı tehlikeli. Yetişkinsiz çıkmam.' },
  // Hoca 5 Aralık akşam: suya kaçma otizmde bilinen risk; açık pencere; sıcak çorba ve çay
  { kelime: 'havuz', dogru: 'Evet, havuz tehlikeli. Yetişkinsiz yaklaşmam.' },
  { kelime: 'deniz', dogru: 'Evet, deniz tehlikeli. Yetişkinsiz yaklaşmam.' },
  { kelime: 'açık pencere', dogru: 'Evet, açık pencere tehlikeli. Uzak dururum.' },
  { kelime: 'sıcak çorba', dogru: 'Evet, çorba sıcak. Dikkat ederim.' },
  { kelime: 'sıcak çay', dogru: 'Evet, çay sıcak. Dokunmam.' },
  { kelime: 'ilaç', dogru: 'Evet, ilacı yalnız yetişkin verir.' },
  { kelime: 'kibrit', dogru: 'Evet, kibritle oynamam.' },
  { kelime: 'deterjan', dogru: 'Evet, deterjan içilmez.' },
];
export const TEHLIKE_TEKRAR = 'Tekrar bak.';

// --- Bilgilerim (bilgiyi ebeveyn girer, öğretmen kilidiyle; özel adlar cihaz sesiyle okunur) ---
export const BILGI_SORULARI = {
  ad: 'Adın ne?', soyad: 'Soyadın ne?', yas: 'Kaç yaşındasın?', anne: 'Annenin adı ne?', baba: 'Babanın adı ne?',
  telefon: 'Telefon numaran kaç?', tusla: 'Numarayı tuşla.', dogru: 'Evet, doğru!', tekrar: 'Bir daha deneyelim.',
};

// --- Duygu stratejileri (Bugün Nasılım?'dan sonra) ---
export const STRATEJI_SORU = 'Ne yapmak istersin?';
export const STRATEJILER: { id: string; emoji: string; ad: string; soz: string }[] = [
  { id: 'nefes', emoji: '🎈', ad: 'Nefes al', soz: 'Nefes almak istiyorum.' },
  { id: 'saril', emoji: '🤗', ad: 'Sarıl', soz: 'Sarılmak istiyorum.' },
  { id: 'kose', emoji: '🛋️', ad: 'Sessiz köşe', soz: 'Sessiz köşeye gitmek istiyorum.' },
  { id: 'yardim', emoji: '🙋', ad: 'Yardım iste', soz: 'Yardım istiyorum.' },
  { id: 'su', emoji: '🥤', ad: 'Su iç', soz: 'Su içmek istiyorum.' },
  { id: 'mola', emoji: '⏸️', ad: 'Mola ver', soz: 'Mola istiyorum.' },
];

// --- Beni Taklit Et (Konuşma ve Anlama'nın ilk öğesi) ---
export const TAKLIT = { giris: 'Beni taklit et.', aferin: 'Aferin, yaptın!', birlikte: 'Haydi, birlikte yapalım.' };
// Düzey 3 (iki hareket art arda) yeni görsel istemez: düzey 1'in iki görseli sırayla gösterilir (gorsel, sonra ikinci).
export const TAKLIT_HAREKETLER: { id: string; duzey: 1 | 2 | 3; soz: string; gorsel: string; ikinci?: string }[] = [
  ...([
    ['alkis', 'Alkışla!'], ['salla', 'El salla!'], ['zipla', 'Zıpla!'], ['kollar', 'Kollarını kaldır!'], ['bas', 'Başına dokun!'],
    ['burun', 'Burnuna dokun!'], ['opucuk', 'Öpücük gönder!'], ['ayak', 'Ayağını yere vur!'], ['don', 'Kendi etrafında dön!'],
    ['otur', 'Otur!'], ['kalk', 'Ayağa kalk!'], ['cak', 'Çak bir beşlik!'],
  ] as const).map(([id, soz]) => ({ id, duzey: 1 as const, soz, gorsel: `taklit/${id}` })),
  ...([
    ['bardak', 'Bardaktan su iç!'], ['top', 'Topu at!'], ['telefon', 'Telefonla konuş!'], ['tarak', 'Saçını tara!'], ['kasik', 'Kaşıkla ye!'],
  ] as const).map(([id, soz]) => ({ id, duzey: 2 as const, soz, gorsel: `taklit/${id}` })),
  ...([
    ['alkis-zipla', 'Önce alkışla, sonra zıpla!'], ['salla-don', 'Önce el salla, sonra dön!'], ['bas-burun', 'Önce başına, sonra burnuna dokun!'],
    ['kalk-kollar', 'Önce ayağa kalk, sonra kollarını kaldır!'],
  ] as const).map(([id, soz]) => { const [a, b] = id.split('-'); return { id, duzey: 3 as const, soz, gorsel: `taklit/${a}`, ikinci: `taklit/${b}` }; }),
];

// --- Diğer kısa cümleler ---
export const SERBEST_CIZIM = { giris: 'Ne istersen çiz.', bitti: 'Çok güzel olmuş!' };
export const PROGRAM_SURE = { doldu: 'Süre doldu.' };
export const DOKUN_TASI = 'Önce resme dokun, sonra yerine dokun.';

// --- Mola Köşesi (Hoca 5 Aralık 14:24–14:26): süre, bitiş uyarısı, nefes çeşitleri, sakin sesler, duyguya göre mola ---
export const MOLA = { birDakika: 'Bir dakika kaldı.', bitti: 'Mola bitti. Şimdi çalışma zamanı.' };
export type NefesTuru = 'balon' | 'mum' | 'cicek' | 'kare';
// al/ver/tut/bekle: her nefeste söylenir; kare nefeste dört evre (al, tut, ver, bekle) dörder saniye
export const NEFES_TURLERI: { id: NefesTuru; emoji: string; ad: string; giris: string; al: string; ver: string; tut?: string; bekle?: string }[] = [
  { id: 'balon', emoji: '🎈', ad: 'Balon', giris: 'Birlikte nefes alalım.', al: 'Nefes al.', ver: 'Yavaşça ver.' },
  { id: 'mum', emoji: '🎂', ad: 'Mum Üfle', giris: 'Pastadaki mumları söndürelim.', al: 'Derin nefes al.', ver: 'Mumu üfle.' },
  { id: 'cicek', emoji: '🌸', ad: 'Çiçek Kokla', giris: 'Çiçeği koklayalım.', al: 'Çiçeği kokla.', ver: 'Yavaşça ver.' },
  { id: 'kare', emoji: '🟦', ad: 'Kare Nefes', giris: 'Kare nefes yapalım.', al: 'Nefes al.', tut: 'Tut.', ver: 'Yavaşça ver.', bekle: 'Bekle.' },
];
export const SAKIN_SES_GIRIS = 'Gözlerini kapat, dinle.';
export type SakinSesId = 'yagmur' | 'deniz' | 'ruzgar' | 'ates' | 'kutu' | 'ugultu';
export const SAKIN_SESLER: { id: SakinSesId; emoji: string; ad: string; soz: string }[] = [
  { id: 'yagmur', emoji: '🌧️', ad: 'Yağmur', soz: 'Yağmur sesi.' },
  { id: 'deniz', emoji: '🌊', ad: 'Deniz', soz: 'Deniz sesi.' },
  { id: 'ruzgar', emoji: '🍃', ad: 'Rüzgâr', soz: 'Rüzgâr sesi.' },
  { id: 'ates', emoji: '🔥', ad: 'Şömine', soz: 'Şömine sesi.' },
  { id: 'kutu', emoji: '🎶', ad: 'Müzik Kutusu', soz: 'Müzik kutusu.' },
  { id: 'ugultu', emoji: '🌙', ad: 'Uğultu', soz: 'Sakin bir uğultu.' },
];
// Duyguma Göre Mola: her duyguda önerilen molalar; öğrencinin önceki seçimleri öne geçer ("her öğrenci aynı şekilde rahatlamaz")
export const MOLA_DUYGU_SORU = 'Şimdi nasıl hissediyorsun?';
export const MOLA_SECIM_SORU = 'Sana ne iyi gelir?';
export type MolaDuyguId = 'kizgin' | 'uzgun' | 'korkmus' | 'yorgun' | 'hareketli';
export type MolaSecimId = 'nefes' | 'sesler' | 'baloncuk' | 'koyun' | 'piyano' | 'cizim' | 'saril' | 'kose' | 'yardim' | 'su';
export const MOLA_DUYGULAR: { id: MolaDuyguId; emoji: string; ad: string; soz: string; yuz?: string; oneri: MolaSecimId[] }[] = [
  { id: 'kizgin', emoji: '😠', ad: 'Kızgın', soz: 'Ben kızgınım.', yuz: 'kızgın', oneri: ['nefes', 'baloncuk', 'koyun', 'kose'] },
  { id: 'uzgun', emoji: '😢', ad: 'Üzgün', soz: 'Ben üzgünüm.', yuz: 'üzgün', oneri: ['saril', 'sesler', 'cizim', 'nefes'] },
  { id: 'korkmus', emoji: '😨', ad: 'Korkmuş', soz: 'Ben korkuyorum.', yuz: 'korkmuş', oneri: ['saril', 'nefes', 'sesler', 'yardim'] },
  { id: 'yorgun', emoji: '🥱', ad: 'Yorgun', soz: 'Ben yorgunum.', oneri: ['sesler', 'su', 'nefes', 'kose'] },
  { id: 'hareketli', emoji: '🤸', ad: 'Hareketli', soz: 'Yerimde duramıyorum.', oneri: ['nefes', 'baloncuk', 'piyano', 'koyun'] },
];
// ekran: Mola Köşesi içinde açılır; oge: menü öğesi anahtarı (oyun açılır); ikisi de yoksa "Öğretmenine göster" kartı
export const MOLA_SECIMLER: { id: MolaSecimId; emoji: string; ad: string; soz: string; ekran?: 'nefes' | 'sesler'; oge?: string }[] = [
  { id: 'nefes', emoji: '🎈', ad: 'Nefes al', soz: 'Nefes alalım.', ekran: 'nefes' },
  { id: 'sesler', emoji: '🌧️', ad: 'Sakin sesler', soz: 'Sakin sesler dinleyelim.', ekran: 'sesler' },
  { id: 'baloncuk', emoji: '🫧', ad: 'Baloncuk', soz: 'Baloncuk patlatalım.', oge: 'oyun:bubblePop' },
  { id: 'koyun', emoji: '🐑', ad: 'Koyun', soz: 'Koyunla oynayalım.', oge: 'oyun:sheepShearing' },
  { id: 'piyano', emoji: '🎹', ad: 'Piyano', soz: 'Piyano çalalım.', oge: 'oyun:musicTouch' },
  { id: 'cizim', emoji: '🖍️', ad: 'Resim çiz', soz: 'Resim çizelim.', oge: 'ekran:serbestCizim' },
  { id: 'saril', emoji: '🤗', ad: 'Sarıl', soz: 'Sarılmak istiyorum.' },
  { id: 'kose', emoji: '🛋️', ad: 'Sessiz köşe', soz: 'Sessiz köşeye gitmek istiyorum.' },
  { id: 'yardim', emoji: '🙋', ad: 'Yardım iste', soz: 'Yardım istiyorum.' },
  { id: 'su', emoji: '🥤', ad: 'Su iç', soz: 'Su içmek istiyorum.' },
];

// --- Ritim Taklit çeşitleri (Hoca 5 Aralık 14:22: elle ritim, marakasla…) ---
export type RitimCalgi = 'davul' | 'alkis' | 'marakas' | 'tef' | 'zil';
export const RITIM_CALGILAR: { id: RitimCalgi; emoji: string; ad: string; giris: string; senCal: string }[] = [
  { id: 'davul', emoji: '🥁', ad: 'Davul', giris: 'Davulla ritim yapalım.', senCal: 'Şimdi sen çal.' },
  { id: 'alkis', emoji: '👏', ad: 'Ellerimle', giris: 'Ellerinle ritim yapalım.', senCal: 'Şimdi sen el çırp.' },
  { id: 'marakas', emoji: '🪇', ad: 'Marakas', giris: 'Marakasla ritim yapalım.', senCal: 'Şimdi sen salla.' },
  { id: 'tef', emoji: '🪘', ad: 'Tef', giris: 'Tefle ritim yapalım.', senCal: 'Şimdi sen çal.' },
  { id: 'zil', emoji: '🔔', ad: 'Zil', giris: 'Zille ritim yapalım.', senCal: 'Şimdi sen çal.' },
];
export const RITIM_HIZ = { yavas: 'Yavaş çalalım.', hizli: 'Şimdi hızlı çalalım.' };

// --- Onun Aklından Ne Geçiyor? (zihin kuramı; 2026-12-06 Antep'ten arayan kurum önerdi, Kaan "tamam") ---
// Kolaydan zora: ne görüyor → kim biliyor → isteğe göre duygu → yanlış inanç → inanca göre duygu.
// Hep aynı iki çocuk: Can (oğlan) ve Elif (kız). Kısa öykü + tek soru; yanlışta ceza yok, ipucu sorusu okunur.
// Görseller: zihin/<id>-1..n (sayfalar), zihin/<id>-<secenek> (resimli seçenekler). Duygu seçenekleri yüz emojisi.
export interface ZihinSecenek { id: string; ad: string; gorsel?: string; emoji?: string }
export interface ZihinSoru { soru: string; secenekler: ZihinSecenek[]; dogruId: string; dogru: string; ipucu: string }
export interface ZihinOyku extends ZihinSoru {
  id: string; emoji: string; ad: string; duzey: string; sayfalar: { yazi: string; gorsel: string }[];
  /** ana sorudan önce / sonra sorulanlar (Şenda Hoca kitabı 1A–1C: gerçekte nerede, en son nerede, gördü mü…) */
  once?: ZihinSoru[]; sonra?: ZihinSoru[];
}
const zs = (id: string, ad: string): ZihinSecenek => ({ id, ad });
const ZD = { mutlu: { id: 'mutlu', ad: 'Mutlu', emoji: '😊' }, uzgun: { id: 'uzgun', ad: 'Üzgün', emoji: '😢' } };
const zo = (id: string, emoji: string, ad: string, duzey: string, yazilar: string[], soru: string, secenekler: ZihinSecenek[], dogruId: string, dogru: string, ipucu: string): ZihinOyku => ({
  id, emoji, ad, duzey, soru, dogruId, dogru, ipucu,
  sayfalar: yazilar.map((yazi, i) => ({ yazi, gorsel: `zihin/${id}-${i + 1}` })),
  secenekler: secenekler.map((s) => (s.emoji ? s : { ...s, gorsel: `zihin/${id}-${s.id}` })),
});
export const ZIHIN_DUZEYLER = ['Ne görüyor?', 'Kim biliyor?', 'Ne istiyor?', 'Ne sanıyor?'];
export const ZIHIN_OYKULERI: ZihinOyku[] = [
  zo('kart', '👀', 'Ne Görüyor?', 'Ne görüyor?', [
    'Can ile Elif masada karşı karşıya oturuyor.',
    "Can bir kart tutuyor. Can'a bakan yüzde kedi var.",
    "Elif'e bakan yüzde köpek var.",
  ], 'Elif ne görüyor?', [zs('kedi', 'Kedi'), zs('kopek', 'Köpek')], 'kopek',
  'Evet, Elif köpeği görüyor. Can ise kediyi görüyor.', 'Elif kartın hangi yüzüne bakıyor?'),
  zo('agac', '🌳', 'Kedi Nerede?', 'Ne görüyor?', [
    'Elif bahçede kedisini arıyor.',
    'Kedi ağacın arkasına saklandı.',
    'Elif ağacın önünde duruyor.',
  ], 'Elif kediyi görüyor mu?', [{ id: 'goruyor', ad: 'Görüyor', emoji: '👀' }, { id: 'gormuyor', ad: 'Görmüyor', emoji: '🙈' }], 'gormuyor',
  'Evet, Elif kediyi görmüyor. Ağaç önünü kapatıyor.', 'Kedi nereye saklandı?'),
  zo('kutu', '📦', 'Kutuda Ne Var?', 'Kim biliyor?', [
    'Masada kapalı bir kutu var.',
    'Can kutuyu açıp içine baktı. İçinde top var.',
    'Elif kutunun içine bakmadı.',
  ], 'Kutuda ne olduğunu kim biliyor?', [zs('can', 'Can'), zs('elif', 'Elif')], 'can',
  'Evet, Can biliyor. Çünkü kutunun içine baktı.', 'Kutunun içine kim baktı?'),
  zo('dondurma', '🍦', 'Dondurma', 'Ne istiyor?', [
    'Elif çilekli dondurma istiyor.',
    'Babası ona çilekli dondurma aldı.',
  ], 'Elif nasıl hisseder?', [ZD.mutlu, ZD.uzgun], 'mutlu',
  'Evet, Elif mutlu. Çünkü istediğini aldı.', 'Elif istediğini aldı mı?'),
  zo('hediye', '🎁', 'Hediye', 'Ne istiyor?', [
    'Can doğum gününde top istiyor.',
    'Can hediyesini açıyor. İçinden çorap çıkıyor.',
  ], 'Can nasıl hisseder?', [ZD.mutlu, ZD.uzgun], 'uzgun',
  'Evet, Can biraz üzgün. Çünkü top istiyordu. Yine de teşekkür eder.', 'Can istediğini aldı mı?'),
  zo('havuc', '🥕', 'Herkes Farklı Sever', 'Ne istiyor?', [
    'Can havuç sevmez.',
    'Elif havuç sever.',
    "Annesi Elif'e havuç verdi.",
  ], 'Elif nasıl hisseder?', [ZD.mutlu, ZD.uzgun], 'mutlu',
  'Evet, Elif mutlu. Can havuç sevmez ama Elif sever.', 'Elif havuç sever mi?'),
  zo('top', '⚽', 'Top Nerede?', 'Ne sanıyor?', [
    'Can topunu sepete koydu.',
    'Can dışarı çıktı.',
    'Elif topu sepetten alıp kutuya koydu.',
    'Can geri geldi. Topuyla oynamak istiyor.',
  ], 'Can topu nerede arar?', [zs('sepet', 'Sepette'), zs('kutu', 'Kutuda')], 'sepet',
  'Evet, Can sepete bakar. Çünkü topun kutuya taşındığını görmedi.', 'Can topu nereye koymuştu?'),
  // Şenda Hoca kitabı 1C (Değişen Çanta)
  zo('canta', '🎒', 'Çanta Nerede?', 'Ne sanıyor?', [
    'Can beslenme çantasını yeşil sandalyenin altına koydu.',
    'Can ellerini yıkamaya gitti.',
    'O sırada annesi çantayı alıp dolaba koydu.',
    'Can geri geldi. Karnı acıktı.',
  ], 'Can çantasını almak için önce nereye bakar?', [zs('sandalye', 'Sandalyenin altına'), zs('dolap', 'Dolaba')], 'sandalye',
  'Evet, Can önce sandalyenin altına bakar. Çünkü annesinin çantayı taşıdığını görmedi.', 'Can çantasını nereye koymuştu?'),
  zo('boya', '🖍️', 'Boya Kutusu', 'Ne sanıyor?', [
    'Masada bir boya kutusu var.',
    'Elif kutuyu açtı. İçinden boya değil, şeker çıktı!',
    'Elif kutuyu kapattı. Sonra Can odaya geldi.',
  ], 'Can kutuda ne var sanır?', [zs('boya', 'Boya'), zs('seker', 'Şeker')], 'boya',
  'Evet, Can boya var sanır. Çünkü kutunun içine bakmadı.', 'Can kutunun içine baktı mı?'),
  zo('kurabiye', '🍪', 'Kurabiye Kutusu', 'Ne sanıyor?', [
    'Can kurabiyeyi çok sever.',
    'Kutudaki kurabiyeler bitti. Kutu boş. Can bunu görmedi.',
    'Can kurabiye kutusunu görüyor. Kutu kapalı.',
  ], 'Can şimdi nasıl hisseder?', [ZD.mutlu, ZD.uzgun], 'mutlu',
  'Evet, Can mutlu. Çünkü kutuda kurabiye var sanıyor.', 'Can kutunun boş olduğunu biliyor mu?'),
];
// Şenda Hoca kitabı 1A–1C: yanlış inanç öykülerine kontrol soruları (gerçek durum, hatırlama, gördü mü) ve sonuç sorusu
const ZE = { id: 'evet', ad: 'Evet', emoji: '✅' }, ZH = { id: 'hayir', ad: 'Hayır', emoji: '❌' };
const zihinEk = (id: string, ek: Pick<ZihinOyku, 'once' | 'sonra'>) => {
  const z = ZIHIN_OYKULERI.find((x) => x.id === id)!;
  const resimli = (l?: ZihinSoru[]) => l?.map((q) => ({ ...q, secenekler: q.secenekler.map((c) => (c.emoji ? c : { ...c, gorsel: `zihin/${id}-${c.id}` })) }));
  z.once = resimli(ek.once); z.sonra = resimli(ek.sonra);
};
zihinEk('top', {
  once: [
    { soru: 'Top şimdi nerede?', secenekler: [zs('sepet', 'Sepette'), zs('kutu', 'Kutuda')], dogruId: 'kutu', dogru: 'Evet, top şimdi kutuda.', ipucu: 'Elif topu nereye koydu?' },
    { soru: 'Can topu nereye koymuştu?', secenekler: [zs('sepet', 'Sepette'), zs('kutu', 'Kutuda')], dogruId: 'sepet', dogru: 'Evet, Can topu sepete koymuştu.', ipucu: 'İlk resme bak.' },
    { soru: 'Elif topu taşırken Can odada mıydı?', secenekler: [ZE, ZH], dogruId: 'hayir', dogru: 'Doğru, Can odada değildi. Dışarıdaydı.', ipucu: 'Can o sırada neredeydi?' },
  ],
  sonra: [
    { soru: 'Can topun taşındığını gördü mü?', secenekler: [ZE, ZH], dogruId: 'hayir', dogru: 'Doğru, görmedi. Bu yüzden sepete bakar.', ipucu: 'Can o sırada neredeydi?' },
  ],
});
zihinEk('canta', {
  once: [
    { soru: 'Annesi çantayı dolaba koyarken Can gördü mü?', secenekler: [ZE, ZH], dogruId: 'hayir', dogru: 'Doğru, Can görmedi. Ellerini yıkıyordu.', ipucu: 'Can o sırada neredeydi?' },
  ],
  sonra: [
    { soru: 'Can sandalyenin altında çantasını bulabilir mi?', secenekler: [ZE, ZH], dogruId: 'hayir', dogru: 'Doğru, bulamaz. Çanta artık dolapta.', ipucu: 'Çanta şimdi nerede?' },
  ],
});
zihinEk('boya', {
  once: [
    { soru: 'Kutunun içinde gerçekte ne var?', secenekler: [zs('boya', 'Boya'), zs('seker', 'Şeker')], dogruId: 'seker', dogru: 'Evet, kutuda şeker var.', ipucu: 'Elif kutuyu açınca ne gördü?' },
  ],
  sonra: [
    { soru: 'Can kutuyu açınca nasıl hisseder?', secenekler: [{ id: 'sasirir', ad: 'Şaşırır', emoji: '😮' }, { id: 'korkar', ad: 'Korkar', emoji: '😨' }], dogruId: 'sasirir', dogru: 'Evet, Can şaşırır. Çünkü boya bekliyordu, şeker çıktı.', ipucu: 'Can kutuda ne var sanıyordu?' },
  ],
});
export const ZIHIN_TEKRAR = 'Tekrar düşün.';

// --- Görsel bekleyen içerik: bütün görselleri gelince görünür (liste: tools/gorsel-envanter/hazir-liste.mjs) ---
const HAZIR = new Set(HAZIR_GORSELLER);
export const ozelUrl = (g: string) => `/images/ozel/${g}.webp`;
export const gorselHazir = (g: string) => HAZIR.has(g);
export const rutinHazir = (r: BeceriRutini) => r.adimlar.every((a) => gorselHazir(a.gorsel));
export const oykuHazir = (o: YeniOyku) => o.sayfalar.every((s) => gorselHazir(s.gorsel));
export const zihinHazir = (z: ZihinOyku) => z.sayfalar.every((s) => gorselHazir(s.gorsel))
  && [z, ...(z.once ?? []), ...(z.sonra ?? [])].every((q) => q.secenekler.every((s) => !s.gorsel || gorselHazir(s.gorsel)));
export const taklitHazir = (t: { gorsel: string; ikinci?: string }) => gorselHazir(t.gorsel) && (!t.ikinci || gorselHazir(t.ikinci));
// Güvenlik öyküleri menüde "oyku:guvenlik-<id>" olarak açılır (Sosyal Beceriler'deki "yardim" ile karışmasın)
export const GUVENLIK_ALT: Record<string, string> = {
  kaybolma: 'Markette kaybolursam ne yaparım', yol: 'Kırmızıda bekler, elimi tutarım', yabanci: '"Hayır!" der, anneme koşarım',
  yardim: 'Bir yetişkine söylerim', vucut: 'Özel yerlerime kimse dokunamaz',
};

/** Ses paketi için bütün cümleler (tekrarsız) */
export const hoca2Cumleler = (): string[] => {
  const l: string[] = [];
  for (const x of BECERI_RUTINLERI) for (const a of x.adimlar) l.push(a.soz);
  l.push(RUTIN_BITTI);
  for (const x of [...GUVENLIK_OYKULERI, DOGUM_GUNU, TOPLU_TASIMA]) for (const s of x.sayfalar) l.push(s.yazi);
  l.push(OZEL_BOLGE.soz, OZEL_BOLGE.oyku, KAYBOLMA_OYUN.soru, ...Object.values(KAYBOLMA_OYUN.dogru), KAYBOLMA_OYUN.tekrar);
  l.push(TEHLIKE_SORU, ...TEHLIKELILER.map((x) => x.dogru), TEHLIKE_TEKRAR);
  l.push(...Object.values(BILGI_SORULARI));
  l.push(STRATEJI_SORU, ...STRATEJILER.map((x) => x.soz));
  l.push(...Object.values(TAKLIT), ...TAKLIT_HAREKETLER.map((x) => x.soz));
  l.push(...Object.values(SERBEST_CIZIM), ...Object.values(PROGRAM_SURE), DOKUN_TASI);
  l.push(...Object.values(MOLA));
  for (const n of NEFES_TURLERI) l.push(n.giris, n.al, n.ver, ...(n.tut ? [n.tut] : []), ...(n.bekle ? [n.bekle] : []));
  l.push(SAKIN_SES_GIRIS, ...SAKIN_SESLER.map((x) => x.soz));
  for (const z of ZIHIN_OYKULERI) {
    l.push(...z.sayfalar.map((s) => s.yazi));
    for (const q of [...(z.once ?? []), z, ...(z.sonra ?? [])]) l.push(q.soru, q.dogru, q.ipucu, ...q.secenekler.map((s) => `${s.ad}.`));
  }
  l.push(ZIHIN_TEKRAR);
  l.push(MOLA_DUYGU_SORU, MOLA_SECIM_SORU, ...MOLA_DUYGULAR.map((x) => x.soz), ...MOLA_SECIMLER.map((x) => x.soz));
  l.push(...RITIM_CALGILAR.flatMap((x) => [x.giris, x.senCal]), ...Object.values(RITIM_HIZ));
  return [...new Set(l)];
};
