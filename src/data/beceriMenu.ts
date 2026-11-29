// Beceri menüleri (2026-10, Kaan onayı): ana menü "ne öğretiyor"a göre gruplanır.
// Etkinlikler, mini oyunlar ve alt menüler aynı listede durur; oyun bitince bu menüye dönülür.
// ActivityType ve oyun kimlikleri değişmez; Program Modu ve Rastgele bundan etkilenmez.
import { ActivityType } from '../types.ts';

export type BeceriId = 'harfler' | 'sayilar' | 'dusunme' | 'el' | 'konusma' | 'duygular' | 'sosyal' | 'muzik' | 'gunluk' | 'oyunOdasi';
export type BeceriEkran = 'basara' | 'basara2' | 'sesTaklit' | 'besNBirK' | 'agiz' | 'tuvalet' | 'saat'
  | 'sosyalOyku' | 'ozBakim' | 'nasilHisseder' | 'benSenO' | 'mevsimler' | 'kediyiBul' | 'kediyiYakala' | 'sesinYeri' | 'islevselOkuma' // özel eğitim (ozel/OzelEkran.tsx)
  | 'neYapiyor' | 'yonerge' | 'dinleBul' | 'toplama' | 'gunlerAylar' | 'paralar' | 'cikarma' | 'sayiNesne' | 'hangisiBuyuk' | 'ritim' | 'nefes' | 'nasilim' | `oyku:${string}`;

interface OgeTemel { emoji: string; baslik: string; alt: string; sadeceTr?: boolean }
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

export const BECERILER: Beceri[] = [
  {
    id: 'harfler', emoji: '🔤', baslik: 'Harfler ve Okuma', alt: 'Harf, ses, hece ve ilk okuma',
    renk: 'from-sky-400 to-blue-500',
    ogeler: [
      // Harf ve Sesler'in etkinlikleri doğrudan burada (ara menü kalktı, 2026-10-06)
      { tur: 'ekran', ekran: 'basara', emoji: '📖', baslik: 'Hece Okuma', alt: 'Önce ünlüler, sonra heceler', sadeceTr: true },
      { tur: 'ekran', ekran: 'basara2', emoji: '📗', baslik: 'Hece Okuma 2 (Klasik)', alt: 'a-serisi heceler ve tüm ünlüler', sadeceTr: true },
      { tur: 'harf', tip: ActivityType.FindTheLetterInGrid, emoji: '🔠', baslik: 'Harf Tablosu', alt: 'Karışık harflerden isteneni bul' },
      { tur: 'harf', tip: ActivityType.FindTheLetter, emoji: '🔍', baslik: 'Harf Bulma', alt: 'Kelimedeki harfi bul' },
      { tur: 'harf', tip: ActivityType.SoundPresence, emoji: '👂', baslik: 'Seste Harf Var mı?', alt: 'Resmin adında o ses var mı?' },
      { tur: 'harf', tip: ActivityType.FindTheSoundInImage, emoji: '🖼️', baslik: 'Görselde Sesi Bul', alt: 'O sesi içeren resmi seç' },
      { tur: 'ekran', ekran: 'sesinYeri', emoji: '📍', baslik: 'Sesin Yeri', alt: 'Ses başta mı, ortada mı, sonda mı?', sadeceTr: true },
      { tur: 'ekran', ekran: 'islevselOkuma', emoji: '🍎', baslik: 'İşlevsel Okuma', alt: 'Sevdiği yiyeceklerin yazısını oku, resmini bul', sadeceTr: true },
      { tur: 'harf', tip: ActivityType.Syllabification, emoji: '👏', baslik: 'Heceleme', alt: 'Kelimeyi hecelerine ayır', sadeceTr: true },
      { tur: 'harf', tip: ActivityType.EmbeddedStory, emoji: '📚', baslik: 'Hikâye Zamanı', alt: 'Harfle ilgili kısa hikâyeler', sadeceTr: true },
      e(ActivityType.LetterTracing, '✍️', 'Harf Çizgisi', 'Harfin üzerinden parmağınla git'),
      o('letterBubbles', '🫧', 'Harf Baloncukları', 'Söylenen harfi bul'),
      o('syllableTrain', '🚃', 'Hece Treni', 'Heceleri birleştir'),
      o('wordBox', '📦', 'Kelime Kutusu', 'Resmi kelimeyle eşle'),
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
      { tur: 'ekran', ekran: 'sayiNesne', emoji: '🔟', baslik: 'Sayı ve Nesne', alt: 'Kaç tane? Sayıyı nesneyle eşle' },
      o('musicTouch', '🎹', 'Kaç Kere Bas?', 'Piyanoda istenen kadar bas'),
      o('plantGrowing', '🌱', 'Bitki Büyüt', 'Üç kere su, üç kere güneş'),
      e(ActivityType.DragAndDropCounting, '🧺', 'Nesneleri Taşı', 'İstenen sayıda nesneyi taşı'),
      o('numberSequence', '🪜', 'Sayı Sırala', '1, 2, 3... sırala'),
      { tur: 'ekran', ekran: 'hangisiBuyuk', emoji: '🔝', baslik: 'Hangi Sayı Büyük?', alt: 'İki sayıyı karşılaştır' },
      e(ActivityType.OddEven, '🧦', 'Tek / Çift', 'Tek mi, bir çift mi?'),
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
    ],
  },
  {
    id: 'el', emoji: '✋', baslik: 'El Becerisi', alt: 'Çizgi, boyama, yapboz',
    renk: 'from-rose-400 to-pink-500',
    ogeler: [
      e(ActivityType.LineTracing, '〰️', 'Çizgi Takip', 'Parmağınla çizgiyi izle'),
      o('connectDots', '✏️', 'Noktaları Birleştir', 'Sayıları sırayla birleştir'),
      o('maze', '🐭', 'Labirent', 'Fareyi peynire götür'),
      o('trainTrack', '🚂', 'Tren Yolu', 'Trene yol çiz'),
      o('puzzle', '🧩', 'Yapboz', 'Parçaları birleştir'),
      e(ActivityType.ShapeColoring, '🖍️', 'Şekil Boyama', 'Şekilleri renklendir'),
      e(ActivityType.ConstrainedColoring, '🎨', 'Kurallı Boyama', 'Her bölgeyi doğru renge boya'),
      o('sheepShearing', '🐑', 'Koyun Kırkma', 'Yününü kırk'),
      o('busJam', '🚌', 'Otobüs Durağı', 'Yolcuları renklerine göre bindir'),
      o('sizeOrdering', '📏', 'Boyut Sıralama', 'Küçükten büyüğe diz'),
      o('shapeMatching', '🔺', 'Şekil Eşleştirme', 'Şekilleri yerine koy'),
    ],
  },
  {
    id: 'konusma', emoji: '🗣️', baslik: 'Konuşma ve Anlama', alt: 'Ağzımı izle, 5N1K, yönergeler',
    renk: 'from-cyan-400 to-teal-500',
    ogeler: [
      { tur: 'ekran', ekran: 'agiz', emoji: '👄', baslik: 'Ağzımı İzle', alt: 'Sesleri ve kelimeleri ağız hareketiyle öğren' },
      { tur: 'ekran', ekran: 'besNBirK', emoji: '❓', baslik: '5N1K', alt: 'Kim, ne, nerede, ne zaman, neden, nasıl' },
      { tur: 'ekran', ekran: 'yonerge', emoji: '👆', baslik: 'Yönerge Takibi', alt: '"Topa dokun", "Önce elmaya, sonra topa"' },
      { tur: 'ekran', ekran: 'neYapiyor', emoji: '🏃', baslik: 'Ne Yapıyor?', alt: 'Uyuyor, yüzüyor, kitap okuyor…' },
      { tur: 'ekran', ekran: 'benSenO', emoji: '👉', baslik: 'Ben, Sen, O', alt: 'Ben, sen, o; benim, senin, onun' },
      { tur: 'ekran', ekran: 'mevsimler', emoji: '🍂', baslik: 'Mevsimler', alt: 'İlkbahar, yaz, sonbahar, kış' },
    ],
  },
  {
    id: 'duygular', emoji: '😊', baslik: 'Duygular', alt: 'Mutlu, üzgün, kızgın, korkmuş',
    renk: 'from-yellow-400 to-amber-500',
    ogeler: [
      e(ActivityType.Emotions, '😊', 'Duygular', 'Önce mutlu ve üzgün, sonra kızgın'),
      { tur: 'ekran', ekran: 'nasilHisseder', emoji: '😊', baslik: 'Nasıl Hisseder?', alt: 'Durumdan duyguyu bul' },
      { tur: 'ekran', ekran: 'nasilim', emoji: '🙂', baslik: 'Bugün Nasılım?', alt: 'Duygunu seç, söyle' },
      { tur: 'ekran', ekran: 'nefes', emoji: '🎈', baslik: 'Nefes Al', alt: 'Balonla birlikte sakinleş' },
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
      o('musicTouch', '🎹', 'Müzik Dokun', 'Piyano çal'),
      { tur: 'ekran', ekran: 'sesTaklit', emoji: '🔊', baslik: 'Ses Taklit Kartları', alt: 'Hayvan ve eşya seslerini taklit et' },
      { tur: 'ekran', ekran: 'dinleBul', emoji: '👂', baslik: 'Dinle, Bul', alt: 'Sesi dinle, kimin sesi olduğunu bul' },
    ],
  },
  {
    id: 'gunluk', emoji: '🧼', baslik: 'Günlük Yaşam', alt: 'Kendine bakım, tuvalet, giyinme',
    renk: 'from-cyan-400 to-sky-500',
    ogeler: [
      { tur: 'ekran', ekran: 'ozBakim', emoji: '🧼', baslik: 'Kendine Bakım', alt: 'El, yüz, diş, saç, burun, giyinme' },
      { tur: 'ekran', ekran: 'tuvalet', emoji: '🚽', baslik: 'Tuvalet Zamanı', alt: 'Adım adım tuvalet, öykü, ödül, kayıt' },
      o('dailyRoutine', '📋', 'Sıralı Ol!', 'Günlük işleri sıraya koy'),
      o('roomCleaning', '🧹', 'Oda Temizliği', 'Eşyaları yerine kaldır'),
    ],
  },
  {
    id: 'oyunOdasi', emoji: '🎈', baslik: 'Mola Köşesi', alt: 'Mola ve rahatlama oyunları',
    renk: 'from-fuchsia-400 to-purple-500',
    ogeler: [
      o('bubblePop', '🫧', 'Baloncuk Patlat', 'Baloncuklara dokun'),
      o('musicTouch', '🎹', 'Müzik Dokun', 'Piyano çal'),
      o('sheepShearing', '🐑', 'Koyun Kırkma', 'Yününü kırk'),
      { tur: 'ekran', ekran: 'nefes', emoji: '🎈', baslik: 'Nefes Al', alt: 'Balonla birlikte sakinleş' },
    ],
  },
];

export const beceriBul = (id: BeceriId | null | undefined): Beceri | undefined => BECERILER.find((b) => b.id === id);
