import React, { useMemo } from 'react';
import { OBJECT_CATEGORIES } from '../../constants.ts';
import { kategoriOgeleri } from '../sozluk/KelimeKitabi.tsx';
import { SecimOyunu, karistir, zar, type Tur } from './ozelOrtak.tsx';

// Örüntü (Gökhan Hoca, 2026-12-05: "Matematik kısmında örüntü olmalı"). Renk, şekil, nesne ve sayı örüntüleri.
// Seviye (useSeviye): 2 şık AB · 3 şık AAB, ABB, ABC · 4 şık AABB, ABCD ve sayı dizileri (1 2 3 4, 2 4 6).
// Söz yalnız "Aferin!" (öğe adları kayıtlı değil, az konuşulsun).

type Oge = { id: string; cizim: React.ReactNode };
const SORU = 'Sırada hangisi var?';
const TUR_SAYISI = 8;

const RENKLER = [
  ['kirmizi', '#ef4444'], ['mavi', '#3b82f6'], ['sari', '#facc15'], ['yesil', '#22c55e'], ['mor', '#a855f7'], ['turuncu', '#f97316'],
] as const;
const SEKILLER = ['daire', 'kare', 'ucgen', 'yildiz', 'kalp'] as const;

const SekilCiz: React.FC<{ sekil: typeof SEKILLER[number]; renk: string }> = ({ sekil, renk }) => (
  <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
    {sekil === 'daire' && <circle cx="50" cy="50" r="40" fill={renk} />}
    {sekil === 'kare' && <rect x="12" y="12" width="76" height="76" rx="8" fill={renk} />}
    {sekil === 'ucgen' && <polygon points="50,10 92,88 8,88" fill={renk} strokeLinejoin="round" />}
    {sekil === 'yildiz' && <polygon points="50,6 62,38 96,38 68,58 79,92 50,72 21,92 32,58 4,38 38,38" fill={renk} />}
    {sekil === 'kalp' && <path d="M50 88 C20 66 6 50 6 32 C6 18 18 8 31 8 C40 8 47 13 50 20 C53 13 60 8 69 8 C82 8 94 18 94 32 C94 50 80 66 50 88Z" fill={renk} />}
  </svg>
);

const renkOgeleri = (): Oge[] => RENKLER.map(([id, r]) => ({ id: `r-${id}`, cizim: <SekilCiz sekil="daire" renk={r} /> }));
const sekilOgeleri = (): Oge[] => { const r = RENKLER[zar(RENKLER.length)][1]; return SEKILLER.map((s) => ({ id: `s-${s}`, cizim: <SekilCiz sekil={s} renk={r} /> })); };
const sayiOgesi = (x: number): Oge => ({ id: `n-${x}`, cizim: (
  <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
    <text x="50" y="54" textAnchor="middle" dominantBaseline="middle" fontSize={x > 9 ? 56 : 72} fontWeight={900} fill="#1e293b">{x}</text>
  </svg>
) });

// Birim: "AB", "AAB" gibi; harfler öğe dizinine çevrilir
const BIRIMLER: Record<number, string[]> = { 2: ['AB'], 3: ['AAB', 'ABB', 'ABC'], 4: ['AABB', 'ABCD', 'ABC', 'AABB'] };

export const Oruntu: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const nesneler = useMemo(() => {
    const m = new Map<string, string>();
    for (const k of OBJECT_CATEGORIES) if (!k.disabled) for (const o of kategoriOgeleri(k.id)) if (['elma', 'muz', 'çilek', 'top', 'araba', 'balon', 'ördek', 'kedi'].includes(o.kelime) && !m.has(o.kelime)) m.set(o.kelime, o.url);
    return [...m.entries()].map(([k, url]): Oge => ({ id: `o-${k}`, cizim: <img src={url} alt="" draggable={false} className="h-full w-full rounded-xl object-cover" /> }));
  }, []);

  const turKur = (n: number, i: number): Tur => {
    // 4 şıkta her üç turdan biri sayı dizisi
    if (n === 4 && i % 3 === 2) {
      const adim = zar(2) + 1, bas = 1 + zar(adim === 1 ? 5 : 3);
      const dizi = Array.from({ length: 4 }, (_, k) => bas + k * adim), dogru = bas + 4 * adim;
      const cel = karistir([dogru - adim, dogru + adim, dogru + 1, dogru - 1].filter((x) => x > 0 && x !== dogru)).slice(0, n - 1);
      return turYap(dizi.map(sayiOgesi), sayiOgesi(dogru), cel.map(sayiOgesi));
    }
    const kaynak = [renkOgeleri, sekilOgeleri, () => nesneler][i % 3]();
    const birim = BIRIMLER[n][zar(BIRIMLER[n].length)];
    const harf = [...new Set(birim)];
    const secilen = karistir(kaynak).slice(0, Math.max(harf.length, n));
    const sozluk = new Map(harf.map((h, k) => [h, secilen[k]]));
    const uzunluk = Math.max(birim.length * 2 + 1, 5);
    const dizi = Array.from({ length: uzunluk }, (_, k) => sozluk.get(birim[k % birim.length])!);
    const dogru = sozluk.get(birim[uzunluk % birim.length])!;
    const cel = karistir(secilen.filter((o) => o.id !== dogru.id)).slice(0, n - 1);
    return turYap(dizi, dogru, cel);
  };

  return (
    <SecimOyunu oyunId="oruntu" sayacAdi="Örüntü" baslik="Örüntü" emoji="🔷" onBack={onBack}
      secenekSayilari={[2, 3, 4]}
      turlariKur={(n) => Array.from({ length: TUR_SAYISI }, (_, i) => turKur(n, i))} />
  );
};

// Örüntü tek satırda kalsın (iki satıra kırılınca okunmuyor): kutu boyu öğe sayısına göre küçülür
const turYap = (dizi: Oge[], dogru: Oge, cel: Oge[]): Tur => {
  const n = dizi.length + 1;
  const boy = `min(${YATAY ? 20 : 12}vh, calc((94vw - ${n * 6 + 16}px) / ${n}))`;
  const kutu = (k: React.Key, ic: React.ReactNode, bos = false) => (
    <div key={k} style={{ width: boy, height: boy }} className={`shrink-0 rounded-xl p-1 shadow ${bos ? 'bg-amber-50 border-4 border-dashed border-amber-300 flex items-center justify-center text-3xl font-black text-amber-400' : 'bg-white'}`}>{ic}</div>
  );
  return {
  soru: SORU, dogruId: dogru.id, dogruSoz: 'Aferin!',
  sahne: (
    <div className="flex max-w-full flex-nowrap items-center justify-center gap-1.5 rounded-3xl bg-sky-50 p-2">
      {dizi.map((o, k) => kutu(k, o.cizim))}
      {kutu('bos', '?', true)}
    </div>
  ),
  secenekler: karistir([dogru, ...cel]).map((o) => ({ id: o.id, icerik: <div className="aspect-square w-full p-3 sm-landscape:p-2">{o.cizim}</div> })),
  };
};
const YATAY = typeof window !== 'undefined' && window.matchMedia('(orientation: landscape) and (max-height: 500px)').matches;

export default Oruntu;
