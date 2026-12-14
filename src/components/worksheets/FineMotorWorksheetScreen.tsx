import React, { useEffect, useMemo, useState } from 'react';
import ArrowLeftIcon from '../icons/ArrowLeftIcon.tsx';
import { pdfAdiAyarla } from '../../services/sayac.ts';

// İnce motor kâğıtları: Çizgi, Makas, Boyama (baştan yazıldı 2026-12-07; Kaan: "makas etkinliği çok kötü olmuş").
// Eski hâli: kapalı şekiller sayfanın ortasındaydı (makasla kenardan girilemiyordu), kare ile yıldız üst üste biniyordu,
// çıktı 2 sayfaydı (ilki boş), boyamada kaydırma çubuğu basılıyordu.
// Şimdi sayfanın tamamı tek SVG (birim mm, 194 × 280: A4 eksi 8 mm kenar) → ekranda görülen neyse kâğıtta o, hep tek sayfa.
// Makas, makas becerisinin öğretim sırasıyla 6 basamak: kırpma → düz → zikzak → dalga → şekil → sarmal.
// Her kesme çizgisi kâğıdın kenarından başlar (makas işareti); kalın çizgi seçeneği yeni başlayan için geniş yol verir.

type Tur = 'cizgi' | 'makas' | 'boyama';
const G = 194, Y = 280;
const KOYU = '#334155', ORTA = '#64748b', ACIK = '#cbd5e1';

const karistir = <T,>(a: T[], tohum: number): T[] => { // tohumlu: aynı tohum aynı sıra (her çizimde yeniden karışmasın)
  const b = [...a]; let s = (tohum + 1) * 9301 + 49297;
  for (let i = b.length - 1; i > 0; i--) { s = (s * 233280 + 12345) % 2147483647; const j = s % (i + 1); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

const CIFTLER: [string, string][] = [['🐝', '🌻'], ['🐭', '🧀'], ['🐶', '🦴'], ['🚗', '🏠'], ['🐵', '🍌'], ['🚀', '🌙'], ['🐰', '🥕'], ['🐱', '🥛'], ['🐦', '🌳'], ['🐸', '🪷']];
const HEDEFLER = ['🌼', '🍎', '⭐', '🎈', '🍓', '🐞', '🌻', '🍒', '🐟'];

/** Makas işareti (uçları yukarı bakar; aci ile döner). Emoji yerine çizim: siyah-beyaz yazıcıda da net. */
const Makas: React.FC<{ x: number; y: number; aci?: number; b?: number }> = ({ x, y, aci = 0, b = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${b})`} stroke={KOYU} strokeLinecap="round" fill="none">
    <line x1="-1.2" y1="1" x2="2.4" y2="-7.5" strokeWidth="1.2" /><line x1="1.2" y1="1" x2="-2.4" y2="-7.5" strokeWidth="1.2" />
    <circle cx="-2.4" cy="3" r="2" strokeWidth="1.1" fill="white" /><circle cx="2.4" cy="3" r="2" strokeWidth="1.1" fill="white" />
  </g>
);

/** Kesme çizgisi: kalın = açık gri geniş yol + ortasında kesik çizgi; ince = yalnız kesik çizgi */
const Kes: React.FC<{ d: string; kalin: boolean }> = ({ d, kalin }) => (
  <>
    {kalin && <path d={d} fill="none" stroke={ACIK} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />}
    <path d={d} fill="none" stroke={KOYU} strokeWidth={kalin ? 0.9 : 0.7} strokeDasharray="3.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
  </>
);
const Emoji: React.FC<{ x: number; y: number; b?: number; children: string }> = ({ x, y, b = 10, children }) => (
  <text x={x} y={y} fontSize={b} textAnchor="middle" dominantBaseline="central">{children}</text>
);

// ───────── MAKAS ─────────
const MAKAS_BASAMAK = [
  { ad: 'Kırp', yonerge: 'Kısa çizgileri resme kadar kes. Her çizgi tek kırpma.' },
  { ad: 'Düz', yonerge: 'Makas işaretinden başla. Çizginin üstünden resme kadar kes.' },
  { ad: 'Zikzak', yonerge: 'Köşeye gelince dur. Kâğıdı çevir, kesmeye devam et.' },
  { ad: 'Dalga', yonerge: 'Eğri çizgiyi yavaş yavaş kes. Kâğıdı öbür elinle çevir.' },
  { ad: 'Şekil', yonerge: 'Makas işaretinden gir. Şeklin çevresini dolaşarak kes.' },
  { ad: 'Sarmal', yonerge: 'Dıştan başla. Çizgiyi izleyerek ortadaki resme kadar kes.' },
];

const makasCiz = (basamak: number, tohum: number, kalin: boolean): React.ReactNode => {
  const hedef = karistir(HEDEFLER, tohum);
  if (basamak === 0) {
    // Kırpma: 4 şerit; yetişkin şeritleri ayırır, çocuk alt kenardan kısa çizgileri kırpar (çizgi boyu 15 → 25 → 38 → 50 mm)
    return [0, 1, 2, 3].map((s) => {
      const alt = [68, 124, 192, 272][s], boy = [15, 25, 38, 50][s], n = 9;
      return (
        <g key={s}>
          <line x1="0" y1={alt} x2={G} y2={alt} stroke={ORTA} strokeWidth="0.5" />
          <text x={G - 3} y={alt + 3.4} fontSize="2.5" textAnchor="end" fill={ORTA} fontWeight="700">Yetişkin bu çizgiden keser, çocuk kısa çizgileri kırpar</text>
          {Array.from({ length: n }, (_, i) => {
            const x = 17 + i * 20;
            return (
              <g key={i}>
                <Kes d={`M ${x} ${alt} V ${alt - boy}`} kalin={kalin} />
                <circle cx={x} cy={alt - boy} r="1.3" fill={KOYU} />
                <Emoji x={x} y={alt - boy - 7} b={8}>{hedef[(i + s * 2) % hedef.length]}</Emoji>
              </g>
            );
          })}
          <Makas x={8} y={alt - 5} b={0.8} />
        </g>
      );
    });
  }
  const alt = Y; // kesme çizgisi sayfanın alt kenarına kadar iner: makas kâğıdın kenarından girer
  if (basamak === 1) {
    // Düz: alt kenardan yukarı 5 çizgi (çeşit 2: hafif eğik)
    return [0, 1, 2, 3, 4].map((i) => {
      const x = 22 + i * 37.5, kay = tohum % 2 === 1 ? (i % 2 ? 11 : -11) : 0;
      return (
        <g key={i}>
          <Kes d={`M ${x} ${alt} L ${x + kay} 50`} kalin={kalin} />
          <Makas x={x - 7} y={alt - 6} b={0.9} />
          <Emoji x={x + kay} y={40} b={11}>{hedef[i]}</Emoji>
        </g>
      );
    });
  }
  if (basamak === 2) {
    // Zikzak (çeşit 2: merdiven, dik köşeler)
    return [0, 1, 2, 3].map((i) => {
      const x = 28 + i * 46; let d = `M ${x} ${alt} V ${alt - 14}`;
      if (tohum % 2 === 0) { for (let k = 0, y = alt - 14; k < 7; k++) { y -= 28; d += ` L ${x + (k % 2 ? -11 : 11)} ${y}`; } d += ` L ${x} 50`; }
      else { for (let k = 0, y = alt - 14; k < 4; k++) { const yon = k % 2 ? -1 : 1; d += ` H ${x + yon * 11} V ${y - 25} H ${x} V ${y - 50}`; y -= 50; } d += ' V 50'; }
      return <g key={i}><Kes d={d} kalin={kalin} /><Makas x={x - 7} y={alt - 6} b={0.9} /><Emoji x={x} y={40} b={11}>{hedef[i]}</Emoji></g>;
    });
  }
  if (basamak === 3) {
    // Dalga (çeşit 2: daha geniş, 3 yol)
    const genis = tohum % 2 === 1, n = genis ? 3 : 4, a = genis ? 20 : 13, yarim = genis ? 50 : 34;
    return Array.from({ length: n }, (_, i) => {
      const x = genis ? 36 + i * 61 : 28 + i * 46; let d = `M ${x} ${alt} V ${alt - 10}`, y = alt - 10, k = 0;
      for (; y - yarim >= 52; k++) { d += ` Q ${x + (k % 2 ? -a : a)} ${y - yarim / 2} ${x} ${y - yarim}`; y -= yarim; }
      d += ` V 50`;
      return <g key={i}><Kes d={d} kalin={kalin} /><Makas x={x - 7} y={alt - 6} b={0.9} /><Emoji x={x} y={40} b={11}>{hedef[i]}</Emoji></g>;
    });
  }
  if (basamak === 4) {
    // Şekil: 4 büyük şekil; her birine kâğıdın yan kenarından giriş çizgisi (makas oradan başlar)
    type Sekil = (cx: number, cy: number) => { d: string; sol: [number, number]; sag: [number, number] };
    const yildiz = (cx: number, cy: number, R: number, r: number) => Array.from({ length: 10 }, (_, k) => { const t = (-90 + k * 36) * Math.PI / 180, q = k % 2 ? r : R; return `${k ? 'L' : 'M'} ${(cx + q * Math.cos(t)).toFixed(1)} ${(cy + q * Math.sin(t)).toFixed(1)}`; }).join(' ') + ' Z';
    const S: Record<string, Sekil> = {
      kare: (x, y) => ({ d: `M ${x - 34} ${y - 34} h 68 v 68 h -68 Z`, sol: [x - 34, y], sag: [x + 34, y] }),
      daire: (x, y) => ({ d: `M ${x - 36} ${y} a 36 36 0 1 0 72 0 a 36 36 0 1 0 -72 0 Z`, sol: [x - 36, y], sag: [x + 36, y] }),
      ucgen: (x, y) => ({ d: `M ${x} ${y - 36} L ${x + 38} ${y + 30} L ${x - 38} ${y + 30} Z`, sol: [x - 38, y + 30], sag: [x + 38, y + 30] }),
      dikdortgen: (x, y) => ({ d: `M ${x - 38} ${y - 25} h 76 v 50 h -76 Z`, sol: [x - 38, y], sag: [x + 38, y] }),
      oval: (x, y) => ({ d: `M ${x - 38} ${y} a 38 27 0 1 0 76 0 a 38 27 0 1 0 -76 0 Z`, sol: [x - 38, y], sag: [x + 38, y] }),
      ev: (x, y) => ({ d: `M ${x - 32} ${y + 34} V ${y - 6} L ${x} ${y - 36} L ${x + 32} ${y - 6} V ${y + 34} Z`, sol: [x - 32, y + 14], sag: [x + 32, y + 14] }),
      kalp: (x, y) => ({ d: `M ${x} ${y + 37} C ${x - 58} ${y - 2} ${x - 35} ${y - 48} ${x} ${y - 18} C ${x + 35} ${y - 48} ${x + 58} ${y - 2} ${x} ${y + 37} Z`, sol: [x - 35, y - 12.6], sag: [x + 35, y - 12.6] }),
      yildiz: (x, y) => ({ d: yildiz(x, y, 39, 17), sol: [x - 37.1, y - 12.1], sag: [x + 37.1, y - 12.1] }),
    };
    const takim = tohum % 2 === 0 ? ['kare', 'ucgen', 'daire', 'dikdortgen'] : ['oval', 'ev', 'kalp', 'yildiz'];
    return takim.map((ad, i) => {
      const solda = i % 2 === 0, cx = solda ? 55 : 139, cy = i < 2 ? 92 : 205;
      const s = S[ad](cx, cy), [gx, gy] = solda ? s.sol : s.sag, kenar = solda ? 0 : G;
      return (
        <g key={ad}>
          <Kes d={`M ${kenar} ${gy} H ${gx}`} kalin={kalin} />
          <Kes d={s.d} kalin={kalin} />
          <Makas x={solda ? 7 : G - 7} y={gy - 7} aci={solda ? 90 : -90} b={0.9} />
        </g>
      );
    });
  }
  // Sarmal: alt kenardan girer, dıştan içe döner (çeşit 2: ters yön); turlar arası 26 mm
  const cx = 97, cy = 148, yon = tohum % 2 === 0 ? 1 : -1, R = 82, adim = 26, tur = 2.6;
  let d = `M ${cx} ${alt} V ${cy + R}`;
  for (let k = 1; k <= 160; k++) { const t = (k / 160) * tur * 2 * Math.PI, r = R - adim * t / (2 * Math.PI), a = Math.PI / 2 + yon * t; d += ` L ${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`; }
  return <g><Kes d={d} kalin={kalin} /><Makas x={cx - 7} y={alt - 6} b={0.9} /><Emoji x={cx} y={cy} b={16}>{['🐌', '🍭', '🌀', '🐍'][tohum % 4 === 2 ? 1 : tohum % 4 === 3 ? 3 : 0]}</Emoji></g>;
};

// ───────── ÇİZGİ ─────────
const CIZGI_YONERGE = 'Yeşil noktadan başla. Kesik çizginin üstünden kalemle git.';
const cizgiYol = (zorluk: number, i: number, tohum: number, y: number): string => {
  const x0 = 30, x1 = 164, w = x1 - x0;
  if (zorluk === 0) return `M ${x0} ${y} H ${x1}`;
  const tip = zorluk === 1 ? (i + tohum) % 2 : 2 + ((i + tohum) % 3);
  if (tip === 0) { let d = `M ${x0} ${y}`; for (let k = 1; k <= 8; k++) d += ` L ${x0 + (w * k) / 8} ${k === 8 ? y : y + (k % 2 ? -10 : 10)}`; return d; } // zikzak
  if (tip === 1) { let d = `M ${x0} ${y}`; for (let k = 0; k < 4; k++) d += ` Q ${x0 + (w * (k + 0.5)) / 4} ${y + (k % 2 ? 22 : -22)} ${x0 + (w * (k + 1)) / 4} ${y}`; return d; } // geniş dalga
  if (tip === 2) { let d = `M ${x0} ${y}`; for (let k = 0; k < 8; k++) d += ` Q ${x0 + (w * (k + 0.5)) / 8} ${y + (k % 2 ? 20 : -20)} ${x0 + (w * (k + 1)) / 8} ${y}`; return d; } // sık dalga
  if (tip === 3) { let d = `M ${x0} ${y + 9}`; const a = w / 9; for (let k = 0; k < 9; k++) d += k % 2 ? ` V ${y + 9} H ${x0 + a * (k + 1)}` : ` V ${y - 9} H ${x0 + a * (k + 1)}`; return d + ` V ${y + 9}`; } // kale
  let d = `M ${x0} ${y + 6}`; const a = w / 5; // düğüm (ilmek)
  for (let k = 0; k < 5; k++) { const bx = x0 + a * k; d += ` C ${bx + a * 0.9} ${y + 6} ${bx + a * 0.9} ${y - 14} ${bx + a * 0.5} ${y - 14} C ${bx + a * 0.1} ${y - 14} ${bx + a * 0.1} ${y + 6} ${bx + a} ${y + 6}`; }
  return d;
};
const cizgiCiz = (zorluk: number, tohum: number, kalin: boolean): React.ReactNode => {
  const ciftler = karistir(CIFTLER, tohum).slice(0, 6);
  return ciftler.map(([a, b], i) => {
    const y = 48 + i * 40.5, d = cizgiYol(zorluk, i, tohum, y), basY = zorluk === 2 && d.startsWith(`M 30 ${y + 9}`) ? y + 9 : zorluk === 2 && d.startsWith(`M 30 ${y + 6}`) ? y + 6 : y;
    return (
      <g key={i}>
        <Emoji x={15} y={y} b={12}>{a}</Emoji>
        {kalin && <path d={d} fill="none" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
        <path d={d} fill="none" stroke={ORTA} strokeWidth={kalin ? 1.3 : 0.9} strokeDasharray="3 2.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={30} cy={basY} r="2" fill="#16a34a" />
        <Emoji x={179} y={y} b={12}>{b}</Emoji>
      </g>
    );
  });
};

// ───────── BOYAMA ───────── (180 × 200 kutuda, kalın dış çizgili büyük şekiller: sınırın içini boyama)
const yildizNokta = (cx: number, cy: number, R: number, r: number) => Array.from({ length: 10 }, (_, k) => { const t = (-90 + k * 36) * Math.PI / 180, q = k % 2 ? r : R; return `${(cx + q * Math.cos(t)).toFixed(1)},${(cy + q * Math.sin(t)).toFixed(1)}`; }).join(' ');
const BOYAMA: { ad: string; ciz: React.ReactNode }[] = [
  { ad: 'Elma', ciz: <><path d="M90 62 C 60 34 20 54 22 104 C 24 158 60 192 90 176 C 120 192 156 158 158 104 C 160 54 120 34 90 62 Z" /><path d="M90 62 C 90 42 96 30 104 22" fill="none" /><path d="M100 36 C 116 16 142 20 148 28 C 138 48 114 50 100 36 Z" /></> },
  { ad: 'Balon', ciz: <><ellipse cx="90" cy="76" rx="54" ry="66" /><path d="M90 142 l -8 11 h 16 Z" /><path d="M90 153 C 68 170 112 182 88 198" fill="none" /></> },
  { ad: 'Ev', ciz: <><rect x="116" y="38" width="16" height="36" /><rect x="38" y="96" width="104" height="94" /><polygon points="24,98 90,30 156,98" /><rect x="76" y="136" width="28" height="54" /><circle cx="98" cy="164" r="1.6" /><rect x="48" y="112" width="20" height="20" /><rect x="112" y="112" width="20" height="20" /></> },
  { ad: 'Araba', ciz: <><path d="M10 138 V 104 H 42 L 64 70 H 122 L 144 104 H 170 V 138 Z" /><path d="M70 80 H 88 V 104 H 54 Z" /><path d="M98 80 H 116 L 132 104 H 98 Z" /><circle cx="50" cy="138" r="19" /><circle cx="50" cy="138" r="7" /><circle cx="132" cy="138" r="19" /><circle cx="132" cy="138" r="7" /></> },
  { ad: 'Balık', ciz: <><polygon points="128,100 174,62 174,138" /><path d="M62 64 C 76 30 104 34 110 66" /><ellipse cx="78" cy="100" rx="62" ry="40" /><circle cx="48" cy="88" r="5" /><path d="M22 108 q 9 7 16 0" fill="none" /><path d="M96 70 C 86 90 86 110 96 130" fill="none" /></> },
  { ad: 'Çiçek', ciz: <><path d="M90 104 V 196" fill="none" /><path d="M90 166 C 62 142 42 152 36 164 C 54 182 76 180 90 166 Z" /><path d="M90 150 C 118 126 138 136 144 148 C 126 166 104 164 90 150 Z" />{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={90 + 36 * Math.cos(a * Math.PI / 180)} cy={66 + 36 * Math.sin(a * Math.PI / 180)} r="22" />)}<circle cx="90" cy="66" r="20" /></> },
  { ad: 'Güneş', ciz: <>{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const t = a * Math.PI / 180, n = t + Math.PI / 2, p = (r: number, k: number) => `${(90 + r * Math.cos(t) + k * Math.cos(n)).toFixed(1)},${(100 + r * Math.sin(t) + k * Math.sin(n)).toFixed(1)}`; return <polygon key={a} points={`${p(50, -11)} ${p(50, 11)} ${p(84, 0)}`} />; })}<circle cx="90" cy="100" r="42" /></> },
  { ad: 'Kelebek', ciz: <><ellipse cx="50" cy="72" rx="40" ry="36" /><ellipse cx="130" cy="72" rx="40" ry="36" /><ellipse cx="56" cy="136" rx="32" ry="28" /><ellipse cx="124" cy="136" rx="32" ry="28" /><ellipse cx="90" cy="104" rx="8" ry="46" /><path d="M86 60 C 80 40 72 32 64 28" fill="none" /><path d="M94 60 C 100 40 108 32 116 28" fill="none" /></> },
  { ad: 'Dondurma', ciz: <><polygon points="52,100 128,100 90,196" /><path d="M48 100 C 40 50 70 22 90 22 C 110 22 140 50 132 100 Z" /><path d="M70 122 L 103 150 M 110 122 L 77 150" fill="none" /></> },
  { ad: 'Top', ciz: <><circle cx="90" cy="100" r="68" /><path d="M90 32 C 54 62 54 138 90 168" fill="none" /><path d="M90 32 C 126 62 126 138 90 168" fill="none" /><path d="M24 86 C 60 70 120 70 156 86" fill="none" /></> },
  { ad: 'Yıldız', ciz: <polygon points={yildizNokta(90, 104, 84, 36)} /> },
  { ad: 'Kalp', ciz: <path d="M90 184 C -10 110 30 14 90 62 C 150 14 190 110 90 184 Z" /> },
];
const boyamaCiz = (zorluk: number, tohum: number): React.ReactNode => {
  const n = [1, 2, 4][zorluk], secilen = Array.from({ length: n }, (_, i) => BOYAMA[(tohum * n + i) % BOYAMA.length]);
  // kutular: 1 → tek büyük; 2 → alt alta; 4 → 2 × 2
  const yer = n === 1 ? [[7, 34, 1]] : n === 2 ? [[47.5, 25, 0.55], [47.5, 151, 0.55]] : [[6, 32, 0.5], [98, 32, 0.5], [6, 152, 0.5], [98, 152, 0.5]];
  return secilen.map((s, i) => {
    const [x, y, k] = yer[i];
    return (
      <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
        <g fill="white" stroke="#111827" strokeWidth={2.4 / Math.sqrt(k)} strokeLinejoin="round" strokeLinecap="round">{s.ciz}</g>
        <text x="90" y="222" fontSize={n === 1 ? 11 : 14} fontWeight="900" textAnchor="middle" fill="none" stroke={ORTA} strokeWidth="0.45">{s.ad.toLocaleUpperCase('tr-TR')}</text>
      </g>
    );
  });
};

const ZORLUK = ['Kolay', 'Orta', 'Zor'];
const Dugme: React.FC<{ aktif: boolean; onClick: () => void; children: React.ReactNode }> = ({ aktif, onClick, children }) => (
  <button onClick={onClick} className={`rounded-xl px-3 py-1.5 text-sm font-black ${aktif ? 'bg-emerald-600 text-white shadow' : 'border border-slate-200 bg-white text-slate-600'}`}>{children}</button>
);

const FineMotorWorksheetScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [tur, setTur] = useState<Tur>('cizgi') // Kaan 2026-12-14: makasla açılınca çizgi kâğıdı yok sanıldı;
  const [zorluk, setZorluk] = useState(0);
  const [basamak, setBasamak] = useState(0);
  const [kalin, setKalin] = useState(true);
  const [tohum, setTohum] = useState(0);

  const baslik = tur === 'makas' ? `Makasla Kesme ${basamak + 1}: ${MAKAS_BASAMAK[basamak].ad}` : tur === 'cizgi' ? 'Çizgi Çalışması' : 'Boyama';
  const yonerge = tur === 'makas' ? MAKAS_BASAMAK[basamak].yonerge : tur === 'cizgi' ? CIZGI_YONERGE : 'Çizginin dışına taşmadan boya.';
  useEffect(() => { pdfAdiAyarla(`İnce motor · ${baslik}`); }, [baslik]);
  const icerik = useMemo(() => (tur === 'makas' ? makasCiz(basamak, tohum, kalin) : tur === 'cizgi' ? cizgiCiz(zorluk, tohum, kalin) : boyamaCiz(zorluk, tohum)), [tur, basamak, zorluk, tohum, kalin]);

  return (
    <div className="flex h-full w-full flex-col bg-slate-100">
      <style>{`
        @page { size: A4; margin: 8mm; }
        @media print {
          body * { visibility: hidden !important; }
          .im-yazdir, .im-yazdir * { visibility: visible !important; }
          .im-yazdir { position: absolute; left: 0; top: 0; width: 100%; }
          .im-sayfa { box-shadow: none !important; margin: 0 !important; width: 194mm !important; height: 280mm !important; }
        }
      `}</style>

      <div className="shrink-0 space-y-2 bg-white px-3 pb-3 pt-3 shadow print:hidden">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100" aria-label="Geri"><ArrowLeftIcon className="h-6 w-6 text-slate-700" /></button>
          <h1 className="flex-1 text-lg font-black text-slate-800">✏️ Çizgi, Makas ve Boyama</h1>
          <button onClick={() => window.print()} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-black text-white shadow">🖨️ Yazdır / PDF</button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Dugme aktif={tur === 'cizgi'} onClick={() => setTur('cizgi')}>〰️ Çizgi</Dugme>
          <Dugme aktif={tur === 'makas'} onClick={() => setTur('makas')}>✂️ Makas</Dugme>
          <Dugme aktif={tur === 'boyama'} onClick={() => setTur('boyama')}>🖍️ Boyama</Dugme>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-600">
          {tur === 'makas'
            ? MAKAS_BASAMAK.map((b, i) => <Dugme key={b.ad} aktif={basamak === i} onClick={() => setBasamak(i)}>{i + 1} {b.ad}</Dugme>)
            : ZORLUK.map((z, i) => <Dugme key={z} aktif={zorluk === i} onClick={() => setZorluk(i)}>{tur === 'boyama' ? `${[1, 2, 4][i]} resim` : z}</Dugme>)}
          {tur !== 'boyama' && <Dugme aktif={kalin} onClick={() => setKalin(!kalin)}>Kalın çizgi</Dugme>}
          <button onClick={() => setTohum(tohum + 1)} className="rounded-lg bg-slate-100 px-2 py-1.5">🔀 Başka sayfa</button>
        </div>
        {tur === 'makas' && <p className="text-[11px] font-semibold text-slate-500">Sıra kolaydan zora: kırpma, düz, zikzak, dalga, şekil, sarmal. Kalın kâğıda yazdırmak kesmeyi kolaylaştırır; yeni başlayan için "Kalın çizgi" açık kalsın.</p>}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="im-yazdir mx-auto max-w-[640px]">
          <svg className="im-sayfa block w-full bg-white shadow-lg" viewBox={`0 0 ${G} ${Y}`} style={{ aspectRatio: `${G} / ${Y}` }} fontFamily="inherit">
            <text x="4" y="10" fontSize="6.4" fontWeight="900" fill="#1e293b">{baslik}</text>
            <text x="4" y="16.5" fontSize="3.5" fontWeight="600" fill={ORTA}>{yonerge}</text>
            <text x="138" y="8" fontSize="2.8" fontWeight="600" fill={ORTA}>Adı:</text><line x1="146" y1="8.4" x2="190" y2="8.4" stroke="#94a3b8" strokeWidth="0.3" strokeDasharray="1 0.8" />
            <text x="138" y="15" fontSize="2.8" fontWeight="600" fill={ORTA}>Tarih:</text><line x1="148" y1="15.4" x2="176" y2="15.4" stroke="#94a3b8" strokeWidth="0.3" strokeDasharray="1 0.8" />
            <line x1="4" y1="20.5" x2="190" y2="20.5" stroke={ACIK} strokeWidth="0.6" />
            {icerik}
            <text x="190" y="19.2" fontSize="2.2" fill="#94a3b8" textAnchor="end">İlk Sözüm · ilksozum.ozarik.org</text>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default FineMotorWorksheetScreen;
