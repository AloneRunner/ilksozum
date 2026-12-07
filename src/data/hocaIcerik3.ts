// Uzm. Şenda Değirmeci çalışma kitabı (2026-12-07, Gökhan Hoca iletti): "Zihin Kuramı, Muhakeme, Ekolali Azaltma ve
// Evet–Hayır". Kâğıttaki sorular uygulamaya uyarlandı; bütün söylenecek cümleler burada (ses paketi: tools/ses/paket-hoca3.ts).
// Yanlış inanç öyküleri (1A–1C) Onun Aklından Ne Geçiyor?'a ek soru olarak girdi (hocaIcerik2.ts ZIHIN_OYKULERI).
// 3B (kişisel Evet/Hayır: "Şu an okulda mısın?") öğretmenin o anki durumu sormasını gerektirdiği için alınmadı.
//
// Kitabın uygulama kuralı (ekolali): soru ikinci kez sorulmaz; yanlışta doğru seçenek parlar (işaret ettirme),
// doğru cevaptan sonra tam cümle modellenir ("Hayır, suda yaşar.") ve çocuk tekrar eder.

import { gorselHazir } from './hocaIcerik2.ts';

export interface SoruSecenek { ad: string; emoji: string; gorsel?: string }
export interface SoruOgesi { id: string; emoji: string; soru: string; secenekler: SoruSecenek[]; dogru: number; model: string; gorsel?: string }
export interface SoruSeti {
  id: string; emoji: string; ad: string; alt: string; yonerge: string;
  /** sahne resmi var mı (dusunme/<set>-<no>); varsa hepsi gelince menüde görünür */
  resimli: boolean;
  /** seçenekler soru okunduktan sonra tek tek okunur (Evet/Hayır'da gerek yok) */
  secenekOku: boolean;
  /** modelden sonra "Sen de söyle." (ekolali: tam cümleyi çocuk tekrar eder) */
  tekrarlat: boolean;
  sorular: SoruOgesi[];
}

const s = (ad: string, emoji: string): SoruSecenek => ({ ad, emoji });
const EVET = s('Evet', '✅'), HAYIR = s('Hayır', '❌');
// q(emoji, soru, [doğru, yanlış], model): doğru seçenek ilk yazılır, ekranda karışık gelir
const set = (id: string, emoji: string, ad: string, alt: string, yonerge: string, resimli: boolean, secenekOku: boolean, tekrarlat: boolean,
  sorular: [string, string, SoruSecenek[], string][]): SoruSeti => ({
  id, emoji, ad, alt, yonerge, resimli, secenekOku, tekrarlat,
  sorular: sorular.map(([em, soru, secenekler, model], i) => ({ id: `${id}-${i + 1}`, emoji: em, soru, secenekler, dogru: 0, model, ...(resimli ? { gorsel: `dusunme/${id}-${i + 1}` } : {}) })),
});

export const SORU_SETLERI: SoruSeti[] = [
  // 1D: bakış açısı, bilgi kaynağı, duygu tahmini
  set('bakis', '🤔', 'Ne Hisseder, Ne Düşünür?', 'Bakış açısı ve duygu tahmini', 'Resme bak, doğru olanı seç.', true, true, false, [
    ['🙈', 'Gözlerini kapatan biri, önündeki oyuncağın rengini bilebilir mi?', [s('Hayır, göremez', '🙈'), s('Evet, bilir', '👀')], 'Doğru. Gözleri kapalıyken göremez.'],
    ['📦', 'Kapalı kutuda ne var? Anlamak için ne yapmalıyız?', [s('Kapağı açıp bakarız', '📦'), s('Koklarız', '👃')], 'Doğru. Kapağı açıp bakarız.'],
    ['🍦', 'Zeynep dondurmasını yere düşürdü. Zeynep nasıl hisseder?', [s('Üzgün', '😢'), s('Mutlu', '😊')], 'Doğru. Zeynep üzgün.'],
    ['🚲', 'Ali çok istediği bisiklete kavuştu. Ali nasıl hisseder?', [s('Mutlu', '😄'), s('Kızgın', '😠')], 'Doğru. Ali mutlu.'],
    ['🧱', "Mert'in yaptığı kuleyi kardeşi bilerek yıktı. Mert nasıl hisseder?", [s('Kızgın', '😠'), s('Neşeli', '😄')], 'Doğru. Mert kızgın.'],
    ['⛈️', 'Elif karanlık odada gök gürültüsü duydu. Elif nasıl hisseder?', [s('Korkmuş', '😨'), s('Gururlu', '🏅')], 'Doğru. Elif korkmuş.'],
    ['🍓', 'Sen çilek seversin ama arkadaşın sevmez. Arkadaşına ne verirsin?', [s('Sevdiği başka meyve', '🍌'), s('Çilek', '🍓')], 'Doğru. Arkadaşımın sevdiği meyveyi veririm.'],
    ['🩹', 'Arkadaşın ağlıyor, dizi kanıyor. Ne olmuş olabilir?', [s('Düşmüş, canı acımış', '🤕'), s('Çok sevinmiş', '🥳')], 'Doğru. Düşmüş, canı acımış.'],
    ['🥱', 'Biri esniyor, gözleri kapanıyor. Neye ihtiyacı var?', [s('Uyumaya', '😴'), s('Koşmaya', '🏃')], 'Doğru. Uyuması gerekiyor.'],
    ['🤫', 'Öğretmen parmağını dudağına koydu. Ne demek istiyor?', [s('Sessiz olun', '🤫'), s('Bağırın', '📢')], 'Doğru. Sessiz olun, diyor.'],
  ]),
  // 2A: neden–sonuç
  set('sonuc', '🌧️', 'Sonra Ne Olur?', 'Neden ve sonuç', 'Sonra ne olur? Doğru olanı seç.', true, true, false, [
    ['⛈️', 'Dışarıda kara bulutlar var, şimşek çakıyor. Sonra ne olur?', [s('Yağmur yağar', '🌧️'), s('Deniz ısınır', '🌊')], 'Doğru. Yağmur yağar.'],
    ['🍦', 'Dondurmayı güneşte bekletirsek ne olur?', [s('Erir, akar', '💧'), s('Taş gibi donar', '🧊')], 'Doğru. Dondurma erir.'],
    ['🌷', 'Çiçeklere günlerce su vermezsek ne olur?', [s('Solar, kurur', '🥀'), s('Hemen büyür', '🌻')], 'Doğru. Çiçekler solar.'],
    ['🧣', 'Kışın montsuz, beresiz dışarı çıkarsak ne olur?', [s('Üşürüz, hasta oluruz', '🥶'), s('Çok terleriz', '🥵')], 'Doğru. Üşürüz, hasta olabiliriz.'],
    ['🥛', 'Bardağı masanın tam ucuna koyarsak ne olur?', [s('Düşüp kırılır', '💥'), s('Havada uçar', '🎈')], 'Doğru. Bardak düşüp kırılabilir.'],
    ['🧼', 'Yemekten önce ellerimizi yıkamazsak ne olur?', [s('Mikroplar karnımıza gider', '🦠'), s('Ellerimiz parlar', '✨')], 'Doğru. Mikroplar karnımıza gider.'],
    ['🧸', 'Oyuncakları yere dağınık bırakırsak ne olur?', [s('Basıp düşebiliriz', '🤕'), s('Kendiliğinden toplanır', '🧺')], 'Doğru. Basıp düşebiliriz.'],
    ['🌙', 'Gece çok geç uyursak sabah nasıl uyanırız?', [s('Yorgun, uykulu', '🥱'), s('Çok dinç', '💪')], 'Doğru. Yorgun uyanırız.'],
    ['🍲', 'Sıcak çorbayı üflemeden içersek ne olur?', [s('Dilimiz yanar', '🔥'), s('Dişimiz üşür', '❄️')], 'Doğru. Dilimiz yanar. Önce üfleriz.'],
    ['✏️', 'Boyarken kalemi çok sert bastırırsak ne olur?', [s('Kalemin ucu kırılır', '✏️'), s('Kâğıt büyür', '📄')], 'Doğru. Kalemin ucu kırılır.'],
  ]),
  // 2B: günlük problem çözme
  set('problem', '🛠️', 'Ne Yapmalıyım?', 'Günlük sorunları çöz', 'Ne yapmalısın? Doğru olanı seç.', true, true, false, [
    ['✏️', 'Boyama yaparken kaleminin ucu kırıldı. Ne yapmalısın?', [s('Kalemtıraşla açarım', '✏️'), s('Kâğıdı yırtarım', '📄')], 'Doğru. Kalemtıraşla açarım.'],
    ['💦', 'Masaya su döküldü, defterine doğru akıyor. Ne yapmalısın?', [s('Peçeteyle silerim', '🧻'), s('Bakarım', '👀')], 'Doğru. Peçeteyle silerim.'],
    ['🧃', 'Meyve suyunun pipetini takamadın. Ne yapmalısın?', [s('Yardım isterim', '🙋'), s('Kutuyu fırlatırım', '🤾')], 'Doğru. Yardım eder misin, derim.'],
    ['🔊', 'Ortam çok gürültülü, kulakların rahatsız oldu. Ne yapmalısın?', [s('Mola isterim', '🎧'), s('Bağırırım', '😫')], 'Doğru. Mola isterim, sessiz bir yere giderim.'],
    ['🧼', 'Ellerini yıkadın ama kâğıt havlu bitmiş. Ne yapmalısın?', [s('Havlu isterim', '🧻'), s('Üstüme silerim', '👕')], 'Doğru. Öğretmenden havlu isterim.'],
    ['👟', 'Ayakkabının bağcığı çözüldü. Ne yapmalısın?', [s('Durup bağlarım', '👟'), s('Koşmaya devam ederim', '🏃')], 'Doğru. Durup bağlarım ya da yardım isterim.'],
    ['🧩', 'Yapbozun bir parçası koltuğun altına kaçtı. Ne yapmalısın?', [s('Eğilip alırım', '🧩'), s('Ağlarım', '😭')], 'Doğru. Eğilip alırım.'],
    ['💥', 'Yanlışlıkla arkadaşının koluna çarptın. Ne söylemelisin?', [s('Özür dilerim', '🙏'), s('Hiçbir şey', '🤐')], 'Doğru. Özür dilerim, derim.'],
    ['🚽', 'Derstesin ve tuvaletin geldi. Ne yapmalısın?', [s('İzin isterim', '🙋'), s('Tutarım', '😣')], 'Doğru. İzin isteyip tuvalete giderim.'],
    ['🥛', 'Süt içerken ağzına süt bulaştı. Ne kullanmalısın?', [s('Peçete', '🧻'), s('Silgi', '🧽')], 'Doğru. Peçeteyle silerim.'],
  ]),
  // 2C: eksik olanı bul (sahne resmi yok; seçenek resimleri dusunme/nesne-<ad> gelince emojinin yerine geçer)
  set('eksik', '🧰', 'Ne Lazım?', 'Eksik olanı bul', 'Ne lazım? Doğru olanı seç.', false, true, true, [
    ['🦷', 'Dişlerimi fırçalamak için diş macunu ve ne lazım?', [s('Diş fırçası', '🪥'), s('Kaşık', '🥄'), s('Tarak', '🪮')], 'Diş macunu ve diş fırçası lazım.'],
    ['🍲', 'Çorba içmek için kase ve ne lazım?', [s('Kaşık', '🥄'), s('Tarak', '🪮'), s('Makas', '✂️')], 'Kase ve kaşık lazım.'],
    ['💇', 'Saçlarımı taramak için ne lazım?', [s('Tarak', '🪮'), s('Sabun', '🧼'), s('Kaşık', '🥄')], 'Saçlarımı taramak için tarak lazım.'],
    ['📄', 'Kâğıdı kesmek için ne lazım?', [s('Makas', '✂️'), s('Diş fırçası', '🪥'), s('Tarak', '🪮')], 'Kâğıdı kesmek için makas lazım.'],
    ['🚰', 'Ellerimi yıkarken su ve ne kullanırım?', [s('Sabun', '🧼'), s('Makas', '✂️'), s('Kaşık', '🥄')], 'Ellerimi su ve sabunla yıkarım.'],
  ]),
  // 3A: Evet–Hayır, gerçeklik ve özellik
  set('evetHayir', '👍', 'Evet mi, Hayır mı?', 'Evet ya da hayır de, sonra tam söyle', 'Evet mi, hayır mı?', false, false, true, [
    ['🐦', 'Kuşlar gökyüzünde uçar mı?', [EVET, HAYIR], 'Evet, uçar.'],
    ['🐟', 'Balıklar ağaçta yaşar mı?', [HAYIR, EVET], 'Hayır, suda yaşar.'],
    ['🍎', 'Elma yenir mi?', [EVET, HAYIR], 'Evet, yenir.'],
    ['👟', 'Ayakkabı başa giyilir mi?', [HAYIR, EVET], 'Hayır, ayağa giyilir.'],
    ['❄️', 'Kar sıcak mıdır?', [HAYIR, EVET], 'Hayır, soğuktur.'],
    ['🚗', 'Araba yolda gider mi?', [EVET, HAYIR], 'Evet, gider.'],
    ['🐶', 'Köpek miyav der mi?', [HAYIR, EVET], 'Hayır, havlar.'],
    ['☀️', 'Güneş gece mi çıkar?', [HAYIR, EVET], 'Hayır, gündüz çıkar.'],
    ['💧', 'Su içilir mi?', [EVET, HAYIR], 'Evet, içilir.'],
    ['🪨', 'Taş yumuşak mıdır?', [HAYIR, EVET], 'Hayır, serttir.'],
  ]),
];
// 2C seçenek resimleri (Flow): gelince emojinin yerine
const NESNE: Record<string, string> = { 'Diş fırçası': 'dis-fircasi', Kaşık: 'kasik', Tarak: 'tarak', Makas: 'makas', Sabun: 'sabun' };
for (const o of SORU_SETLERI.find((x) => x.id === 'eksik')!.sorular) for (const sc of o.secenekler) sc.gorsel = `dusunme/nesne-${NESNE[sc.ad]}`;

export const soruSetiHazir = (x: SoruSeti) => !x.resimli || x.sorular.every((q) => !q.gorsel || gorselHazir(q.gorsel));

// --- Söyle Bakalım (4A–4C): ipucu silikleştirme. Önce tam model, sonra yarım ("Kalem is…"), sonra yalnız ilk ses.
// Yarım hâller yeni kayıt değil: tam cümlenin kaydı harf zamanından kesilir (utils/kismiSes.ts).
export interface Kalip { soru?: string; cevap: string; yarim: string; emoji: string }
export interface KalipGrubu { id: string; ad: string; emoji: string; aciklama: string; kaliplar: Kalip[] }
// yarım: 2. adımda söylenen baş; verilmezse ilk kelime + sonraki kelimenin iki harfi
const yarimBul = (c: string) => { const k = c.split(' '); return k.length > 1 ? `${k[0]} ${k[1].slice(0, 2)}` : c.slice(0, Math.ceil(c.length / 2)); };
const kp = (cevap: string, emoji: string, yarim?: string, soru?: string): Kalip => ({ cevap, emoji, yarim: yarim ?? yarimBul(cevap), ...(soru ? { soru } : {}) });

export const KALIP_GRUPLARI: KalipGrubu[] = [
  { id: 'istek', ad: 'İsterim', emoji: '🙋', aciklama: 'Nesne, yiyecek, yardım, mola isteme', kaliplar: [
    kp('Kalem istiyorum.', '✏️', 'Kalem is'), kp('Su istiyorum.', '💧', 'Su is'), kp('Top oynamak istiyorum.', '⚽', 'Top oyna'),
    kp('Hayır, istemiyorum.', '🙅', 'Hayır, is'), kp('Bana yardım et.', '🆘', 'Bana yar'), kp('Kutuyu aç lütfen.', '📦', 'Kutuyu aç'),
    kp('Mola istiyorum.', '⏸️', 'Mola is'), kp('Bilmiyorum.', '🤷', 'Bilmi'), kp('Etkinlik bitti.', '✅', 'Etkinlik bit'),
    kp('Sıra bende.', '🙋', 'Sıra ben'), kp('Biraz bekle.', '✋', 'Biraz bek'), kp('Tuvalete gitmek istiyorum.', '🚽', 'Tuvalete git'),
  ] },
  // 4B: "sen" yerine "ben" (soru sorulur, cevap ben diliyle modellenir)
  { id: 'ben', ad: 'Ben Derim', emoji: '👆', aciklama: 'Soruyu tekrar etme, "ben" diye cevap ver', kaliplar: [
    kp('Ben su istiyorum.', '💧', 'Ben su is', 'Su içmek ister misin?'), kp('Sıra bende.', '🙋', 'Sıra ben', 'Sıra kimde?'),
    kp('Bu benim çantam.', '🎒', 'Bu benim çan', 'Bu kimin çantası?'), kp('Ben acıktım.', '🍽️', 'Ben acık', 'Karnın aç mı?'),
    kp('Ben mutluyum.', '😊', 'Ben mut', 'Mutlu musun?'),
  ] },
  // 4C: sohbet başlatma ve sürdürme
  { id: 'sohbet', ad: 'Sohbet', emoji: '💬', aciklama: 'Selamlaşma ve kısa sohbet', kaliplar: [
    kp('Günaydın, hoş bulduk.', '👋', 'Günaydın, hoş', 'Günaydın, hoş geldin!'), kp('İyiyim, teşekkür ederim.', '🙂', 'İyiyim, teşek', 'Bugün nasılsın?'),
    kp('Mavi rengi seçiyorum.', '🎨', 'Mavi rengi se', 'Hangi rengi seçiyorsun?'), kp('Evet, beğendim.', '👍', 'Evet, beğen', 'Bu oyunu beğendin mi?'),
    kp('Görüşürüz, hoşça kal.', '👋', 'Görüşürüz, hoş', 'Dersimiz bitti, görüşürüz!'),
  ] },
];
export const KALIP_ADIMLARI = ['Dinle, söyle', 'Tamamla', 'Kendin söyle'];

/** Ses paketi için bütün cümleler (tekrarsız) */
export const hoca3Cumleler = (): string[] => {
  const l: string[] = [];
  for (const x of SORU_SETLERI) {
    l.push(x.yonerge);
    for (const q of x.sorular) { l.push(q.soru, q.model); if (x.secenekOku) l.push(...q.secenekler.map((c) => `${c.ad}.`)); }
  }
  for (const g of KALIP_GRUPLARI) for (const k of g.kaliplar) { l.push(k.cevap); if (k.soru) l.push(k.soru); }
  return [...new Set(l)];
};
