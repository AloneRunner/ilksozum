import React, { useEffect, useMemo, useState } from 'react';
import ArrowLeftIcon from '../icons/ArrowLeftIcon.tsx';
import { pdfAdiAyarla } from '../../services/sayac.ts';

// Yazı Defteri (Kaan 2026-12-14: okulda hocanın verdiği ödevin benzeri). Sarı bantlı defter satırları; her satırın başında koyu
// örnek, ardından silik kopyalar (üstünden geçilir), sonra boş yer (kendi yazar). "Kademeli" seçilince bir öğenin satırları
// yukarıdan aşağı silikten boşa doğru gider: ipucunu silikleştirme, en sonda "devamını bağımsız yazar".
// Sayfa tek SVG (birim mm, 194 × 280: A4 eksi 8 mm kenar), ekranda görülen neyse kâğıtta o.

const G = 194, Y = 280;
const KOYU = '#1e293b', ORTA = '#64748b', ACIK = '#cbd5e1', SILIK = '#9ca3af';
// Satır ölçüleri yazı tipine göre (Arial/Roboto: büyük harf ≈ 0,72, küçük harf ≈ 0,52 yazı boyu): yazılan şey çizgilere oturur
const F = 14, UST = 10, BANT = 7.3, ALT = 3; // taban çizgisine göre: üst çizgi, sarı bandın üstü, alt (kuyruk) çizgisi
const SATIR = 14, ARA = 18, ILK_TABAN = 37, SUTUN = 11;
const sutunX = (i: number) => 12 + i * 17;
const YAZI_TIPI = "Arial, Helvetica, 'Liberation Sans', Roboto, sans-serif";

type Icerik = 'cizgi' | 'rakam' | 'harf';
type Destek = 'kademeli' | 'cok' | 'orta' | 'az';

/** Çizgi öğeleri: taban (b) ve sütun ortası (x) verilince yol ve başlangıç noktası */
const CIZGILER: { id: string; ad: string; isaret: string; yol: (x: number, b: number) => { d: string; bas: [number, number] } }[] = [
  { id: 'dik', ad: 'Dik', isaret: '|', yol: (x, b) => ({ d: `M ${x} ${b - UST} V ${b}`, bas: [x, b - UST] }) },
  { id: 'yatay', ad: 'Yatay', isaret: '—', yol: (x, b) => ({ d: `M ${x - 4} ${b - BANT / 2} H ${x + 4}`, bas: [x - 4, b - BANT / 2] }) },
  { id: 'sol', ad: 'Eğik', isaret: '\\', yol: (x, b) => ({ d: `M ${x - 3} ${b - UST} L ${x + 3} ${b}`, bas: [x - 3, b - UST] }) },
  { id: 'sag', ad: 'Eğik', isaret: '/', yol: (x, b) => ({ d: `M ${x + 3} ${b - UST} L ${x - 3} ${b}`, bas: [x + 3, b - UST] }) },
  { id: 'daire', ad: 'Yuvarlak', isaret: '○', yol: (x, b) => { const r = BANT / 2, cy = b - r; return { d: `M ${x} ${cy - r} A ${r} ${r} 0 1 0 ${x} ${cy + r} A ${r} ${r} 0 1 0 ${x} ${cy - r}`, bas: [x, cy - r] }; } },
  { id: 'canak', ad: 'Çanak', isaret: '∪', yol: (x, b) => ({ d: `M ${x - 3.6} ${b - BANT} Q ${x} ${b + BANT} ${x + 3.6} ${b - BANT}`, bas: [x - 3.6, b - BANT] }) },
  { id: 'tepe', ad: 'Tepe', isaret: '∩', yol: (x, b) => ({ d: `M ${x - 3.6} ${b} Q ${x} ${b - 2 * BANT} ${x + 3.6} ${b}`, bas: [x - 3.6, b] }) },
];
const RAKAMLAR = '0123456789'.split('');
const KUCUK = 'a b c ç d e f g ğ h ı i j k l m n o ö p r s ş t u ü v y z'.split(' ');
const BUYUK = KUCUK.map((h) => h.toLocaleUpperCase('tr-TR'));
const DESTEK_AD: Record<Destek, string> = { kademeli: 'Kademeli', cok: 'Hep silik', orta: 'Yarısı silik', az: 'Yalnız örnek' };
const MAKS_SECIM = 7;

/** Satırdaki silik kopya sayısı: 0 = çok (hepsi), 1 = orta (yarısı), 2 = az (yalnız baştaki örnek) */
const silikSayisi = (duzey: number) => (duzey === 0 ? SUTUN - 1 : duzey === 1 ? 5 : 0);

const Satir: React.FC<{ b: number }> = ({ b }) => (
  <g>
    <rect x="4" y={b - BANT} width={G - 8} height={BANT} fill="#fef3c7" />
    <line x1="4" y1={b - UST} x2={G - 4} y2={b - UST} stroke={ACIK} strokeWidth="0.3" />
    <line x1="4" y1={b - BANT} x2={G - 4} y2={b - BANT} stroke="#fcd34d" strokeWidth="0.25" />
    <line x1="4" y1={b} x2={G - 4} y2={b} stroke="#94a3b8" strokeWidth="0.4" />
    <line x1="4" y1={b + ALT} x2={G - 4} y2={b + ALT} stroke={ACIK} strokeWidth="0.25" strokeDasharray="1 1" />
  </g>
);

/** Bir öğenin tek kopyası: örnek (koyu), silik (üstünden geçilir) */
const Oge: React.FC<{ oge: string; icerik: Icerik; x: number; b: number; ornek: boolean }> = ({ oge, icerik, x, b, ornek }) => {
  if (icerik === 'cizgi') {
    const c = CIZGILER.find((k) => k.id === oge); if (!c) return null;
    const { d, bas } = c.yol(x, b);
    return ornek
      ? <g><path d={d} fill="none" stroke={KOYU} strokeWidth="0.9" strokeLinecap="round" /><circle cx={bas[0]} cy={bas[1]} r="0.95" fill="#16a34a" /></g>
      : <path d={d} fill="none" stroke={SILIK} strokeWidth="0.8" strokeLinecap="round" strokeDasharray="0.01 1.5" />;
  }
  return <text x={x} y={b} fontSize={F} fontFamily={YAZI_TIPI} textAnchor="middle" fill={ornek ? KOYU : '#e5e7eb'} stroke={ornek ? 'none' : SILIK} strokeWidth="0.18" strokeDasharray={ornek ? undefined : '0.5 0.5'}>{oge}</text>;
};

const Dugme: React.FC<{ aktif: boolean; onClick: () => void; children: React.ReactNode; kucuk?: boolean }> = ({ aktif, onClick, children, kucuk }) => (
  <button onClick={onClick} className={`rounded-xl font-black ${kucuk ? 'min-w-[2.25rem] px-2 py-1 text-base' : 'px-3 py-1.5 text-sm'} ${aktif ? 'bg-emerald-600 text-white shadow' : 'border border-slate-200 bg-white text-slate-600'}`}>{children}</button>
);

const YaziDefteri: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [icerik, setIcerik] = useState<Icerik>('rakam');
  const [buyukHarf, setBuyukHarf] = useState(false);
  const [secim, setSecim] = useState<Record<Icerik, string[]>>({ cizgi: ['dik', 'sol', 'sag'], rakam: ['1', '2'], harf: ['a', 'e'] });
  const [destek, setDestek] = useState<Destek>('kademeli');

  const secenekler: { id: string; etiket: string }[] = icerik === 'cizgi'
    ? CIZGILER.map((c) => ({ id: c.id, etiket: c.isaret }))
    : icerik === 'rakam' ? RAKAMLAR.map((r) => ({ id: r, etiket: r })) : (buyukHarf ? BUYUK : KUCUK).map((h) => ({ id: h, etiket: h }));
  // harf seçimi küçük/büyük arasında geçişte korunur
  const secili = icerik === 'harf' ? secim.harf.map((h) => (buyukHarf ? h.toLocaleUpperCase('tr-TR') : h)) : secim[icerik];
  const degistir = (id: string) => {
    const anahtar = icerik === 'harf' ? id.toLocaleLowerCase('tr-TR') : id;
    setSecim((s) => {
      const l = s[icerik];
      const yeni = l.includes(anahtar) ? l.filter((k) => k !== anahtar) : l.length >= MAKS_SECIM ? l : [...l, anahtar];
      return { ...s, [icerik]: yeni };
    });
  };

  const adlar = secili.map((o) => (icerik === 'cizgi' ? CIZGILER.find((c) => c.id === o)?.isaret ?? o : o));
  const baslik = `Yazı Defteri${adlar.length ? `: ${adlar.join(', ')}` : ''}`;
  const yonerge = icerik === 'cizgi'
    ? 'Baştaki örneğe bak; yeşil noktadan başla. Noktalı çizgilerin üstünden geç, boş yerlere kendin çiz.'
    : 'Baştaki örneğe bak. Silik yazıların üstünden geç, boş yerlere kendin yaz.';
  useEffect(() => { pdfAdiAyarla(`Yazı Defteri · ${adlar.join(' ') || 'boş'}`); }, [adlar.join(' ')]); // eslint-disable-line react-hooks/exhaustive-deps

  const satirlar = useMemo(() => {
    const n = secili.length, her = n ? Math.max(1, Math.floor(SATIR / n)) : 0;
    return Array.from({ length: SATIR }, (_, s) => {
      const oi = her ? Math.floor(s / her) : n;
      if (oi >= n) return { oge: '', duzey: 2, bos: true }; // artan satırlar boş defter satırı
      const r = s - oi * her;
      const duzey = destek === 'kademeli' ? (her === 1 ? 1 : Math.round((r * 2) / (her - 1))) : destek === 'cok' ? 0 : destek === 'orta' ? 1 : 2;
      return { oge: secili[oi], duzey, bos: false };
    });
  }, [secili.join('|'), destek]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex h-full w-full flex-col bg-slate-100">
      <style>{`
        @page { size: A4; margin: 8mm; }
        @media print {
          body * { visibility: hidden !important; }
          .yd-yazdir, .yd-yazdir * { visibility: visible !important; }
          .yd-yazdir { position: absolute; left: 0; top: 0; width: 100%; }
          .yd-sayfa { box-shadow: none !important; margin: 0 !important; width: 194mm !important; height: 280mm !important; }
        }
      `}</style>

      <div className="shrink-0 space-y-2 bg-white px-3 pb-3 pt-3 shadow print:hidden">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100" aria-label="Geri"><ArrowLeftIcon className="h-6 w-6 text-slate-700" /></button>
          <h1 className="flex-1 text-lg font-black text-slate-800">📝 Yazı Defteri</h1>
          <button onClick={() => window.print()} disabled={!secili.length} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-black text-white shadow disabled:opacity-40">🖨️ Yazdır / PDF</button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Dugme aktif={icerik === 'cizgi'} onClick={() => setIcerik('cizgi')}>〰️ Çizgi</Dugme>
          <Dugme aktif={icerik === 'rakam'} onClick={() => setIcerik('rakam')}>🔢 Rakam</Dugme>
          <Dugme aktif={icerik === 'harf'} onClick={() => setIcerik('harf')}>🔤 Harf</Dugme>
          {icerik === 'harf' && <><span className="ml-2 text-xs font-bold text-slate-500">Harf:</span><Dugme aktif={!buyukHarf} onClick={() => setBuyukHarf(false)}>küçük</Dugme><Dugme aktif={buyukHarf} onClick={() => setBuyukHarf(true)}>BÜYÜK</Dugme></>}
        </div>
        <div className="flex flex-wrap gap-1">
          {secenekler.map((s) => <Dugme key={s.id} kucuk aktif={secili.includes(s.id)} onClick={() => degistir(s.id)}>{s.etiket}</Dugme>)}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-600">
          <span>Destek:</span>
          {(Object.keys(DESTEK_AD) as Destek[]).map((d) => <Dugme key={d} aktif={destek === d} onClick={() => setDestek(d)}>{DESTEK_AD[d]}</Dugme>)}
        </div>
        <p className="text-[11px] font-semibold text-slate-500">
          En çok {MAKS_SECIM} öğe; satırlar seçtiğiniz sırayla paylaşılır. Kademeli: her öğede satırlar aşağı indikçe silik kopyalar azalır, son satırda yalnız baştaki örnek kalır ve devamını çocuk kendi yazar.
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="yd-yazdir mx-auto max-w-[640px]">
          <svg className="yd-sayfa block w-full bg-white shadow-lg" viewBox={`0 0 ${G} ${Y}`} style={{ aspectRatio: `${G} / ${Y}` }} fontFamily="inherit">
            <text x="4" y="10" fontSize="6.4" fontWeight="900" fill={KOYU}>{baslik}</text>
            <text x="4" y="16.5" fontSize="3.3" fontWeight="600" fill={ORTA}>{yonerge}</text>
            <text x="138" y="8" fontSize="2.8" fontWeight="600" fill={ORTA}>Adı:</text><line x1="146" y1="8.4" x2="190" y2="8.4" stroke="#94a3b8" strokeWidth="0.3" strokeDasharray="1 0.8" />
            <line x1="4" y1="20.5" x2="190" y2="20.5" stroke={ACIK} strokeWidth="0.6" />
            <text x="190" y="278.5" fontSize="2.2" fill="#94a3b8" textAnchor="end">İlk Sözüm · ilksozum.ozarik.org</text>
            {satirlar.map((s, i) => {
              const b = ILK_TABAN + i * ARA;
              return (
                <g key={i}>
                  <Satir b={b} />
                  {!s.bos && <Oge oge={s.oge} icerik={icerik} x={sutunX(0)} b={b} ornek />}
                  {!s.bos && Array.from({ length: silikSayisi(s.duzey) }, (_, k) => <Oge key={k} oge={s.oge} icerik={icerik} x={sutunX(k + 1)} b={b} ornek={false} />)}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};

export default YaziDefteri;
