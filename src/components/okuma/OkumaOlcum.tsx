// İsteğe bağlı süre ve doğruluk kaydı (Gökhan Hoca 2026-12-07): "öğretmene bağlı olduğu için öğretmen istediği gibi seçsin".
// Varsayılan kapalı; açılırsa kelime / cümle / piramit / metin adımlarında öğretmen kronometreyi başlatır, çocuk okur,
// öğretmen hatalı okunan kelimeleri sayar ve kaydeder. Aynı adımın önceki okumaları yan yana görünür (tekrarlı okuma: "dün … şimdi …").
// Çocuğa puan ya da süre gösterilmez; çubuk öğretmen içindir. Kayıt öğrenci başına, yalnız bu cihazda; Gelişim raporuna da düşer.
import React, { useEffect, useState } from 'react';
import type { OkumaAdim } from '../../data/okuma/dersler.ts';
import { aktifProfil, oturumYaz } from '../../utils/raporKayit.ts';

const acikAnahtar = (p: string) => `okumaOlcum_acik_v1_${p}`;
const kayitAnahtar = (p: string) => `okumaOlcum_kayit_v1_${p}`;
type Okuma = { t: number; sn: number; d: number; top: number };

export const olcumAcikMi = (p: string = aktifProfil()) => { try { return localStorage.getItem(acikAnahtar(p)) === '1'; } catch { return false; } };
export const olcumAyarla = (acik: boolean, p: string = aktifProfil()) => { try { localStorage.setItem(acikAnahtar(p), acik ? '1' : '0'); } catch { /* yok say */ } };
const okumalar = (anahtar: string): Okuma[] => { try { return (JSON.parse(localStorage.getItem(kayitAnahtar(aktifProfil())) || '{}')[anahtar] || []) as Okuma[]; } catch { return []; } };
const okumaEkle = (anahtar: string, o: Okuma) => {
  const k = kayitAnahtar(aktifProfil());
  try { const h = JSON.parse(localStorage.getItem(k) || '{}'); h[anahtar] = [...(h[anahtar] || []), o].slice(-10); localStorage.setItem(k, JSON.stringify(h)); } catch { /* yok say */ }
};

const kelimeSay = (l: string[]) => l.reduce((s, x) => s + x.split(/\s+/).filter((w) => /[\p{L}]/u.test(w)).length, 0);
/** Ölçülen adımlar ve okunan kelime sayısı */
export const olculenKelime = (a: OkumaAdim): number | null =>
  a.tur === 'kelime' ? a.kelimeler.length + a.isimler.length
    : a.tur === 'cumle' ? kelimeSay(a.cumleler)
      : a.tur === 'metin' || a.tur === 'piramit' ? kelimeSay(a.satirlar) : null;

const tarih = (t: number) => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });

export const OlcumCubugu: React.FC<{ anahtar: string; ad: string; toplam: number }> = ({ anahtar, ad, toplam }) => {
  const [bas, setBas] = useState<number | null>(null);
  const [sn, setSn] = useState<number | null>(null);
  const [simdi, setSimdi] = useState(Date.now());
  const [hata, setHata] = useState(0);
  const [gecmis, setGecmis] = useState(() => okumalar(anahtar));
  const [kaydedildi, setKaydedildi] = useState(false);
  useEffect(() => { if (bas === null) return; const z = setInterval(() => setSimdi(Date.now()), 250); return () => clearInterval(z); }, [bas]);
  const gecen = bas !== null ? Math.round((simdi - bas) / 1000) : sn;
  const kaydet = () => {
    const o = { t: Date.now(), sn: sn ?? 0, d: Math.max(0, toplam - hata), top: toplam };
    okumaEkle(anahtar, o); setGecmis((g) => [...g, o].slice(-10)); setKaydedildi(true);
    oturumYaz({ ad, id: `okuma-olcum:${anahtar}`, sure: o.sn, dogru: o.d, toplam, ipucu: 0, yanlis: hata, hatalar: [] });
  };
  return (
    <div className="w-full max-w-2xl mt-3 rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-200 text-slate-700">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs font-black text-slate-500">⏱ Öğretmen:</span>
        {bas === null
          ? <button onClick={() => { setBas(Date.now()); setSimdi(Date.now()); setSn(null); setKaydedildi(false); }} className="rounded-xl bg-sky-500 px-3 py-1.5 text-sm font-black text-white active:scale-95">{sn === null ? 'Başlat' : 'Yeniden'}</button>
          : <button onClick={() => { setSn(Math.round((Date.now() - bas) / 1000)); setBas(null); }} className="rounded-xl bg-rose-500 px-3 py-1.5 text-sm font-black text-white active:scale-95">Bitir</button>}
        <span className="min-w-[4rem] text-center text-lg font-black tabular-nums">{gecen ?? 0} sn</span>
        <span className="flex items-center gap-1 text-sm font-bold">
          Hatalı
          <button onClick={() => setHata(Math.max(0, hata - 1))} className="h-7 w-7 rounded-full bg-white font-black shadow-sm" aria-label="Hata azalt">−</button>
          <span className="w-5 text-center font-black">{hata}</span>
          <button onClick={() => setHata(Math.min(toplam, hata + 1))} className="h-7 w-7 rounded-full bg-white font-black shadow-sm" aria-label="Hata ekle">+</button>
        </span>
        <span className="text-sm font-black">Doğru {Math.max(0, toplam - hata)}/{toplam}</span>
        <button onClick={kaydet} disabled={sn === null || kaydedildi} className="rounded-xl bg-emerald-500 px-3 py-1.5 text-sm font-black text-white disabled:opacity-40 active:scale-95">{kaydedildi ? 'Kaydedildi ✓' : 'Kaydet'}</button>
      </div>
      {gecmis.length > 0 && (
        <p className="mt-1.5 text-center text-xs font-semibold text-slate-500">
          Önceki okumalar: {gecmis.slice(-4).map((g) => `${tarih(g.t)} ${g.sn} sn, ${g.d}/${g.top}`).join(' · ')}
        </p>
      )}
    </div>
  );
};
