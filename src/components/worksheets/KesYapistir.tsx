import React, { useEffect, useMemo, useState } from 'react';
import ArrowLeftIcon from '../icons/ArrowLeftIcon.tsx';
import { pdfAdiAyarla } from '../../services/sayac.ts';
import { BECERI_RUTINLERI, rutinHazir, ozelUrl } from '../../data/hocaIcerik2.ts';
import { OYKULER } from '../ozel/ozelVeri.ts';

// Kes, Yapıştır, Sırala (Gökhan Hoca 2026-12-05: "El becerisi kısmına kesip basit yapıştırma kısmı gelebilir").
// Uygulamadaki rutin ve öykü resimleri: üstte numaralı boş kutular, altta karışık resimler (kesik çizgili).
// Çocuk resimleri keser, doğru sıraya yapıştırır. Uzun rutin birkaç sayfaya bölünür (her sayfa kendi içinde sıralanır).

interface Kaynak { id: string; ad: string; emoji: string; tur: 'rutin' | 'oyku'; adimlar: { url: string; yazi: string }[] }
const KAYNAKLAR: Kaynak[] = [
  ...BECERI_RUTINLERI.filter(rutinHazir).map((r): Kaynak => ({ id: `r-${r.id}`, ad: r.ad, emoji: r.emoji, tur: 'rutin', adimlar: r.adimlar.map((a) => ({ url: ozelUrl(a.gorsel), yazi: a.yazi })) })),
  ...OYKULER.filter((o) => o.sayfalar.length >= 3).map((o): Kaynak => ({ id: `o-${o.id}`, ad: o.ad, emoji: o.emoji, tur: 'oyku', adimlar: o.sayfalar.map((s) => ({ url: s.url, yazi: s.yazi })) })),
];

const karistir = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Adımları sayfalara eşit böler (en çok n'er): 13 adım, 4'er → 3 + 4 + 3 + 3 */
const bol = <T,>(l: T[], n: number): T[][] => {
  const parca = Math.ceil(l.length / n);
  return Array.from({ length: parca }, (_, p) => l.slice(Math.round((p * l.length) / parca), Math.round(((p + 1) * l.length) / parca)));
};
const DUZEN: Record<number, number> = { 3: 3, 4: 2, 5: 3, 6: 3 }; // sütun sayısı

const Dugme: React.FC<{ aktif: boolean; onClick: () => void; children: React.ReactNode }> = ({ aktif, onClick, children }) => (
  <button onClick={onClick} className={`rounded-xl px-3 py-1.5 text-sm font-black ${aktif ? 'bg-rose-600 text-white shadow' : 'bg-white text-slate-600 border border-slate-200'}`}>{children}</button>
);

const KesYapistir: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [kaynakId, setKaynakId] = useState(KAYNAKLAR[0]?.id ?? '');
  const [enFazla, setEnFazla] = useState<3 | 4 | 6>(4);
  const [yazili, setYazili] = useState(true);
  const [ipucu, setIpucu] = useState(false);
  const [cevap, setCevap] = useState(false);
  const [tohum, setTohum] = useState(0);
  const k = KAYNAKLAR.find((x) => x.id === kaynakId) ?? KAYNAKLAR[0];

  const sayfalar = useMemo(() => {
    if (!k) return [];
    return bol(k.adimlar, enFazla).map((adimlar) => {
      let karisik = karistir(adimlar);
      for (let i = 0; i < 10 && karisik.every((x, j) => x === adimlar[j]); i++) karisik = karistir(adimlar);
      return { adimlar, karisik };
    });
  }, [k, enFazla, tohum]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (k) pdfAdiAyarla(`Kes yapıştır sırala · ${k.ad}`); }, [k]);
  if (!k) return null;

  const kart = (a: { url: string; yazi: string }, kesik: boolean, key: React.Key) => (
    <div key={key} className={`flex min-h-0 flex-col overflow-hidden rounded-lg bg-white ${kesik ? 'border-2 border-dashed border-slate-500' : 'border-2 border-slate-300'}`}>
      <img src={a.url} alt="" className="min-h-0 w-full flex-1 object-cover" />
      {yazili && <div className="shrink-0 px-1 py-0.5 text-center text-[11px] font-bold leading-tight text-slate-700">{a.yazi}</div>}
    </div>
  );

  return (
    <div className="flex h-full w-full flex-col bg-slate-100">
      <style>{`
        @page { size: A4; margin: 8mm; }
        @media print {
          body * { visibility: hidden !important; }
          .ky-yazdir, .ky-yazdir * { visibility: visible !important; }
          .ky-yazdir { position: absolute; left: 0; top: 0; width: 100%; }
          .ky-sayfa { box-shadow: none !important; margin: 0 !important; page-break-after: always; break-after: page; width: 194mm !important; height: 280mm !important; }
          .ky-sayfa:last-child { page-break-after: auto; break-after: auto; }
        }
      `}</style>

      <div className="shrink-0 space-y-2 bg-white px-3 pb-3 pt-3 shadow print:hidden">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100" aria-label="Geri"><ArrowLeftIcon className="h-6 w-6 text-slate-700" /></button>
          <h1 className="flex-1 text-lg font-black text-slate-800">✂️ Kes, Yapıştır, Sırala</h1>
          <button onClick={() => window.print()} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-black text-white shadow">🖨️ Yazdır / PDF</button>
        </div>
        <select value={kaynakId} onChange={(e) => setKaynakId(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700">
          <optgroup label="Kendine Bakım">{KAYNAKLAR.filter((x) => x.tur === 'rutin').map((x) => <option key={x.id} value={x.id}>{x.emoji} {x.ad} ({x.adimlar.length} adım)</option>)}</optgroup>
          <optgroup label="Öyküler">{KAYNAKLAR.filter((x) => x.tur === 'oyku').map((x) => <option key={x.id} value={x.id}>{x.emoji} {x.ad} ({x.adimlar.length} resim)</option>)}</optgroup>
        </select>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-600">
          <span>Sayfada en çok:</span>
          {([3, 4, 6] as const).map((n) => <Dugme key={n} aktif={enFazla === n} onClick={() => setEnFazla(n)}>{n} resim</Dugme>)}
          <Dugme aktif={yazili} onClick={() => setYazili(!yazili)}>Resim altında yazı</Dugme>
          <Dugme aktif={ipucu} onClick={() => setIpucu(!ipucu)}>Kutuda ipucu yazısı</Dugme>
          <Dugme aktif={cevap} onClick={() => setCevap(!cevap)}>✓ Cevap</Dugme>
          <button onClick={() => setTohum(tohum + 1)} className="rounded-lg bg-slate-100 px-2 py-1.5">🔀 Karıştır</button>
        </div>
        <p className="text-[11px] font-semibold text-slate-500">{sayfalar.length > 1 ? `${sayfalar.length} sayfa: her sayfadaki resimler kendi içinde sıralanır.` : '1 sayfa.'} Kalın kâğıda yazdırmak kesmeyi kolaylaştırır.</p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="ky-yazdir mx-auto flex max-w-[640px] flex-col gap-4">
          {sayfalar.map((sayfa, si) => {
            const n = sayfa.adimlar.length, sutun = DUZEN[n] ?? 3, satir = Math.ceil(n / sutun);
            const izgara = { gridTemplateColumns: `repeat(${sutun}, 1fr)`, gridTemplateRows: `repeat(${satir}, 1fr)` };
            const bas = sayfalar.slice(0, si).reduce((t, s) => t + s.adimlar.length, 0);
            return (
              <div key={si} className="ky-sayfa flex min-h-0 w-full flex-col overflow-hidden bg-white p-[5%] shadow-lg" style={{ aspectRatio: '210 / 297' }}>
                <div className="mb-[2%] flex items-start justify-between border-b-2 border-slate-300 pb-2">
                  <div>
                    <div className="text-xl font-black text-slate-800">{k.emoji} {k.ad}{sayfalar.length > 1 ? ` (${si + 1}/${sayfalar.length})` : ''}</div>
                    <div className="text-xs font-semibold text-slate-500">Alttaki resimleri kes. Doğru sıraya yapıştır.</div>
                  </div>
                  <div className="flex flex-col gap-1.5 text-right text-[10px] font-semibold text-slate-500">
                    <div>Adı: <span className="inline-block w-32 border-b border-dashed border-slate-400" /></div>
                    <div>Tarih: <span className="inline-block w-20 border-b border-dashed border-slate-400" /></div>
                  </div>
                </div>
                {/* yapıştırma kutuları */}
                <div className="grid min-h-0 flex-1 gap-[2.5%]" style={izgara}>
                  {sayfa.adimlar.map((a, i) => (
                    <div key={i} className="relative flex min-h-0 flex-col rounded-xl border-[3px] border-slate-700">
                      <span className="absolute left-1 top-1 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-base font-black text-white">{bas + i + 1}</span>
                      {cevap ? <div className="flex min-h-0 flex-1 p-1">{kart(a, false, i)}</div>
                        : <div className="flex flex-1 items-end justify-center p-1">{ipucu && <span className="text-center text-[11px] font-bold leading-tight text-slate-400">{a.yazi}</span>}</div>}
                    </div>
                  ))}
                </div>
                <div className="my-[2.5%] flex items-center gap-2 text-slate-400">
                  <span className="text-xl">✂️</span><span className="flex-1 border-t-2 border-dashed border-slate-400" /><span className="text-[10px] font-bold">Buradan kes</span>
                </div>
                {/* kesilecek resimler */}
                <div className="grid min-h-0 flex-1 gap-[2.5%]" style={izgara}>
                  {sayfa.karisik.map((a, i) => kart(a, true, i))}
                </div>
                <div className="mt-[2%] flex justify-between border-t border-slate-200 pt-1 text-[8px] text-slate-400">
                  <span>İlk Sözüm · ilksozum.ozarik.org</span>
                  <span>Kes, yapıştır, sırala</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default KesYapistir;
