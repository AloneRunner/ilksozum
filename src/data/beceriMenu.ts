// Beceri menüleri (2026-10, Kaan onayı): ana menü "ne öğretiyor"a göre gruplanır.
// Etkinlikler, mini oyunlar ve alt menüler aynı listede durur; oyun bitince bu menüye dönülür.
// ActivityType ve oyun kimlikleri değişmez; Program Modu ve Rastgele bundan etkilenmez.
import { ActivityType } from '../types.ts';
import { SORU_SETLERI, soruSetiHazir } from './hocaIcerik3.ts';
import { GUVENLIK_OYKULERI, GUVENLIK_ALT, TAKLIT_HAREKETLER, KAYBOLMA_OYUN, gorselHazir, oykuHazir, taklitHazir, ZIHIN_OYKULERI, zihinHazir } from './hocaIcerik2.ts';

export type BeceriId = 'harfler' | 'sayilar' | 'dusunme' | 'el' | 'konusma' | 'duygular' | 'zihin' | 'sosyal' | 'muzik' | 'gunluk' | 'oyunOdasi';
export type BeceriEkran = 'basara' | 'basara2' | 'sesTaklit' | 'besNBirK' | 'agiz' | 'tuvalet' | 'saat'
  | 'sosyalOyku' | 'ozBakim' | 'nasilHisseder' | 'benSenO' | 'mevsimler' | 'kediyiBul' | 'kediyiYakala' | 'sesinYeri' | 'islevselOkuma' | 'okumaElakin' | 'okumaAnetil' // özel eğitim (ozel/OzelEkran.tsx)
  | 'neYapiyor' | 'yonerge' | 'dinleBul' | 'toplama' | 'gunlerAylar' | 'paralar' | 'cikarma' | 'sayiNesne' | 'hangisiBuyuk' | 'rakamEslestirme' | 'sayiEslestirme' | 'oruntu' | 'sepetYakala' | 'serbestCizim' | 'bilgilerim' | 'tehlikeli' | 'taklit' | 'kimdenYardim' | 'yoldanTasi' | 'cumleOku' | 'okuduguAnla' | 'calgiTani' | 'sarkilar' | 'calgiCal' | 'ritim' | 'nefes' | 'nasilim' | 'sakinSesler' | 'molaDuygu' | 'kesYapistir' | 'zihinKurami' | 'soyleBakalim' | 'dokunSay' | `soru:${string}` | `oyku:${string}`;

// bolum: menüde numaralı başlık altında toplanır (Gökhan Hoca 2026-12-05: okumada 8 aşama); sıra listedeki sırayla aynı
interface OgeTemel { emoji: string; baslik: string; alt: string; sadeceTr?: boolean; bolum?: string }
export type BeceriOge =
  | (OgeTemel & { tur: 'etkinlik'; tip: ActivityType })
  | (OgeTemel & { tur: 'oyun'; oyun: string })
  | (OgeTemel & { tur: 'harf'; tip: ActivityType }) // önce harf (ya da hece grubu) seçilir
  | (OgeTemel & { tur: 'ekran'; ekran: BeceriEkran });

export interface Beceri {
  id: BeceriId;
  emoji: string;
  baslik: string;
  alt: string;
  renk: string; // başlık şeridi ve kart vurgusu (tailwind gradient)
  ogeler: BeceriOge[];
}

const e = (tip: ActivityType, emoji: string, baslik: string, alt: string): BeceriOge => ({ tur: 'etkinlik', tip, emoji, baslik, alt });
const o = (oyun: string, emoji: string, baslik: string, alt: string): BeceriOge => ({ tur: 'oyun', oyun, emoji, baslik, alt });
const bolum = (ad: string, ogeler: BeceriOge[]): BeceriOge[] => ogeler.map((g) => ({ ...g, bolum: ad }));
// Soru setleri (hocaIcerik3.ts): sahne resimli olanlar resimleri gelince görünür
const soruOgeleri = (idler: string[]): BeceriOge[] => SORU_SETLERI.filter((x) => idler.includes(x.id) && soruSetiHazir(x))
  .map((x) => ({ tur: 'ekran', ekran: `soru:${x.id}`, emoji: x.emoji, baslik: x.ad, alt: x.alt }));

export const BECERILER: Beceri[] = [
  {
    id: 'harfler', emoji: '🔤', baslik: 'Harfler ve Okuma', alt: 'Harf, ses, hece ve ilk okuma',
    renk: 'from-sky-400 to-blue-500',
    ogeler: [
      // Okuma aşamaları (Gökhan Hoca, 2026-12-05): harf tanıma → ses farkındalığı → harf-ses → hece → kelime → cümle →
      // okuduğunu anlama → yazma. Menüde numaralı başlıklar; boş aşama gösterilmez.
      ...bolum('Harf Tanıma', [
        { tur: 'harf', tip: ActivityType.FindTheLetterInGrid, emoji: '🔠', baslik: 'Harf Tablosu', alt: 'Karışık harflerden isteneni bul' },
        { tur: 'harf', tip: ActivityType.FindTheLetter, emoji: '🔍', baslik: 'Harf Bulma', alt: 'Kelimedeki harfi bul' },
      ]),
      ...bolum('Ses Farkındalığı', [
        { tur: 'harf', tip: ActivityType.SoundPresence, emoji: '👂', baslik: 'Seste Harf Var mı?', alt: 'Resmin adında o ses var mı?' },
        { tur: 'ekran', ekran: 'sesinYeri', emoji: '📍', baslik: 'Sesin Yeri', alt: 'Ses başta mı, ortada mı, sonda mı?', sadeceTr: true },
      ]),
      ...bolum('Harf–Ses Eşleştirme', [
        { tur: 'harf', tip: ActivityType.FindTheSoundInImage, emoji: '🖼️', baslik: 'Görselde Sesi Bul', alt: 'O sesi içeren resmi seç' },
        o('letterBubbles', '🫧', 'Harf Baloncukları', 'Söylenen harfi bul'),
      ]),
      ...bolum('Hece Oluşturma', [
        { tur: 'ekran', ekran: 'okumaElakin', emoji: '📘', baslik: 'ELAKİN ile Okuma', alt: 'Harf harf: e-l, a, k, i, n…', sadeceTr: true },
        { tur: 'ekran', ekran: 'okumaAnetil', emoji: '📙', baslik: 'ANETİL ile Okuma', alt: 'Grup grup: açık, ters, kapalı hece', sadeceTr: true },
        { tur: 'ekran', ekran: 'basara', emoji: '📖', baslik: 'Hece Okuma', alt: 'Önce ünlüler, sonra heceler', sadeceTr: true },
        { tur: 'ekran', ekran: 'basara2', emoji: '📗', baslik: 'Hece Okuma 2 (Klasik)', alt: 'a-serisi heceler ve tüm ünlüler', sadeceTr: true },
        { tur: 'harf', tip: ActivityType.Syllabification, emoji: '👏', baslik: 'Heceleme', alt: 'Kelimeyi hecelerine ayır', sadeceTr: true },
        o('syllableTrain', '🚃', 'Hece Treni', 'Heceleri birleştir'),
      ]),
      ...bolum('Kelime Okuma', [
        o('wordBox', '📦', 'Kelime Kutusu', 'Resmi kelimeyle eşle'),
        { tur: 'ekran', ekran: 'islevselOkuma', emoji: '🍎', baslik: 'İşlevsel Okuma', alt: 'Sevdiği yiyeceklerin yazısını oku, resmini bul', sadeceTr: true },
      ]),
      ...bolum('Cümle Okuma', [
        { tur: 'ekran', ekran: 'cumleOku', emoji: '📝', baslik: 'Cümleyi Oku, Resmi Bul', alt: 'Cümleyi oku, doğru resmi seç', sadeceTr: true },
        { tur: 'harf', tip: ActivityType.EmbeddedStory, emoji: '📚', baslik: 'Hikâye Zamanı', alt: 'Harfle ilgili kısa hikâyeler', sadeceTr: true },
      ]),
      ...bolum('Okuduğunu Anlama', [
        { tur: 'ekran', ekran: 'okuduguAnla', emoji: '📖', baslik: 'Okudum, Anladım', alt: 'Kısa metni oku, soruyu cevapla', sadeceTr: true },
      ]),
      ...bolum('Yazma Çalışmaları', [
        e(ActivityType.LetterTracing, '✍️', 'Harf Çizgisi', 'Harfin üzerinden parmağınla git'),
      ]),
    ],
  },
  {
    id: 'sayilar', emoji: '🔢', baslik: 'Matematik', alt: 'Say, eşle, topla, karşılaştır',
    renk: 'from-lime-400 to-green-500',
    ogeler: [
      e(ActivityType.FewMuch, '🍎', 'Az / Çok', 'Hangisinde çok var?'),
      e(ActivityType.HalfQuarterWhole, '🍕', 'Bütün / Yarım', 'Bütün, yarım, çeyrek'),
      e(ActivityType.CountMatch, '✋', 'Kaç Tane Var?', 'Parmak sayısını resimle eşle'),
      o('counting', '🔢', 'Sayı Sayma', 'Nesneleri tek tek say'),
      { tur: 'ekran', ekran: 'rakamEslestirme', emoji: '🔢', baslik: 'Rakam Eşleştirme', alt: '0–9: aynı rakamı bul' },
      { tur: 'ekran', ekran: 'sayiEslestirme', emoji: '💯', baslik: 'Sayı Eşleştirme', alt: '10 ve üstü: aynı sayıyı bul' },
      { tur: 'ekran', ekran: 'sayiNesne', emoji: '🔟', baslik: 'Sayı ve Nesne', alt: 'Kaç tane? Sayıyı nesneyle eşle' },
      o('plantGrowing', '🌱', 'Bitki Büyüt', 'Üç kere su, üç kere güneş'),
      e(ActivityType.DragAndDropCounting, '🧺', 'Nesneleri Taşı', 'İstenen sayıda nesneyi taşı'),
      o('numberSequence', '🪜', 'Sayı Sırala', '1, 2, 3... sırala'),
      { tur: 'ekran', ekran: 'oruntu', emoji: '🔷', baslik: 'Örüntü', alt: 'Sıradakini bul: renk, şekil, sayı' },
      { tur: 'ekran', ekran: 'hangisiBuyuk', emoji: '🔝', baslik: 'Hangi Sayı Büyük?', alt: 'İki sayıyı karşılaştır' },
      e(ActivityType.OddEven, '🧦', 'Tek / Çift', 'Tek mi, bir çift mi?'),
      // Gökhan Hoca 2026-12-07: dokunma noktalarıyla sayma ve toplama
      { tur: 'ekran', ekran: 'dokunSay', emoji: '👆', baslik: 'Dokun Say', alt: 'Rakamdaki noktalara dokunarak say ve topla' },
      { tur: 'ekran', ekran: 'toplama', emoji: '➕', baslik: 'Toplama', alt: 'İki grubu birleştir, hepsini say' },
      { tur: 'ekran', ekran: 'cikarma', emoji: '➖', baslik: 'Çıkarma', alt: 'Bazıları gidince kaç tane kalır?' },
      { tur: 'ekran', ekran: 'paralar', emoji: '💰', baslik: 'Paralarımız', alt: 'Kâğıt ve madeni paraları tanı' },
      { tur: 'ekran', ekran: 'saat', emoji: '🕒', baslik: 'Saat', alt: 'Akrep, yelkovan; tam, buçuk, çeyrek; saati kur' },
      { tur: 'ekran', ekran: 'gunlerAylar', emoji: '📅', baslik: 'Günler ve Aylar', alt: 'Haftanın günleri, yılın ayları, bugün' },
    ],
  },
  {
    id: 'dusunme', emoji: '🧠', baslik: 'Düşünme ve Hafıza', alt: 'Dikkat, hafıza, mantık',
    renk: 'from-indigo-400 to-violet-500',
    ogeler: [
      e(ActivityType.AyniniBul, '👯', 'Aynısını Bul', 'Aynı resmi eşle'),
      e(ActivityType.WhatDoesntBelong, '🔍', 'Hangisi Farklı?', 'Gruba uymayanı bul'),
      e(ActivityType.WhatsMissing, '🫥', 'Hangisi Kayıp?', 'Ezberle, kaybolanı bul'),
      e(ActivityType.MemoryCards, '🃏', 'Hafıza Kartları', 'Kartların eşini bul'),
      o('memoryMatch', '🎴', 'Hafıza Çiftleri', 'Eşleşen kartları aç'),
      o('colorSequence', '🔴', 'Renk Sırası', 'Yanan renklere sırayla bas'),
      o('waitAndPress', '🚦', 'Bekle ve Bas', 'Kırmızıda bekle, yeşilde bas'),
      { tur: 'ekran', ekran: 'kediyiYakala', emoji: '🐾', baslik: 'Kediyi Yakala', alt: 'Kedi çıkınca dokun' },
      e(ActivityType.SequencingStories, '🎞️', 'Olay Sıralama', 'Hikâyeyi doğru sıraya diz'),
      e(ActivityType.PatternCompletion, '🔷', 'Örüntü Tamamlama', 'Sıradakini bul'),
      e(ActivityType.Sudoku, '🧩', 'Görsel Sudoku', 'Eksik parçayı tamamla'),
      o('farkBul', '🧐', 'Farkları Bul', 'İki resim arasındaki farkları bul'),
      { tur: 'ekran', ekran: 'kediyiBul', emoji: '🐱', baslik: 'Kediyi Bul', alt: 'Saklanan kedi nerede?' },
      o('shadowMatch', '🔦', 'Gölge Eşleştirme', 'Gölge kime ait?'),
      o('whereBelongs', '🏠', 'Nereye Ait?', 'Eşyayı doğru odaya koy'),
      e(ActivityType.DragAndDropPositioning, '📍', 'Nesneyi Yerleştir', 'Nesneyi söylenen yere koy'),
      // Şenda Hoca kitabı (2026-12-07): neden-sonuç, problem çözme, eksik olanı bul
      ...soruOgeleri(['sonuc', 'problem', 'eksik']),
    ],
  },
  {
    id: 'el', emoji: '✋', baslik: 'El Becerisi', alt: 'Çizgi, boyama, yapboz',
    renk: 'from-rose-400 to-pink-500',
    // Gökhan Hoca 2026-12-05: çizgi, boyama, el-göz koordinasyonu ayrı başlıklar
    ogeler: [
      ...bolum('Çizgi Çalışmaları', [
        e(ActivityType.LineTracing, '〰️', 'Çizgi Takip', '18 çizgi, 3 düzey: düz, dalga, şekil'),
        o('connectDots', '✏️', 'Noktaları Birleştir', 'Sayıları sırayla birleştir'),
      ]),
      ...bolum('Boyama', [
        e(ActivityType.ShapeColoring, '🖍️', 'Şekil Boyama', 'Dokunarak ya da sürerek boya'),
        e(ActivityType.ConstrainedColoring, '🎨', 'Kurallı Boyama', 'Her bölgeyi doğru renge boya'),
        { tur: 'ekran', ekran: 'serbestCizim', emoji: '🖍️', baslik: 'Serbest Çizim', alt: 'Boş kâğıda istediğini çiz' },
      ]),
      ...bolum('El–Göz Koordinasyonu', [
        { tur: 'ekran', ekran: 'sepetYakala', emoji: '🧺', baslik: 'Sepetle Yakala', alt: 'Sepeti kaydır, elmaları yakala' },
        { tur: 'ekran', ekran: 'yoldanTasi', emoji: '🐝', baslik: 'Yoldan Taşı', alt: 'Yoldan çıkmadan hedefe götür' },
        o('maze', '🐭', 'Labirent', 'Fareyi peynire götür'),
        o('trainTrack', '🚂', 'Tren Yolu', 'Trene yol çiz'),
        { tur: 'ekran', ekran: 'kediyiYakala', emoji: '🐾', baslik: 'Kediyi Yakala', alt: 'Kedi çıkınca dokun' },
        o('bubblePop', '🫧', 'Baloncuk Patlat', 'Baloncuklara dokun'),
        o('sheepShearing', '🐑', 'Koyun Kırkma', 'Kırk, yıka, sil'),
      ]),
      // Hoca 2026-12-05: kesip yapıştırma. Kâğıt üstünde (yazdırılır): rutin/öykü resimleri kesilir, sırayla yapıştırılır
      ...bolum('Kes ve Yapıştır', [
        { tur: 'ekran', ekran: 'kesYapistir', emoji: '✂️', baslik: 'Kes, Yapıştır, Sırala', alt: 'Yazdır: resimleri kes, sırayla yapıştır' },
      ]),
      ...bolum('Yapboz ve Eşleme', [
        o('puzzle', '🧩', 'Yapboz', 'Parçaları birleştir'),
        o('shapeMatching', '🔺', 'Şekil Eşleştirme', 'Şekilleri yerine koy'),
        o('sizeOrdering', '📏', 'Boyut Sıralama', 'Küçükten büyüğe diz'),
        o('busJam', '🚌', 'Otobüs Durağı', 'Yolcuları renklerine göre bindir'),
      ]),
    ],
  },
  {
    id: 'konusma', emoji: '🗣️', baslik: 'Konuşma ve Anlama', alt: 'Ağzımı izle, yönergeler, taklit',
    renk: 'from-cyan-400 to-teal-500',
    ogeler: [
      // Gökhan Hoca 2026-12-05: en başta; 1. düzeyin en az 6 hareketinin görseli gelince görünür
      ...(TAKLIT_HAREKETLER.filter((t) => t.duzey === 1 && taklitHazir(t)).length >= 6
        ? [{ tur: 'ekran', ekran: 'taklit', emoji: '🙌', baslik: 'Beni Taklit Et', alt: 'Alkışla, el salla, zıpla…' } as BeceriOge] : []),
      { tur: 'ekran', ekran: 'agiz', emoji: '👄', baslik: 'Ağzımı İzle', alt: 'Sesleri ve kelimeleri ağız hareketiyle öğren' },
      // 5N1K 2026-12-14'ten beri ana sayfada ayrı kart (Gökhan Hoca)
      { tur: 'ekran', ekran: 'yonerge', emoji: '👆', baslik: 'Yönerge Takibi', alt: '"Topa dokun", "Önce elmaya, sonra topa"' },
      { tur: 'ekran', ekran: 'neYapiyor', emoji: '🏃', baslik: 'Ne Yapıyor?', alt: 'Uyuyor, yüzüyor, kitap okuyor…' },
      { tur: 'ekran', ekran: 'benSenO', emoji: '👉', baslik: 'Ben, Sen, O', alt: 'Ben, sen, o; benim, senin, onun' },
      { tur: 'ekran', ekran: 'mevsimler', emoji: '🍂', baslik: 'Mevsimler', alt: 'İlkbahar, yaz, sonbahar, kış' },
      // Şenda Hoca kitabı (2026-12-07): Evet/Hayır ve ekolaliyi azaltma
      ...soruOgeleri(['evetHayir']),
      { tur: 'ekran', ekran: 'soyleBakalim', emoji: '🗣️', baslik: 'Söyle Bakalım', alt: 'İsterim, ben derim, sohbet: ipucu azalır' },
    ],
  },
  {
    id: 'duygular', emoji: '😊', baslik: 'Duygular', alt: 'Mutlu, üzgün, kızgın, korkmuş',
    renk: 'from-yellow-400 to-amber-500',
    ogeler: [
      e(ActivityType.Emotions, '😊', 'Duygular', 'Önce mutlu ve üzgün, sonra kızgın'),
      { tur: 'ekran', ekran: 'nasilHisseder', emoji: '😊', baslik: 'Nasıl Hisseder?', alt: 'Durumdan duyguyu bul' },
      { tur: 'ekran', ekran: 'nasilim', emoji: '🙂', baslik: 'Bugün Nasılım?', alt: 'Duygunu seç, söyle' },
      { tur: 'ekran', ekran: 'nefes', emoji: '🎈', baslik: 'Nefes Al', alt: 'Balon, mum, çiçek, kare nefes' },
    ],
  },
  {
    // Kaan 2026-12-07: zihin kuramı ana sayfada ayrı kart (önceden Duygular'ın içindeydi)
    id: 'zihin', emoji: '💭', baslik: 'Zihin Kuramı', alt: 'Ne görür, ne bilir, ne sanır?',
    renk: 'from-purple-400 to-indigo-500',
    ogeler: [
      // görselleri gelince görünür
      ...(ZIHIN_OYKULERI.some(zihinHazir) ? [{ tur: 'ekran', ekran: 'zihinKurami', emoji: '💭', baslik: 'Onun Aklından Ne Geçiyor?', alt: 'Ne görüyor, ne biliyor, ne sanıyor?' } as BeceriOge] : []),
      ...soruOgeleri(['bakis']),
      { tur: 'ekran', ekran: 'nasilHisseder', emoji: '😊', baslik: 'Nasıl Hisseder?', alt: 'Durumdan duyguyu bul' },
    ],
  },
  {
    id: 'sosyal', emoji: '🤝', baslik: 'Sosyal Beceriler', alt: 'Selamlaşma, sıra bekleme, paylaşma',
    renk: 'from-blue-400 to-indigo-500',
    ogeler: [
      // Gökhan Hoca 2026-11-29: sosyal beceri öyküleri (ozelVeri OYKULER, grup: 'beceri')
      { tur: 'ekran', ekran: 'oyku:selam', emoji: '👋', baslik: 'Arkadaşımla Oynarım', alt: 'Selam ver, birlikte oyna' },
      { tur: 'ekran', ekran: 'oyku:paylas', emoji: '🧸', baslik: 'Oyuncağımı Paylaşırım', alt: 'Paylaşmak arkadaşımı mutlu eder' },
      { tur: 'ekran', ekran: 'oyku:alabilir', emoji: '⚽', baslik: 'Alabilir miyim?', alt: 'Oyuncak isterken sorarım' },
      { tur: 'ekran', ekran: 'oyku:yardim', emoji: '🙋', baslik: 'Yardım İsterim', alt: '"Bana yardım eder misin?"' },
      { tur: 'ekran', ekran: 'oyku:hayir', emoji: '✋', baslik: 'Hayır Derim', alt: '"Hayır, istemiyorum."' },
      { tur: 'ekran', ekran: 'oyku:kaybetme', emoji: '🎲', baslik: 'Kaybetsem de Devam Ederim', alt: 'Oyunda sakin kalırım' },
      { tur: 'ekran', ekran: 'oyku:tesekkur', emoji: '🙏', baslik: 'Lütfen ve Teşekkür Ederim', alt: 'Kibar sözcükler' },
      { tur: 'ekran', ekran: 'oyku:kaydirak', emoji: '🛝', baslik: 'Sıra Beklerim', alt: 'Kaydırakta sıramı beklerim' },
      o('waitAndPress', '🚦', 'Bekle ve Bas', 'Kırmızıda bekle, yeşilde bas'),
    ],
  },
  {
    id: 'muzik', emoji: '🎵', baslik: 'Müzik ve Ritim', alt: 'Ritim, müzik, hayvan sesleri',
    renk: 'from-red-400 to-rose-500',
    ogeler: [
      { tur: 'ekran', ekran: 'ritim', emoji: '🥁', baslik: 'Ritim Taklit', alt: 'Dinle, aynı ritmi sen çal' },
      { tur: 'ekran', ekran: 'calgiTani', emoji: '🎻', baslik: 'Çalgıları Tanı', alt: 'Davul, gitar, keman… adı ve sesi' },
      { tur: 'ekran', ekran: 'calgiCal', emoji: '🎸', baslik: 'Çalgı Çal', alt: 'Çalgını seç, dokun, çal' },
      o('musicTouch', '🎹', 'Müzik Dokun', 'Piyano çal'),
      { tur: 'ekran', ekran: 'sesTaklit', emoji: '🔊', baslik: 'Ses Taklit Kartları', alt: 'Hayvan ve eşya seslerini taklit et' },
      // Gökhan Hoca 2026-12-05: şarkılar Ses Taklit'in içinde değil, Müzik'te ayrı bölüm
      { tur: 'ekran', ekran: 'sarkilar', emoji: '🎶', baslik: 'Şarkılar', alt: 'Hayvan sesli çocuk şarkıları' },
      { tur: 'ekran', ekran: 'dinleBul', emoji: '👂', baslik: 'Dinle, Bul', alt: 'Sesi dinle, kimin sesi olduğunu bul' },
    ],
  },
  {
    id: 'gunluk', emoji: '🧼', baslik: 'Günlük Yaşam', alt: 'Kendine bakım, tuvalet, giyinme',
    renk: 'from-cyan-400 to-sky-500',
    ogeler: [
      ...bolum('Kendine Bakım ve Ev', [
        { tur: 'ekran', ekran: 'ozBakim', emoji: '🧼', baslik: 'Kendine Bakım', alt: 'El, yüz, diş, saç, burun, giyinme' },
        { tur: 'ekran', ekran: 'tuvalet', emoji: '🚽', baslik: 'Tuvalet Zamanı', alt: 'Adım adım tuvalet, öykü, ödül, kayıt' },
        o('dailyRoutine', '📋', 'Sıralı Ol!', 'Günlük işleri sıraya koy'),
        o('roomCleaning', '🧹', 'Oda Temizliği', 'Eşyaları yerine kaldır'),
      ]),
      // Gökhan Hoca 2026-12-05: Güvenlik ayrı bölüm. Öyküler (Kaybolursam, Yoldan Geçerim…) bütün görselleri gelince görünür.
      ...bolum('Güvenlik', [
        ...GUVENLIK_OYKULERI.filter(oykuHazir).flatMap((x): BeceriOge[] => [
          { tur: 'ekran', ekran: `oyku:guvenlik-${x.id}`, emoji: x.emoji, baslik: x.ad, alt: GUVENLIK_ALT[x.id] ?? '' },
          // Kaybolursam'ın hemen ardından market sahnesi oyunu
          ...(x.id === 'kaybolma' && gorselHazir(KAYBOLMA_OYUN.gorsel) ? [{ tur: 'ekran', ekran: 'kimdenYardim', emoji: '🙋', baslik: 'Kimden Yardım İsterim?', alt: 'Markette yardım edecek kişiye dokun' } as BeceriOge] : []),
        ]),
        { tur: 'ekran', ekran: 'tehlikeli', emoji: '⚠️', baslik: 'Bu Tehlikeli mi?', alt: 'Tehlikeli olana dokun' },
        { tur: 'ekran', ekran: 'bilgilerim', emoji: '🪪', baslik: 'Bilgilerim', alt: 'Adım, annemin adı, telefonum' },
      ]),
    ],
  },
  {
    id: 'oyunOdasi', emoji: '🎈', baslik: 'Mola Köşesi', alt: 'Mola ve rahatlama oyunları',
    renk: 'from-fuchsia-400 to-purple-500',
    ogeler: [
      // Gökhan Hoca 2026-12-05: duyguya göre mola, birkaç nefes egzersizi, dinlendirici sesler; süre menünün başında
      { tur: 'ekran', ekran: 'molaDuygu', emoji: '💜', baslik: 'Duyguma Göre Mola', alt: 'Nasıl hissediyorsun? Sana ne iyi gelir?' },
      { tur: 'ekran', ekran: 'nefes', emoji: '🎈', baslik: 'Nefes Al', alt: 'Balon, mum, çiçek, kare nefes' },
      { tur: 'ekran', ekran: 'sakinSesler', emoji: '🌧️', baslik: 'Sakin Sesler', alt: 'Yağmur, deniz, rüzgâr…' },
      o('bubblePop', '🫧', 'Baloncuk Patlat', 'Baloncuklara dokun'),
      o('musicTouch', '🎹', 'Müzik Dokun', 'Piyano çal'),
      o('sheepShearing', '🐑', 'Koyun Kırkma', 'Kırk, yıka, sil'),
    ],
  },
];

export const beceriBul = (id: BeceriId | null | undefined): Beceri | undefined => BECERILER.find((b) => b.id === id);

/** Menü öğesinin kalıcı kimliği (rapor, kaldığı yer, hedef, öğretmen programı): "oyun:puzzle", "ekran:oruntu", "etkinlik:12", "harf:5" */
export const ogeAnahtari = (g: BeceriOge): string =>
  g.tur === 'oyun' ? `oyun:${g.oyun}` : g.tur === 'ekran' ? `ekran:${g.ekran}` : `${g.tur}:${g.tip}`;

/** Anahtardan öğe (ve ait olduğu beceri). Aynı öğe birden çok beceride olabilir; beceri verilirse önce orada aranır. */
export const ogeBul = (anahtar: string, beceri?: string | null): { beceri: Beceri; oge: BeceriOge } | undefined => {
  const sira = beceri ? [...BECERILER.filter((b) => b.id === beceri), ...BECERILER.filter((b) => b.id !== beceri)] : BECERILER;
  for (const b of sira) { const g = b.ogeler.find((x) => ogeAnahtari(x) === anahtar); if (g) return { beceri: b, oge: g }; }
  return undefined;
};

/** Kayıttaki eski tarz kimlikten (oyun adı, ekran adı, ActivityType sayısı) öğe anahtarı; bulunamazsa undefined */
export const kimliktenOge = (id: string): string | undefined => {
  const kok = id.split(/[-:]/)[0];
  for (const b of BECERILER) for (const g of b.ogeler) {
    if (g.tur === 'oyun' && g.oyun === id) return ogeAnahtari(g);
    if (g.tur === 'ekran' && (g.ekran === id || g.ekran === kok)) return ogeAnahtari(g);
    if ((g.tur === 'etkinlik' || g.tur === 'harf') && String(g.tip) === kok && /^[0-9]+$/.test(kok)) return ogeAnahtari(g);
  }
  return undefined;
};
