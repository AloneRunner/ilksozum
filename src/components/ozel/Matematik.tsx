import React, { useEffect, useMemo, useState } from 'react';
import { OBJECT_CATEGORIES } from '../../constants.ts';
import { kategoriOgeleri } from '../sozluk/KelimeKitabi.tsx';
import { speak } from '../../services/speechService.ts';
import {
  SAYI_ADLARI, CIKARMA_SORU, cikarmaDogru, KAC_TANE_SORU, kacTaneDogru, taneBulSoru, taneBulDogru,
  BUYUK_SORU, EN_BUYUK_SORU, buyukDogru, enBuyukDogru,
} from './ozelVeri.ts';
import { SecimOyunu, karistir, zar, sikKur, type Tur } from './ozelOrtak.tsx';

// Matematik ekleri (Gökhan Hoca 2026-11-23): Çıkarma, Sayı ve Nesne, Hangi Sayı Büyük?
// Toplama ile aynı nesneler ve aynı "dokun, say" düzeni; seviyeye göre en çok 5, 7, 10.
const NESNELER = ['elma', 'muz', 'çilek', 'portakal', 'armut', 'top', 'araba', 'balon', 'ördek']; // kalem yok: ince, küçük görünüyor
const TUR_SAYISI = 8;
const ENCOK: Record<number, number> = { 2: 5, 3: 7, 4: 10 };
const ilkBuyuk = (s: string) => s.replace(/^./, (c) => c.toLocaleUpperCase('tr-TR'));

const useNesneResimleri = () => useMemo(() => {
  const m = new Map<string, string>();
  for (const k of OBJECT_CATEGORIES) if (!k.disabled) for (const o of kategoriOgeleri(k.id)) if (NESNELER.includes(o.kelime) && !m.has(o.kelime)) m.set(o.kelime, o.url);
  return [...m.values()];
}, []);

const rakam = (x: number) => <span className="py-4 sm-landscape:py-2 text-6xl sm-landscape:text-5xl font-black text-sky-700">{x}</span>;

// Dokununca sırayla sayılan nesne grubu. gidenler: çıkarmada uçup giden nesneler (sayılmaz, dokunulmaz)
const SayilanGrup: React.FC<{ url: string; n: number; gidenler?: number }> = ({ url, n, gidenler = 0 }) => {
  const [sayilan, setSayilan] = useState<number[]>([]);
  const [gitti, setGitti] = useState(false);
  useEffect(() => { if (!gidenler) return; const z = setTimeout(() => setGitti(true), 900); return () => clearTimeout(z); }, [gidenler]);
  const say = (k: number) => {
    if (sayilan.includes(k) || (k >= n - gidenler && gidenler)) return;
    const y = [...sayilan, k];
    setSayilan(y);
    void speak(ilkBuyuk(SAYI_ADLARI[y.length]));
  };
  return (
    <div className="flex w-fit max-w-[min(92vw,56rem)] flex-wrap justify-center gap-1.5 rounded-3xl bg-sky-50 p-2">
      {Array.from({ length: n }, (_, k) => {
        const giden = gidenler > 0 && k >= n - gidenler, sira = sayilan.indexOf(k);
        return (
          <button key={k} onClick={() => say(k)}
            className={`relative h-[min(13vh,17vw)] w-[min(13vh,17vw)] ${n <= 7 ? 'sm-landscape:h-[min(26vh,11vw)] sm-landscape:w-[min(26vh,11vw)]' : 'sm-landscape:h-[min(19vh,8vw)] sm-landscape:w-[min(19vh,8vw)]'} rounded-2xl bg-white shadow overflow-hidden transition-all duration-1000 ${giden && gitti ? '' : 'active:scale-95'} ${sira >= 0 ? 'ring-4 ring-emerald-400' : ''}`}>
            <img src={url} alt="" draggable={false} className={`h-full w-full object-cover transition-all duration-1000 ${giden && gitti ? 'opacity-25 grayscale' : ''}`} />
            {giden && gitti && <span className="absolute inset-0 flex items-center justify-center text-5xl font-black text-rose-500">✕</span>}
            {sira >= 0 && <span className="absolute right-0.5 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-sm font-black text-white">{sira + 1}</span>}
          </button>
        );
      })}
    </div>
  );
};

// Şıkta küçük nesne grubu (Sayı ve Nesne: "Dört tane olanı bul")
const KucukGrup: React.FC<{ url: string; n: number }> = ({ url, n }) => (
  <div className="flex min-h-[18vh] flex-wrap content-center justify-center gap-1 p-2">
    {Array.from({ length: n }, (_, k) => <img key={k} src={url} alt="" draggable={false} className="h-[min(6.5vh,8vw)] w-[min(6.5vh,8vw)] sm-landscape:h-[8vh] sm-landscape:w-[8vh] rounded-lg object-cover" />)}
  </div>
);

// Rakamın altında noktalar (Hangi Sayı Büyük?): beşerli sıra, sayıyı görerek karşılaştırsın
const NoktaliSayi: React.FC<{ x: number }> = ({ x }) => (
  <span className="flex flex-col items-center gap-2 py-3">
    <span className="text-6xl sm-landscape:text-5xl font-black text-sky-700 leading-none">{x}</span>
    <span className="grid grid-cols-5 gap-1">{Array.from({ length: x }, (_, k) => <span key={k} className="h-3.5 w-3.5 rounded-full bg-amber-400" />)}</span>
  </span>
);

export const Cikarma: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const resimler = useNesneResimleri();
  return (
    <SecimOyunu oyunId="cikarma" sayacAdi="Çıkarma" baslik="Çıkarma" emoji="➖" onBack={onBack}
      secenekSayilari={[2, 3, 4]}
      turlariKur={(n) => Array.from({ length: TUR_SAYISI }, (): Tur => {
        const t = 2 + zar(ENCOK[n] - 1), giden = 1 + zar(t - 1), kalan = t - giden;
        const url = karistir(resimler)[0];
        const yakin = Array.from({ length: 10 }, (_, k) => k + 1).filter((x) => Math.abs(x - kalan) <= 2);
        return {
          soru: CIKARMA_SORU, dogruId: String(kalan), dogruSoz: cikarmaDogru(kalan),
          sahne: <div className="flex flex-col items-center gap-2"><SayilanGrup url={url} n={t} gidenler={giden} /><span className="text-3xl font-black text-slate-500">{t} − {giden}</span></div>,
          secenekler: sikKur(kalan, yakin, n).sort((x, y) => x - y).map((x) => ({ id: String(x), icerik: rakam(x) })),
        };
      })} />
  );
};

// İki tür soru sırayla: "Kaç tane var?" (nesneler → rakam) ve "Dört tane olanı bul." (rakam → nesne grubu)
export const SayiNesne: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const resimler = useNesneResimleri();
  return (
    <SecimOyunu oyunId="sayiNesne" sayacAdi="Sayı ve Nesne" baslik="Sayı ve Nesne" emoji="🔟" onBack={onBack}
      secenekSayilari={[2, 3, 4]}
      turlariKur={(n) => Array.from({ length: TUR_SAYISI }, (_, i): Tur => {
        const t = 1 + zar(ENCOK[n]);
        const url = karistir(resimler)[0];
        const havuz = Array.from({ length: ENCOK[n] }, (_, k) => k + 1);
        const siklar = sikKur(t, havuz, n).sort((x, y) => x - y);
        if (i % 2 === 0) return {
          soru: KAC_TANE_SORU, dogruId: String(t), dogruSoz: kacTaneDogru(t),
          sahne: <SayilanGrup url={url} n={t} />,
          secenekler: siklar.map((x) => ({ id: String(x), icerik: rakam(x) })),
        };
        return {
          soru: taneBulSoru(t), dogruId: String(t), dogruSoz: taneBulDogru(t), ustYazi: String(t),
          secenekler: karistir(siklar).map((x) => ({ id: String(x), icerik: <KucukGrup url={url} n={x} /> })),
        };
      })} />
  );
};

export const HangisiBuyuk: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <SecimOyunu oyunId="hangisiBuyuk" sayacAdi="Hangi Sayı Büyük?" baslik="Hangi Sayı Büyük?" emoji="🔝" onBack={onBack}
    secenekSayilari={[2, 3]}
    turlariKur={(n) => Array.from({ length: TUR_SAYISI }, (): Tur => {
      const ust = n === 2 ? 6 : 10; // önce 1-6, sonra 1-10
      const sayilar = karistir(Array.from({ length: ust }, (_, k) => k + 1)).slice(0, n);
      const enb = Math.max(...sayilar);
      return {
        soru: n === 2 ? BUYUK_SORU : EN_BUYUK_SORU, dogruId: String(enb), dogruSoz: n === 2 ? buyukDogru(enb) : enBuyukDogru(enb),
        secenekler: sayilar.map((x) => ({ id: String(x), icerik: <NoktaliSayi x={x} /> })),
      };
    })} />
);

// --- Rakam ve Sayı Eşleştirme (Gökhan Hoca, 2026-12-05) ---
// Rakam: 0–9 (önce 1–5, sonra 0–9, en son karışan çiftler 6/9, 2/5, 1/7, 3/8). Sayı: 10 ve üstü (önce 10–20, sonra
// onluklar, en son 21–99 ve ters basamaklı çeldirici 12/21). İki tür soru sırayla: "Aynısını bul." (üstte örnek) ve
// "Beş hangisi?" (yalnız adı söylenir; adının kaydı olan sayılarda).
const BIRLER = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
const sayiAdi = (x: number) => x < 10 ? BIRLER[x] : [ONLAR[Math.floor(x / 10)], x % 10 ? BIRLER[x % 10] : ''].filter(Boolean).join(' ');
// Gökçe kaydı olan sayılar: 0–20 ve onluklar ("Beş hangisi?", "Evet, bu beş.")
const kayitli = (x: number) => x <= 20 || (x < 100 && x % 10 === 0);
const AYNISINI = 'Aynısını bul.';
const KARISAN: Record<number, number[]> = { 6: [9], 9: [6], 2: [5], 5: [2], 1: [7], 7: [1], 3: [8], 8: [3, 0], 0: [8] };
const buyukRakam = (x: number) => <span className="py-3 sm-landscape:py-1 text-7xl sm-landscape:text-6xl lg:text-8xl font-black text-slate-800 leading-none tabular-nums">{x}</span>;

const eslestirmeTuru = (dogru: number, cel: number[], soruTuru: 'ayni' | 'ad'): Tur => {
  const ad = soruTuru === 'ad' && kayitli(dogru);
  return {
    soru: ad ? `${ilkBuyuk(sayiAdi(dogru))} hangisi?` : AYNISINI,
    ustYazi: ad ? undefined : String(dogru), yanYana: true,
    dogruId: String(dogru), dogruSoz: kayitli(dogru) ? `Evet, bu ${sayiAdi(dogru)}.` : 'Aferin!',
    secenekler: karistir([dogru, ...cel]).map((x) => ({ id: String(x), icerik: buyukRakam(x) })),
  };
};

export const RakamEslestirme: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <SecimOyunu oyunId="rakamEslestirme" sayacAdi="Rakam Eşleştirme" baslik="Rakam Eşleştirme" emoji="🔢" onBack={onBack}
    secenekSayilari={[2, 3, 4]}
    turlariKur={(n) => {
      // Seviye: 2 şık 1–5 · 3 şık 0–9 · 4 şık 0–9 ve karışan çiftler (6/9, 2/5...)
      const seviye = n - 2;
      const havuz = seviye === 0 ? [1, 2, 3, 4, 5] : BIRLER.map((_, k) => k);
      const sira = karistir(havuz.flatMap((x) => [x, x])).slice(0, TUR_SAYISI);
      return sira.map((d, i): Tur => {
        const zor = seviye === 2 ? (KARISAN[d] || []).slice(0, n - 1) : [];
        const cel = [...zor, ...karistir(havuz.filter((x) => x !== d && !zor.includes(x)))].slice(0, n - 1);
        return eslestirmeTuru(d, cel, i % 2 === 0 ? 'ayni' : 'ad');
      });
    }} />
);

const tersi = (x: number) => (x % 10) * 10 + Math.floor(x / 10);
export const SayiEslestirme: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <SecimOyunu oyunId="sayiEslestirme" sayacAdi="Sayı Eşleştirme" baslik="Sayı Eşleştirme" emoji="💯" onBack={onBack}
    secenekSayilari={[2, 3, 4]}
    turlariKur={(n) => Array.from({ length: TUR_SAYISI }, (_, i): Tur => {
      if (n === 2) { // 10–20
        const d = 10 + zar(11);
        return eslestirmeTuru(d, sikKur(d, Array.from({ length: 11 }, (_, k) => 10 + k), 2).filter((x) => x !== d), i % 2 ? 'ad' : 'ayni');
      }
      if (n === 3) { // onluklar ve 10–20 karışık
        const onluk = i % 2 === 0, d = onluk ? 10 * (1 + zar(9)) : 11 + zar(9);
        const havuz = onluk ? ONLAR.map((_, k) => k * 10).filter((x) => x >= 10) : Array.from({ length: 10 }, (_, k) => 11 + k);
        return eslestirmeTuru(d, sikKur(d, havuz, 3).filter((x) => x !== d), i % 4 < 2 ? 'ayni' : 'ad');
      }
      // 21–99: ters basamaklı ve aynı onluktan çeldirici; adı kayıtlı değil → yalnız "Aynısını bul."
      let d = 21 + zar(79); while (d % 10 === 0 || d % 11 === 0) d = 21 + zar(79);
      const aday = [tersi(d), d + 1, d - 1, d + 10, d - 10].filter((x) => x >= 10 && x <= 99 && x !== d);
      return eslestirmeTuru(d, [...new Set(aday)].slice(0, 3), 'ayni');
    })} />
);
