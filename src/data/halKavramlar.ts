// Gökhan Hoca, 2026-11-14: Nesnenin Hali ve Ben ve Çevrem notları. Her çiftte aynı nesne/kişi, yalnız kavram değişir
// (yeni çiftler: tools/gorsel-envanter/flow-hoca-14kasim.md, kasim-ikili.py → public/images/ozel/cift/).
// a: ilk öğretilen yan, b: öteki yan. Bu dosya içe aktarma yapmaz (ses paketi node ile okur); yalnız tip.
import type { CiftSet, Yan } from './ciftKavramlar.ts';

const im = (id: number) => `/images/${id}.webp`;
const yeni = (d: string) => `/images/ozel/cift/${d}.webp`;
const buyuk = (s: string) => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);
const yan = (url: string, soru: string, dogru: string): Yan => ({ url, soru, dogru });
/** "Hangi kova eski?" / "Evet! Bu kova eski." */
const std = (url: string, ad: string, k: string) => yan(url, `Hangi ${ad} ${k}?`, `Evet! Bu ${ad} ${k}.`);
const cift = (ad: string, a: Yan, b: Yan, ek: Partial<CiftSet> = {}): CiftSet => ({ ad, a, b, ...ek });
/** Aynı kalıpta iki yan: ka ve kb kavram sözcükleri */
const ikili = (ka: string, kb: string) => (ad: string, ua: string, ub: string, ek: Partial<CiftSet> = {}) => cift(ad, std(ua, ad, ka), std(ub, ad, kb), ek);

// --- Açık / Kapalı: "açık renk"le karışmasın diye cümlede aç/kapat eylemi; musluk en sonda (sonda)
const ak = (ad: string, belirtme: string, ua: string, ub: string, ek: Partial<CiftSet> = {}) => cift(ad,
  yan(ua, `Hangi ${ad} açık?`, `Evet! ${buyuk(belirtme)} açtık. ${buyuk(ad)} açık.`),
  yan(ub, `Hangi ${ad} kapalı?`, `Evet! ${buyuk(belirtme)} kapattık. ${buyuk(ad)} kapalı.`), ek);
export const ACIK_KAPALI: CiftSet[] = [
  ak('kapı', 'kapıyı', yeni('acik-kapi-a'), yeni('acik-kapi-b')), ak('çanta', 'çantayı', im(3001), im(3002)), ak('kavanoz', 'kavanozu', im(3009), im(3010)),
  ak('kitap', 'kitabı', im(3011), im(3012)), ak('kutu', 'kutuyu', im(3013), im(3014)), ak('kutu', 'kutuyu', yeni('acik-kutu-a'), yeni('acik-kutu-b')),
  ak('pencere', 'pencereyi', yeni('acik-pencere-a'), yeni('acik-pencere-b')), ak('şemsiye', 'şemsiyeyi', im(3019), im(3020)),
  cift('göz', yan(yeni('acik-goz-a'), 'Hangi çocuğun gözleri açık?', 'Evet! Gözlerini açtı. Gözleri açık.'),
    yan(yeni('acik-goz-b'), 'Hangi çocuğun gözleri kapalı?', 'Evet! Gözlerini kapattı. Gözleri kapalı.')),
  cift('çiçek', yan(im(3003), 'Hangi çiçek açık?', 'Evet! Çiçek açtı. Çiçek açık.'), yan(im(3004), 'Hangi çiçek kapalı?', 'Evet! Çiçek kapandı. Çiçek kapalı.')),
  cift('musluk', yan(im(3015), 'Hangi musluk açık?', 'Evet! Musluğu açtık, su akıyor. Musluk açık.'),
    yan(im(3016), 'Hangi musluk kapalı?', 'Evet! Musluğu kapattık, su akmıyor. Musluk kapalı.'), { sonda: true }),
];

// --- Sağlam / Kırık: önce "sağlam". Yeni dosyalarda sol (a) kırık, sağ (b) sağlam. Küçükler (bisküvi, kalem) büyütüldü.
const sk = ikili('sağlam', 'kırık');
export const SAGLAM_KIRIK: CiftSet[] = [
  sk('araba', yeni('kirik-araba-b'), yeni('kirik-araba-a')), sk('yumurta', yeni('kirik-yumurta-b'), yeni('kirik-yumurta-a')),
  sk('gözlük', yeni('kirik-gozluk-b'), yeni('kirik-gozluk-a')), sk('bardak', yeni('kirik-bardak-b'), yeni('kirik-bardak-a')),
  sk('bisküvi', yeni('kirik-biskuvi-b'), yeni('kirik-biskuvi-a')), sk('kalem', yeni('kirik-kalem-b'), yeni('kirik-kalem-a')),
  sk('fincan', im(3106), im(3105)), sk('robot', im(3112), im(3111)), sk('saksı', im(3114), im(3113)), sk('sandalye', im(3116), im(3115)),
  sk('tabak', im(3118), im(3117)),
];

// --- Taze / Çürük (meyve, sebze) ve Taze / Bayat (ekmek, simit, kek): Hoca'nın isteğiyle ayrı
const tc = ikili('taze', 'çürük');
export const TAZE_CURUK: CiftSet[] = [
  tc('elma', im(5008), im(5007)), tc('muz', im(5014), im(5013)), tc('domates', im(5004), im(5003)), tc('havuç', im(5010), im(5009)),
  tc('marul', im(5012), im(5011)), tc('portakal', im(5016), im(5015)), tc('salatalık', im(5018), im(5017)), tc('çilek', im(5002), im(5001)),
];
const tb = ikili('taze', 'bayat');
export const TAZE_BAYAT: CiftSet[] = [
  tb('ekmek', im(5006), im(5005)), tb('simit', im(5020), im(5019)), tb('ekmek', yeni('taze-ekmek-a'), yeni('taze-ekmek-b')), tb('kek', yeni('taze-kek-a'), yeni('taze-kek-b')),
  tb('ekmek', yeni('taze-kepek-a'), yeni('taze-kepek-b')), tb('ekmek', yeni('taze-corek-a'), yeni('taze-corek-b')),
  tb('kruvasan', yeni('taze-kruvasan-a'), yeni('taze-kruvasan-b')), tb('pide', yeni('taze-pide-a'), yeni('taze-pide-b')),
];

// --- Çözük / Düğümlü: önce "çözük". Balonlu çift çıktı (iki ayrı sandalye).
const cd = ikili('çözük', 'düğümlü');
export const COZUK_DUGUMLU: CiftSet[] = [
  cift('bağcık', yan(yeni('dugum-bagcik-a'), 'Hangi ayakkabının bağcığı çözük?', 'Evet! Bu bağcık çözük.'), yan(yeni('dugum-bagcik-b'), 'Hangi ayakkabının bağcığı düğümlü?', 'Evet! Bu bağcık düğümlü.')),
  cd('ip', im(4815), im(4816)), cd('halat', im(4811), im(4812)), cd('atkı', im(4801), im(4802)), cd('kurdele', im(4817), im(4818)),
  cift('bağcık', yan(im(4803), 'Hangi ayakkabının bağcığı çözük?', 'Evet! Bu bağcık çözük.'), yan(im(4804), 'Hangi ayakkabının bağcığı düğümlü?', 'Evet! Bu bağcık düğümlü.')),
  cd('bez çanta', im(4807), im(4808)), cd('çöp poşeti', im(4809), im(4810)), cd('hediye paketi', im(4813), im(4814)),
  cift('file', yan(im(4819), 'Hangi filenin ağzı çözük?', 'Evet! Bu filenin ağzı çözük.'), yan(im(4820), 'Hangi filenin ağzı düğümlü?', 'Evet! Bu filenin ağzı düğümlü.')),
];

// --- Eski / Yeni: eskilik aşınma ve solmayla (kir değil). Ayrı model araba çifti çıktı.
const ey = ikili('eski', 'yeni');
export const ESKI_YENI: CiftSet[] = [
  ey('kova', yeni('eski-kova-a'), yeni('eski-kova-b')), ey('ayakkabı', yeni('eski-ayakkabi-a'), yeni('eski-ayakkabi-b')),
  ey('kapı', yeni('eski-kapi-a'), yeni('eski-kapi-b')), ey('tişört', yeni('eski-tisort-a'), yeni('eski-tisort-b')), ey('ayı', yeni('eski-ayi-a'), yeni('eski-ayi-b')),
  ey('çaydanlık', im(3411), im(3412)), ey('kitap', im(3415), im(3416)), ey('bisiklet', im(3407), im(3408)), ey('çanta', im(3409), im(3410)),
];

// --- Temiz / Kirli
const tk = ikili('temiz', 'kirli');
export const TEMIZ_KIRLI: CiftSet[] = [
  tk('ayakkabı', yeni('temiz-ayakkabi-a'), yeni('temiz-ayakkabi-b')), tk('ayı', yeni('temiz-ayi-a'), yeni('temiz-ayi-b')),
  tk('tabak', yeni('temiz-tabak-a'), yeni('temiz-tabak-b')), tk('araba', yeni('temiz-araba-a'), yeni('temiz-araba-b')),
  cift('yüz', yan(yeni('temiz-yuz-a'), 'Hangi çocuğun yüzü temiz?', 'Evet! Bu çocuğun yüzü temiz.'), yan(yeni('temiz-yuz-b'), 'Hangi çocuğun yüzü kirli?', 'Evet! Bu çocuğun yüzü kirli.')),
  cift('el', yan(im(3212), 'Hangi çocuğun elleri temiz?', 'Evet! Bu çocuğun elleri temiz.'), yan(im(3211), 'Hangi çocuğun elleri kirli?', 'Evet! Bu çocuğun elleri kirli.')),
  tk('bardak', im(3208), im(3207)), tk('çorap', im(3210), im(3209)), tk('köpek', im(3214), im(3213)), tk('tişört', im(3218), im(3217)),
];

// --- Dağınık / Düzenli ("toplu" yerine düzenli)
const dd = ikili('dağınık', 'düzenli');
export const DAGINIK_DUZENLI: CiftSet[] = [
  dd('oda', im(5113), im(5114)), dd('masa', im(5111), im(5112)), dd('dolap', im(5107), im(5108)), dd('çekmece', im(5105), im(5106)),
  dd('kitaplık', im(5109), im(5110)), dd('ayakkabılık', im(5101), im(5102)), dd('çanta', im(5103), im(5104)), dd('oyuncak rafı', im(5115), im(5116)),
  dd('mutfak tezgâhı', im(5117), im(5118)), dd('yatak', im(5119), im(5120)),
];

// --- Düz / Eğri: çit ve çubuk yenilendi (eski çitte fark çok küçüktü, çubuk yerine dal vardı)
const de = ikili('düz', 'eğri');
export const DUZ_EGRI: CiftSet[] = [
  de('çubuk', yeni('duz-cubuk-a'), yeni('duz-cubuk-b')), de('çit', yeni('duz-cit-a'), yeni('duz-cit-b')), de('çivi', im(4905), im(4906)),
  de('kaşık', im(4911), im(4912)), de('pipet', im(4913), im(4914)), de('ip', im(4909), im(4910)), de('tel', im(4917), im(4918)),
  de('yol', im(4919), im(4920)), de('tren rayı', im(4915), im(4916)), de('ağaç', im(4901), im(4902)),
];

// --- Canlı / Cansız: iki ayrı nesne. Benzerler (ağaç-bank, civciv-oyuncak ördek, kirpi-dikenli top) ileri aşamada.
export const CANLI_ACIKLAMA = 'Canlılar büyür, yer, içer, hareket eder.';
const cc = (ca: string, ua: number, cs: string, ub: number, ek: Partial<CiftSet> = {}) => cift(ca,
  yan(im(ua), 'Canlı olan hangisi?', `Evet! ${buyuk(ca)} canlı.`), yan(im(ub), 'Cansız olan hangisi?', `Evet! ${buyuk(cs)} cansız.`), ek);
export const CANLI_CANSIZ: CiftSet[] = [
  cc('kedi', 3504, 'robot', 3112), cc('köpek', 4415, 'top', 2317), cc('kaplumbağa', 3503, 'taş', 3512), cc('tay', 4405, 'sandalye', 3116),
  cc('çiçek', 3003, 'kalem', 2001), cc('kedi', 4320, 'oyuncak ayı', 3206), cc('kuzu', 4318, 'yastık', 2320),
];
export const CANLI_CANSIZ_ILERI: CiftSet[] = [cc('ağaç', 2009, 'bank', 2404), cc('civciv', 4306, 'oyuncak ördek', 3816), cc('kirpi', 3813, 'dikenli top', 3817)];

// --- Aç / Tok: önce insan (tabak, karın), sonra aynı hayvan ve kabı (ileri)
const at = (kim: string, ua: string, ub: string, boslugu: string) => cift(kim,
  yan(ua, `Hangi ${kim} aç?`, `Evet! Bu ${kim} aç. ${boslugu}`), yan(ub, `Hangi ${kim} tok?`, `Evet! Bu ${kim} tok. Karnı doydu.`));
export const AC_TOK: CiftSet[] = [
  at('çocuk', yeni('ac-oglan-a'), yeni('ac-oglan-b'), 'Karnı guruldıyor.'), at('çocuk', yeni('ac-kiz-a'), yeni('ac-kiz-b'), 'Karnı guruldıyor.'),
  at('bebek', yeni('ac-bebek-a'), yeni('ac-bebek-b'), 'Karnı guruldıyor.'), at('bebek', im(4303), im(4304), 'Karnı guruldıyor.'),
];
export const AC_TOK_HAYVAN: CiftSet[] = [
  at('kedi', yeni('ac-kedi-a'), yeni('ac-kedi-b'), 'Kabı boş.'), at('köpek', yeni('ac-kopek-a'), yeni('ac-kopek-b'), 'Kabı boş.'), at('civciv', im(4305), im(4306), 'Kabı boş.'),
  at('tavşan', yeni('ac-tavsan-a'), yeni('ac-tavsan-b'), 'Kabı boş.'), at('at', yeni('ac-at-a'), yeni('ac-at-b'), 'Yemliği boş.'), at('kuş', yeni('ac-muhabbet-a'), yeni('ac-muhabbet-b'), 'Kabı boş.'),
];

// --- Genç / Yaşlı: aynı kişinin iki yaşı (bastona dayanmaz). Hayvanlarda yavru / yetişkin ayrı kavram (ileri).
const gy = ikili('genç', 'yaşlı');
export const GENC_YASLI: CiftSet[] = [
  gy('adam', yeni('genc-adam1-a'), yeni('genc-adam1-b')), gy('adam', yeni('genc-adam2-a'), yeni('genc-adam2-b')), gy('kadın', yeni('genc-kadin-a'), yeni('genc-kadin-b')),
  gy('adam', im(4401), im(4402)), gy('kadın', im(4411), im(4412)),
];
// Hoca: sıra bebek / çocuk / büyük, sonra genç / yaşlı. "Büyük" boyutla karışmasın diye cümlede "yetişkin".
const kim = (k: string) => ({ soru: `Hangisi ${k}?`, dogru: `Evet! Bu bir ${k}.` });
const yasCifti = (ad: string, ua: string, ka: string, ub: string, kb: string) => cift(ad, { url: ua, ...kim(ka) }, { url: ub, ...kim(kb) });
export const BEBEK_COCUK: CiftSet[] = [yasCifti('kız', yeni('bebek-kiz-a'), 'bebek', yeni('bebek-kiz-b'), 'çocuk'), yasCifti('oğlan', yeni('bebek-oglan-a'), 'bebek', yeni('bebek-oglan-b'), 'çocuk')];
export const COCUK_YETISKIN: CiftSet[] = [yasCifti('kadın', yeni('cocuk-kadin-a'), 'çocuk', yeni('cocuk-kadin-b'), 'yetişkin')];
const yy = (ad: string, yavru: number, yetiskin: number) => cift(ad,
  yan(im(yavru), `Hangisi ${ad} yavrusu?`, `Evet! Bu bir ${ad} yavrusu.`), yan(im(yetiskin), `Hangi ${ad} yetişkin?`, `Evet! Bu ${ad} yetişkin.`));
export const YAVRU_YETISKIN: CiftSet[] = [yy('kedi', 4413, 4414), yy('köpek', 4415, 4416), yy('aslan', 4403, 4404), yy('at', 4405, 4406), yy('inek', 4409, 4410), yy('koyun', 4417, 4418)];

// --- Çalışıyor / Dinleniyor ("tembel" kaldırıldı): aynı kişi, aynı yer; dinlenmek de gerekli, yargı yok
const cdn = (kim: string, ua: string, ub: string) => cift(kim,
  yan(ua, `Hangi resimde ${kim} çalışıyor?`, `Evet! Burada ${kim} çalışıyor.`), yan(ub, `Hangi resimde ${kim} dinleniyor?`, `Evet! Burada ${kim} dinleniyor.`));
export const CALISIYOR_DINLENIYOR: CiftSet[] = [
  cdn('çocuk', yeni('calisma-oglan-a'), yeni('calisma-oglan-b')), cdn('kız', yeni('calisma-kiz-a'), yeni('calisma-kiz-b')),
  cdn('kadın', yeni('calisma-bahce-a'), yeni('calisma-bahce-b')), cdn('adam', yeni('calisma-mutfak-a'), yeni('calisma-mutfak-b')),
  cdn('çiftçi', yeni('calisma-tarla-a'), yeni('calisma-tarla-b')), cdn('aşçı', im(4501), im(4502)), cdn('fırıncı', im(4509), im(4510)), cdn('çiftçi', im(4507), im(4508)),
];

// --- Yenir / Yenmez: önce belirgin (elma / kalem), benzerler ileri aşamada. Yenmezde güvenlik cümlesi.
export const YENMEZ_UYARI = 'Ağzımıza koymayız, büyüğe söyleriz.';
export const yenirSoru = (y: boolean) => (y ? 'Hangisi yenir?' : 'Hangisi yenmez?');
export const yenirDogru = (ad: string, y: boolean) => (y ? `Evet! ${buyuk(ad)} yenir.` : `Evet! ${buyuk(ad)} yenmez. ${YENMEZ_UYARI}`);
export const YENIR_BELIRGIN = ['elma', 'muz', 'ekmek', 'peynir', 'havuç', 'portakal', 'çilek', 'üzüm', 'domates', 'simit'];
export const YENMEZ_BELIRGIN = ['kalem', 'top', 'ayakkabı', 'araba', 'kitap', 'sandalye', 'terlik', 'saat', 'anahtar', 'tarak'];
const yb = (y: string, uy: number, n: string, un: number) => cift(y, yan(im(uy), yenirSoru(true), yenirDogru(y, true)), yan(im(un), yenirSoru(false), yenirDogru(n, false)));
// Kurabiye ve çikolata çiftleri çıktı: yenmeyen eş (bardak altlığı, sabun) ayırt edilemiyordu (Hoca).
export const YENIR_BENZER: CiftSet[] = [
  yb('çilek', 6803, 'çilek silgi', 6804), yb('muz', 6813, 'oyuncak muz', 6814), yb('peynir', 6815, 'sünger', 6816), yb('şeker', 6817, 'düğme', 6818),
  yb('üzüm', 6819, 'bilye', 6820), yb('meyve suyu', 6811, 'sıvı sabun', 6812), yb('elma', 6805, 'top', 6806), yb('havuç', 6807, 'pastel boya', 6808),
];

// --- Tehlikeli / Güvenli: iki ayrı nesne, tehlikelide neden cümlesi. Makas çıktı ("büyüklerle kullanırız").
const tg = (t: string, ut: string, neden: string, g: string, ug: string) => cift(t,
  yan(ut, 'Hangisi tehlikeli?', `Evet! ${buyuk(t)} tehlikeli. ${neden}`), yan(ug, 'Hangisi güvenli?', `Evet! ${buyuk(g)} güvenli.`));
export const TEHLIKELI_GUVENLI: CiftSet[] = [
  tg('bıçak', im(6852), 'Keskin, keser.', 'kaşık', im(6851)), tg('iğne', yeni('tg-igne'), 'Sivri, batar.', 'pamuk', yeni('tg-pamuk')),
  tg('kibrit', yeni('tg-kibrit'), 'Ateş, yakar.', 'boya kalemi', yeni('tg-boya')), tg('mum', yeni('tg-mum'), 'Ateş, yakar.', 'tahta küp', yeni('tg-kup')),
  tg('ütü', im(6870), 'Sıcak, yakar.', 'yastık', im(6869)), tg('tencere', im(6868), 'Sıcak, yakar.', 'oyuncak tencere', im(6867)),
  tg('sıcak su', yeni('tg-caydanlik'), 'Sıcak, yakar.', 'bir bardak su', yeni('tg-su-bardagi')),
  tg('sprey', yeni('tg-sprey'), 'Kimyasal, içilmez.', 'su şişesi', yeni('tg-su-sisesi')), tg('deterjan', yeni('tg-deterjan'), 'Kimyasal, içilmez.', 'oyuncak ördek', yeni('tg-ordek')),
  tg('ilaç', im(6856), 'Büyüklerimiz verir.', 'boya kutusu', im(6855)), tg('priz', im(6864), 'Elektrik çarpar.', 'oyuncak blok', im(6863)),
  tg('kırık bardak', yeni('kirik-bardak-a'), 'Keskin, keser.', 'bardak', yeni('kirik-bardak-b')),
  tg('yol', yeni('tg-yol'), 'Arabalar geçer, büyükle geçeriz.', 'park', yeni('tg-park')),
];

// --- Duygular: aynı çocuğun iki duygusu (yeni, abartılı ifadeler) + eskilerden iyiler. Sıra: mutlu/üzgün → kızgın → korkmuş/şaşkın.
export type Duygu = 'mutlu' | 'üzgün' | 'kızgın' | 'korkmuş' | 'şaşkın';
export interface DuyguYuz { cocuk: string; duygu: Duygu; url: string }
const dy = (cocuk: string, duygu: Duygu, url: string): DuyguYuz => ({ cocuk, duygu, url });
export const DUYGU_YUZLER: DuyguYuz[] = [
  dy('c1', 'korkmuş', yeni('duygu-1-korkmus')), dy('c1', 'mutlu', yeni('duygu-1-mutlu')),
  dy('c2', 'mutlu', yeni('duygu-2-mutlu')), dy('c2', 'üzgün', yeni('duygu-2-uzgun')),
  dy('c3', 'mutlu', yeni('duygu-3-mutlu')), dy('c3', 'kızgın', yeni('duygu-3-kizgin')),
  dy('c4', 'şaşkın', yeni('duygu-4-saskin')), dy('c4', 'üzgün', yeni('duygu-4-uzgun')),
  dy('c5', 'korkmuş', yeni('duygu-5-korkmus')), dy('c5', 'kızgın', yeni('duygu-5-kizgin')),
  dy('c6', 'üzgün', yeni('duygu-6-uzgun')), dy('c6', 'kızgın', yeni('duygu-6-kizgin')),
  dy('c7', 'üzgün', yeni('duygu-7-uzgun')), dy('c7', 'mutlu', yeni('duygu-7-mutlu')), dy('c8', 'üzgün', yeni('duygu-8-uzgun')), dy('c8', 'mutlu', yeni('duygu-8-mutlu')),
  dy('c9', 'mutlu', yeni('duygu-9-mutlu')), dy('c9', 'üzgün', yeni('duygu-9-uzgun')), dy('c10', 'mutlu', yeni('duygu-10-mutlu')), dy('c10', 'üzgün', yeni('duygu-10-uzgun')),
  // eskiler: dudak bükme (6503), el ağızda/esneme (6508, 6512) çıktı; aynı kızın korkmuş-şaşkını (6504-6506) birlikte sorulmaz
  dy('e1', 'mutlu', im(6502)), dy('e1', 'kızgın', im(6501)), dy('e2', 'mutlu', im(6505)), dy('e2', 'korkmuş', im(6504)), dy('e2', 'şaşkın', im(6506)),
  dy('e3', 'kızgın', im(6507)), dy('e3', 'üzgün', im(6509)), dy('e4', 'mutlu', im(6510)), dy('e4', 'şaşkın', im(6511)),
];
export const duyguSoru = (d: Duygu) => `Hangi çocuk ${d}?`;
export const duyguDogru = (d: Duygu) => `Evet! Bu çocuk ${d}.`;

// --- Bu Kimin?: tek soru "Bu kimin?"; önce meslekler, sonra hayvanlar. Kravat ve saç tokası (cinsiyet kalıbı), ambulans (iki doğru),
// kumanda ve anahtar ("kimin"e uymuyor) çıktı. Eşya resimleri eski numaralı, oyunda nesneUrl ile yenisine çevrilir.
export interface Sahiplik { esya: string; esyaUrl: string; sahip: string; sahipUrl: string; sahibin: string; grup: 'meslek' | 'hayvan' }
const sh = (esya: string, e: string, sahip: string, s: string, sahibin: string, grup: Sahiplik['grup']): Sahiplik => ({ esya, esyaUrl: e, sahip, sahipUrl: s, sahibin, grup });
export const BU_KIMIN_SORU = 'Bu kimin?';
export const buKiminDogru = (s: Sahiplik) => `Evet! Bu ${s.esya} ${s.sahibin}.`;
export const SAHIPLIK: Sahiplik[] = [
  sh('önlük', '/images/934.png', 'aşçı', im(6310), 'aşçının', 'meslek'), sh('cetvel', '/images/149.png', 'öğretmen', im(6307), 'öğretmenin', 'meslek'),
  sh('polis arabası', '/images/258.png', 'polis', im(6306), 'polisin', 'meslek'), sh('itfaiye aracı', '/images/256.png', 'itfaiyeci', im(6308), 'itfaiyecinin', 'meslek'),
  sh('roket', '/images/204.png', 'astronot', im(6311), 'astronotun', 'meslek'), sh('top', '/images/235.png', 'futbolcu', im(6319), 'futbolcunun', 'meslek'),
  sh('okul çantası', '/images/207.png', 'öğrenci', im(6317), 'öğrencinin', 'meslek'), sh('biberon', '/images/371.png', 'bebek', im(6316), 'bebeğin', 'meslek'),
  sh('baston', '/images/437.png', 'dede', im(6314), 'dedenin', 'meslek'), sh('taç', '/images/215.png', 'kral', im(6312), 'kralın', 'meslek'),
  sh('bal', '/images/228.png', 'arı', '/images/273.png', 'arının', 'hayvan'), sh('havuç', '/images/98.png', 'tavşan', '/images/41.png', 'tavşanın', 'hayvan'),
  sh('yuva', '/images/534.png', 'kuş', '/images/749.png', 'kuşun', 'hayvan'), sh('balık', '/images/915.png', 'kedi', '/images/16.png', 'kedinin', 'hayvan'),
  sh('muz', '/images/114.png', 'maymun', '/images/994.png', 'maymunun', 'hayvan'), sh('yumurta', '/images/113.png', 'tavuk', '/images/321.png', 'tavuğun', 'hayvan'),
];
