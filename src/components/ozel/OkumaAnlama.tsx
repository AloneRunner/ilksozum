import React from 'react';
import { speak } from '../../services/speechService.ts';
import { EYLEMLER, type Eylem } from './ozelVeri.ts';
import { SecimOyunu, karistir, type Tur } from './ozelOrtak.tsx';
import { BASARA_LESSONS } from '../../data/basaraLessons.ts';

// Okuma 6. ve 7. aşama (Gökhan Hoca, 2026-12-05).
// Cümle sesli okunmaz, çocuk okur; küçük 🔊 düğmesi öğretmen içindir. Doğru seçilince cümle kayıttan okunur.

// --- 6. aşama: Cümleyi Oku, Resmi Bul. Ne Yapıyor?'un eylem fotoğrafları ve kayıtlı cümleleri ---
// 3. düzeyde çeldiriciler birbirine yakın eylemlerden seçilir (yürüyor / zıplıyor / tırmanıyor): dikkatli okumak gerekir.
const YAKIN: string[][] = [
  ['Yemek yiyor.', 'Su içiyor.'], ['Yürüyor.', 'Zıplıyor.', 'Tırmanıyor.'], ['Yüzüyor.', 'Banyo yapıyor.'],
  ['Dişlerini fırçalıyor.', 'Ellerini yıkıyor.'], ['Top oynuyor.', 'Bisiklet sürüyor.', 'Salıncakta sallanıyor.'],
  ['Konuşuyorlar.', 'El sıkışıyorlar.', 'El sallıyor.'], ['Resim yapıyor.', 'Kitap okuyor.'], ['Şarkı söylüyor.', 'Müzik dinliyor.'],
];
const yakinlari = (e: Eylem) => (YAKIN.find((g) => g.includes(e.soz)) ?? []).filter((s) => s !== e.soz);

const cumleSik = (e: Eylem, n: number, yakin: boolean) => {
  const digerleri = EYLEMLER.filter((x) => x.id !== e.id);
  const once = yakin ? karistir(digerleri.filter((x) => yakinlari(e).includes(x.soz))) : [];
  const kalan = karistir(digerleri.filter((x) => !once.includes(x)));
  return karistir([e, ...[...once, ...kalan].slice(0, n - 1)]);
};

const OgretmenSesi: React.FC<{ metin: string }> = ({ metin }) => (
  <button onClick={() => void speak(metin)} aria-label="Öğretmen için: sesli oku" title="Öğretmen için: sesli oku"
    className="absolute -top-3 -right-3 h-9 w-9 rounded-full bg-white/90 text-base shadow ring-1 ring-slate-200 active:scale-90">🔊</button>
);

export const CumleOku: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <SecimOyunu oyunId="cumleOku" sayacAdi="Cümleyi Oku, Resmi Bul" baslik="Cümleyi Oku, Resmi Bul" emoji="📝" onBack={onBack}
    secenekSayilari={[2, 3, 4]}
    turlariKur={(n) => {
      const yakin = n === 4; // 3. düzey: 4 şık, yakın eylemler birlikte
      return karistir(EYLEMLER).slice(0, 8).map((e): Tur => ({
        soru: 'Cümleyi oku, resmi bul.', dogruId: e.id, dogruSoz: e.soz, yanYana: true,
        sahne: (
          <div className="relative rounded-3xl bg-white px-8 py-5 sm-landscape:px-5 sm-landscape:py-3 shadow-xl">
            <OgretmenSesi metin={e.soz} />
            <span className="block text-5xl sm-landscape:text-4xl lg:text-6xl font-black text-slate-800 tracking-wide text-center leading-tight">{e.soz}</span>
          </div>
        ),
        secenekler: cumleSik(e, n, yakin).map((x) => ({ id: x.id, url: x.url })),
      }));
    }} />
);

// --- 7. aşama: Okudum, Anladım. BASARA okuma metinleri (yalnız o derse kadar öğrenilen hecelerle) + elle yazılmış sorular ---
// Her soru: [soru, doğru, çeldirici, çeldirici]. Metin soruda açık kalır (hafıza değil anlama).
// Gökhan Hoca 2026-12-05: şıklar o derse kadar öğrenilen kelimelerden (sarı/yeşil gibi öğrenilmemiş kelime yok); 29. ders "cadı" (metindeki biçim).
type Soru = [string, string, string, string];
const SORULAR: Record<number, Soru[]> = {
  16: [['Sara ne arıyor?', 'kabak', 'araba', 'masa'], ['Kabak ne renk?', 'kara', 'kasa', 'masa']],
  17: [['Sara ne alıyor?', 'mama', 'masa', 'araba'], ['Baba ne alıyor?', 'araba', 'mama', 'masa'], ['İsa ne alıyor?', 'masa', 'mama', 'araba']], // metin 2026-12-07 kitap sırasıyla değişti (al, ka'dan önce)
  18: [['Sara nereye geliyor?', 'maça', 'saça', 'kasaba'], ['Baba ne alıyor?', 'makara', 'kabak', 'araba']],
  19: [['Ata ne alıyor?', 'matara', 'tabak', 'kabak'], ['Tabak ne renk?', 'kara', 'kasa', 'tasa']],
  20: [['Ana ne alıyor?', 'mama', 'tabak', 'matara'], ['İsa ne alıyor?', 'matara', 'masa', 'araba']],
  21: [['Kaya neye bakıyor?', 'arabaya', 'masaya', 'kasaya'], ['Ana kime mama alıyor?', "Oya'ya", "Kaya'ya", "Sara'ya"]],
  22: [['Taha nereye geliyor?', 'sahaya', 'kasaba', 'masaya'], ['Kaya kime bakıyor?', "Taha'ya", "Oya'ya", "Ata'ya"]],
  23: [["Baba Taha'ya ne veriyor?", 'para', 'tabak', 'kabak'], ['Oya neye bakıyor?', 'arabaya', 'masaya', 'sahaya']],
  24: [['Oya ne alıyor?', 'maşa', 'para', 'masa'], ['Taha kime bakıyor?', "Paşa'ya", "Oya'ya", "Kaya'ya"]],
  25: [['Taha nereye geliyor?', 'pazara', 'sahaya', 'kasaba'], ['Ana ne alıyor?', 'kabak', 'makara', 'para']],
  26: [['Hala ne alıyor?', 'salata', 'kabak', 'para'], ['Hala salatayı kime veriyor?', "Sara'ya", "Oya'ya", "Taha'ya"]],
  27: [['Ana ne alıyor?', 'tava', 'baklava', 'salata'], ['Taha nereye geliyor?', 'ovaya', 'pazara', 'sahaya'], ['Baba ne alıyor?', 'baklava', 'tava', 'kabak']],
  28: [['Ana ne aldı?', 'baklava', 'salata', 'kabak'], ['İsa ne istiyor?', 'baklava', 'salata', 'araba'], ['Baba nereye geliyor?', 'pazara', 'sahaya', 'kasaba']],
  29: [['İsa ne aradı?', 'cadı', 'karaca', 'baba'], ['Cadı nereye bakıyor?', 'bacaya', 'ovaya', 'masaya']],
  30: [['Sara nereye bakıyor?', 'rafa', 'masaya', 'arabaya'], ["Baba Sara'ya ne veriyor?", 'kabak', 'baklava', 'araba']], // 2026-12-07 sadeleşti
  31: [['Kaya ne aradı?', 'gaga', 'para', 'tava'], ['Gaga ne renk?', 'kara', 'kafa', 'gara']],
  32: [['Baba garaja ne aldı?', 'araba', 'baklava', 'kabak'], ['Taha bagaja ne aldı?', 'baklava', 'araba', 'salata']],
  33: [['Oya nereye geliyor?', 'yatağa', 'pazara', 'garaja'], ['Ana tabağa ne veriyor?', 'salata', 'baklava', 'kabak'], ['Kaya nereye bakıyor?', 'sağa', 'uzağa', 'tabağa']],
  54: [['Kağan nereye çıktı?', 'dağa', 'ağaca', 'göle'], ['Ağaca ne kondu?', 'kuş', 'kedi', 'kurbağa']], // 2026-12-07 sadeleşti, 2 soru
};
export const OKUMA_METINLERI = Object.entries(SORULAR).map(([id, sorular]) => ({
  id: Number(id), metin: BASARA_LESSONS.find((l) => l.id === Number(id))?.story ?? [], sorular,
})).filter((m) => m.metin.length > 0);

const METIN_SAYISI = 3;
const buyukBas = (s: string) => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);

const MetinKarti: React.FC<{ metin: string[]; soru: string }> = ({ metin, soru }) => (
  <div className="flex w-full max-w-xl flex-col gap-3 sm-landscape:gap-2">
    <div className="relative rounded-3xl bg-amber-50 px-6 py-4 sm-landscape:px-4 sm-landscape:py-2 shadow-xl ring-2 ring-amber-200">
      <OgretmenSesi metin={metin.join(' ')} />
      {metin.map((c, k) => <p key={k} className="text-2xl sm-landscape:text-lg lg:text-3xl font-bold text-slate-800 leading-snug">{c}</p>)}
    </div>
    <div className="relative rounded-2xl bg-sky-500 px-5 py-3 sm-landscape:py-1.5 shadow-lg">
      <p className="text-2xl sm-landscape:text-lg lg:text-3xl font-black text-white text-center">{soru}</p>
    </div>
  </div>
);

export const OkuduguAnla: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <SecimOyunu oyunId="okuduguAnla" sayacAdi="Okudum, Anladım" baslik="Okudum, Anladım" emoji="📖" onBack={onBack}
    secenekSayilari={[2, 3]}
    turlariKur={(n) => karistir(OKUMA_METINLERI).slice(0, METIN_SAYISI).sort((a, b) => a.id - b.id).flatMap((m) =>
      m.sorular.map(([soru, dogru, ...celdirici]): Tur => ({
        soru: 'Soruyu oku, cevabı seç.', dogruId: dogru, dogruSoz: 'Aferin!', yanYana: true,
        sahne: <MetinKarti metin={m.metin} soru={soru} />,
        secenekler: karistir([dogru, ...celdirici.slice(0, n - 1)]).map((x) => ({
          id: x, icerik: <span className="px-2 py-5 sm-landscape:py-3 text-3xl sm-landscape:text-2xl font-black text-slate-800 leading-tight text-center break-words">{buyukBas(x)}</span>,
        })),
      })))} />
);
