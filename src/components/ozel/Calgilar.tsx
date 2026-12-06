import React, { useEffect, useRef, useState } from 'react';
import { OyunCercevesi } from '../oyunKiti/OyunKiti.tsx';
import { speak } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { SecimOyunu, Sekmeler, karistir, sikKur, konus, zar, type Tur } from './ozelOrtak.tsx';
import {
  tanitimCal, tanitimDur, calDavul, calKsilofon, calPiyano, calGitar, calMarakas, calTef, calZil, kemanBasla, flutBasla, mizikaBasla,
  DO_MAJOR, NOTA_ADI, type CalgiId, type DavulYuzey, type SurenSes,
} from '../../services/calgiSes.ts';

// Müzik aletleri (Gökhan Hoca 2026-12-05, D6): Çalgıları Tanı (kart + iki soru türü) ve Çalgı Çal (puan yok, "hissetsin").
// Sesler WebAudio sentezi (services/calgiSes.ts). Konuşma bitmeden çalgı sesi başlamaz.
interface Calgi { id: CalgiId; ad: string; url: string; aile: 'vurmali' | 'telli' | 'tuslu' | 'uflemeli' }
const c = (id: CalgiId, ad: string, no: number, aile: Calgi['aile']): Calgi => ({ id, ad, url: `/images/${no}.webp`, aile });
export const CALGILAR: Calgi[] = [
  c('davul', 'davul', 8072, 'vurmali'), c('gitar', 'gitar', 8180, 'telli'), c('keman', 'keman', 8208, 'telli'),
  c('flut', 'flüt', 8328, 'uflemeli'), c('marakas', 'marakas', 8329, 'vurmali'), c('zil', 'zil', 8428, 'vurmali'),
  c('tef', 'tef', 8429, 'vurmali'), c('piyano', 'piyano', 9048, 'tuslu'), c('ksilofon', 'ksilofon', 9049, 'tuslu'),
  c('mizika', 'mızıka', 9050, 'uflemeli'),
];
const buyukBas = (s: string) => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);

const STIL = `
@keyframes calgi-vur { 0% { transform: scale(1) } 30% { transform: scale(0.94) } 100% { transform: scale(1) } }
@keyframes calgi-salla { 0%,100% { transform: rotate(0) } 25% { transform: rotate(-14deg) } 75% { transform: rotate(14deg) } }
@keyframes calgi-cubuk { 0% { opacity: 1; transform: translate(-10px,-34px) rotate(-30deg) } 40% { opacity: 1; transform: translate(0,0) rotate(0) } 100% { opacity: 0; transform: translate(-6px,-18px) rotate(-15deg) } }
@keyframes calgi-dalga { 0% { opacity: .7; r: 6 } 100% { opacity: 0; r: 60 } }
.calgi-vur { animation: calgi-vur .18s ease-out; transform-box: fill-box; transform-origin: center }
.calgi-salla { animation: calgi-salla .25s ease-in-out; transform-box: fill-box; transform-origin: 50% 90% }
@keyframes calgi-tel { 0% { transform: translateY(0) } 15% { transform: translateY(5px) } 35% { transform: translateY(-4px) } 55% { transform: translateY(3px) } 75% { transform: translateY(-1.5px) } 100% { transform: translateY(0) } }
@keyframes calgi-zil-sag { 0%,100% { transform: translateX(0) } 40% { transform: translateX(26px) } }
@keyframes calgi-zil-sol { 0%,100% { transform: translateX(0) } 40% { transform: translateX(-26px) } }
`;

// --- Çalgıları Tanı ---
// Söz ve çalgı sesi üst üste binmesin: çalarken yeni dokunuş beklenir
const TaniKartlari: React.FC = () => {
  const [calan, setCalan] = useState<CalgiId | null>(null);
  useEffect(() => tanitimDur, []);
  const dokun = async (k: Calgi) => {
    if (calan) return;
    setCalan(k.id);
    await konus(`Bu ${k.ad} sesi.`);
    await tanitimCal(k.id);
    setCalan(null);
  };
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 landscape:grid-cols-5 gap-3 w-full max-w-4xl mx-auto">
      {CALGILAR.map((k) => (
        <button key={k.id} onClick={() => void dokun(k)} className={`rounded-3xl bg-white shadow-lg overflow-hidden active:scale-95 transition ${calan === k.id ? 'ring-8 ring-amber-300' : calan ? 'opacity-60' : ''}`}>
          <img src={k.url} alt="" draggable={false} className="w-full aspect-square object-contain p-2" />
          <span className="block pb-2 text-2xl sm-landscape:text-xl font-black text-slate-800">{buyukBas(k.ad)}</span>
        </button>
      ))}
    </div>
  );
};

// "Bu ses hangi çalgının?": soru okunduktan sonra ses kendiliğinden çalar; 🔊 ile yeniden dinlenir
const DinleSahne: React.FC<{ id: CalgiId }> = ({ id }) => {
  const [calıyor, setCaliyor] = useState(false);
  const cal = async () => { if (calıyor) return; setCaliyor(true); await tanitimCal(id); setCaliyor(false); };
  useEffect(() => {
    const z = setTimeout(() => void cal(), 2300);
    // Şıklardan birine dokununca ses kesilir: "Evet, bu davul." ile üst üste binmesin
    const kes = (e: PointerEvent) => { if (!(e.target as Element).closest?.('[aria-label="Dinle"]')) { clearTimeout(z); tanitimDur(); } };
    document.addEventListener('pointerdown', kes, true);
    return () => { clearTimeout(z); tanitimDur(); document.removeEventListener('pointerdown', kes, true); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <button onClick={() => void cal()} aria-label="Dinle"
      className={`flex h-28 w-28 sm-landscape:h-24 sm-landscape:w-24 items-center justify-center rounded-full bg-white text-6xl shadow-xl active:scale-95 ${calıyor ? 'ring-8 ring-sky-300 animate-pulse' : ''}`}>🔊</button>
  );
};

// Kolayda (2 şık) çeldirici başka aileden: davul ile tef karışmasın
const dinleSik = (k: Calgi, n: number) => {
  if (n > 2) return sikKur(k, CALGILAR, n, (a, b) => a.id === b.id);
  const baska = CALGILAR.filter((x) => x.aile !== k.aile);
  return karistir([k, baska[zar(baska.length)]]);
};

export const CalgilariTani: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [sekme, setSekme] = useState<'tani' | 'hangisi' | 'dinle'>('tani');
  const ust = <Sekmeler secili={sekme} sekmeler={[['tani', '👀 Tanı'], ['hangisi', '❓ Hangisi?'], ['dinle', '👂 Dinle, bul']]} onSec={setSekme} />;
  if (sekme === 'hangisi') return (
    <SecimOyunu key="hangisi" oyunId="calgiHangisi" sayacAdi="Çalgıları Tanı (Hangisi?)" baslik="Çalgıları Tanı" emoji="🎻" onBack={onBack} ust={ust}
      secenekSayilari={[2, 3, 4]}
      turlariKur={(n) => karistir(CALGILAR).map((k): Tur => ({
        soru: `${buyukBas(k.ad)} hangisi?`, dogruId: k.id, dogruSoz: `Evet, bu ${k.ad}.`, sonraSes: () => tanitimCal(k.id),
        secenekler: sikKur(k, CALGILAR, n, (a, b) => a.id === b.id).map((x) => ({ id: x.id, url: x.url })),
      }))} />
  );
  if (sekme === 'dinle') return (
    <SecimOyunu key="dinle" oyunId="calgiDinle" sayacAdi="Çalgıları Tanı (Dinle, bul)" baslik="Çalgıları Tanı" emoji="🎻" onBack={onBack} ust={ust}
      secenekSayilari={[2, 3, 4]}
      turlariKur={(n) => karistir(CALGILAR).slice(0, 8).map((k): Tur => ({
        soru: 'Bu ses hangi çalgının?', dogruId: k.id, dogruSoz: `Evet, bu ${k.ad}.`, yanYana: true,
        sahne: <DinleSahne id={k.id} />,
        secenekler: dinleSik(k, n).map((x) => ({ id: x.id, url: x.url })),
      }))} />
  );
  return (
    <OyunCercevesi baslik="Çalgıları Tanı" emoji="🎻" onBack={onBack} yonerge="Resme dokun, dinle.">
      <div className="absolute inset-0 flex flex-col gap-3 px-3 pb-3 overflow-y-auto">
        {ust}
        <TaniKartlari />
      </div>
    </OyunCercevesi>
  );
};

// --- Çalgı Çal ---
// Kaydırarak çalma (piyano, ksilofon, mızıka): dokunmatikte işaretçi ilk öğeye bağlı kalır, bu yüzden
// parmağın altındaki öğe elementFromPoint ile bulunur (data-k).
const altindaki = (e: React.PointerEvent): string | null => {
  const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
  return el?.closest<HTMLElement>('[data-k]')?.dataset.k ?? null;
};
const useKaydir = (cal: (k: string, e: React.PointerEvent) => void, birak?: (pointerId: number) => void) => {
  const son = useRef(new Map<number, string | null>());
  return {
    onPointerDown: (e: React.PointerEvent) => { const k = altindaki(e); son.current.set(e.pointerId, k); if (k) cal(k, e); },
    onPointerMove: (e: React.PointerEvent) => {
      if (!son.current.has(e.pointerId)) return;
      const k = altindaki(e);
      if (k && k !== son.current.get(e.pointerId)) { son.current.set(e.pointerId, k); cal(k, e); }
    },
    onPointerUp: (e: React.PointerEvent) => { son.current.delete(e.pointerId); birak?.(e.pointerId); },
    onPointerCancel: (e: React.PointerEvent) => { son.current.delete(e.pointerId); birak?.(e.pointerId); },
  };
};
// Kısa vurgu: dokunulan öğe bir an parlar
// v: dokunuş sayısı (anahtar değişince animasyon yeniden başlar); parlak: 180 ms süren renk vurgusu
const useVurgu = () => {
  const [v, setV] = useState<Record<string, number>>({});
  const [parlak, setParlak] = useState<Record<string, boolean>>({});
  const zaman = useRef<Record<string, number>>({});
  const vur = (k: string) => {
    setV((x) => ({ ...x, [k]: (x[k] || 0) + 1 })); setParlak((x) => ({ ...x, [k]: true }));
    clearTimeout(zaman.current[k]); zaman.current[k] = window.setTimeout(() => setParlak((x) => ({ ...x, [k]: false })), 180);
  };
  return [v, vur, parlak] as const;
};

// SVG koordinatı
const svgNokta = (svg: SVGSVGElement | null, e: React.PointerEvent): [number, number] | null => {
  const m = svg?.getScreenCTM(); if (!m) return null;
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y];
};
// Dikey ekranda telli çalgılar 90° döner: teller ekranın uzun kenarı boyunca uzar. Çizim yatay (400×300) koordinatta kalır.
const DIKEY = window.matchMedia('(orientation: portrait)');
const useDikey = () => {
  const [d, setD] = useState(DIKEY.matches);
  useEffect(() => { const h = () => setD(DIKEY.matches); DIKEY.addEventListener('change', h); return () => DIKEY.removeEventListener('change', h); }, []);
  return d;
};
const YATAY_KUTU = '0 0 400 300', DIKEY_KUTU = '0 0 300 400', DONDUR = 'translate(300 0) rotate(90)';
// Dikey çizimdeki noktayı yatay çizim koordinatına çevir
const yatayaCevir = (p: [number, number] | null, dikey: boolean): [number, number] | null => (p && dikey ? [p[1], 300 - p[0]] : p);

// Davul yerleşimi: [cx, cy, r] yatay / dikey
const DAVUL_YER = {
  yatay: { kutu: YATAY_KUTU, zil: [[330, 62, 54], [70, 62, 48]], trampet: [95, 175, 58], tom: [305, 175, 54], bas: [200, 215, 74] },
  dikey: { kutu: '0 0 300 440', zil: [[225, 70, 56], [75, 70, 56]], trampet: [78, 215, 62], tom: [222, 215, 62], bas: [150, 345, 88] },
} as const;
const Davul: React.FC = () => {
  const svg = useRef<SVGSVGElement>(null);
  const Y = DAVUL_YER[useDikey() ? 'dikey' : 'yatay'];
  const [cubuk, setCubuk] = useState<{ id: number; x: number; y: number }[]>([]);
  const [vurgu, vur] = useVurgu();
  const sayac = useRef(0);
  const dokun = (y: DavulYuzey) => (e: React.PointerEvent) => {
    calDavul(y); vur(y);
    const p = svgNokta(svg.current, e); if (!p) return;
    const id = ++sayac.current;
    setCubuk((l) => [...l.slice(-4), { id, x: p[0], y: p[1] }]);
    setTimeout(() => setCubuk((l) => l.filter((c) => c.id !== id)), 450);
  };
  const tambur = (y: DavulYuzey, [cx, cy, r]: readonly number[], deri: string, kenar: string) => (
    <g key={`${y}-${vurgu[y] || 0}`} className={vurgu[y] ? 'calgi-vur' : ''} onPointerDown={dokun(y)} style={{ cursor: 'pointer' }}>
      <circle cx={cx} cy={cy} r={r + 8} fill={kenar} />
      <circle cx={cx} cy={cy} r={r} fill={deri} stroke="#cbd5e1" strokeWidth={2} />
      <circle cx={cx - r * 0.25} cy={cy - r * 0.3} r={r * 0.35} fill="#fff" opacity={0.35} />
    </g>
  );
  return (
    <svg ref={svg} viewBox={Y.kutu} className="h-full w-full touch-none select-none" role="img" aria-label="Davul seti">
      {/* ziller */}
      {Y.zil.map(([cx, cy, r], k) => (
        <g key={`zil${k}-${vurgu.zil || 0}`} className={vurgu.zil ? 'calgi-salla' : ''} onPointerDown={dokun('zil')}>
          <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.86} fill="#facc15" stroke="#ca8a04" strokeWidth={4} />
          <ellipse cx={cx} cy={cy} rx={r * 0.28} ry={r * 0.24} fill="#eab308" />
        </g>
      ))}
      {tambur('trampet', Y.trampet, '#f8fafc', '#94a3b8')}
      {tambur('tom', Y.tom, '#f1f5f9', '#2563eb')}
      {tambur('bas', Y.bas, '#fef3c7', '#dc2626')}
      {cubuk.map((c) => (
        <g key={c.id} transform={`translate(${c.x} ${c.y})`} pointerEvents="none">
          <g style={{ animation: 'calgi-cubuk .45s ease-out forwards' }}>
            <line x1={0} y1={0} x2={46} y2={-46} stroke="#92400e" strokeWidth={8} strokeLinecap="round" />
            <circle r={8} fill="#b45309" />
          </g>
        </g>
      ))}
    </svg>
  );
};

const KSILOFON_RENK = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];
const Ksilofon: React.FC = () => {
  const [vurgu, vur, parlak] = useVurgu();
  const k = useKaydir((x) => { calKsilofon(DO_MAJOR[Number(x)]); vur(x); });
  return (
    <div {...k} className="relative h-full w-full touch-none select-none flex items-center justify-center p-2">
      <div className="absolute inset-x-[4%] top-[22%] h-3 rounded-full bg-amber-700/70" /><div className="absolute inset-x-[4%] bottom-[22%] h-3 rounded-full bg-amber-700/70" />
      <div className="relative flex h-full max-h-[440px] w-full max-w-3xl items-center justify-center gap-[1.5%]">
        {DO_MAJOR.map((_, i) => (
          <div key={`${i}-${vurgu[i] || 0}`} data-k={i}
            className={`flex flex-1 items-end justify-center rounded-xl pb-2 shadow-lg ${vurgu[i] ? 'calgi-vur' : ''} ${parlak[i] ? 'brightness-125' : ''}`}
            style={{ background: KSILOFON_RENK[i], height: `${92 - i * 6}%` }}>
            <span className="pointer-events-none rounded-full bg-white/80 px-1.5 text-xs sm:text-sm font-black text-slate-700">{NOTA_ADI[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Piyano: 8 beyaz (Do4–Do5) + 5 siyah tuş
const SIYAH: [number, number][] = [[0, 277.18], [1, 311.13], [3, 369.99], [4, 415.3], [5, 466.16]]; // [solundaki beyaz tuş, frekans]
const Piyano: React.FC = () => {
  const [, vur, parlak] = useVurgu();
  const k = useKaydir((x) => { const f = x.startsWith('s') ? SIYAH[Number(x.slice(1))][1] : DO_MAJOR[Number(x)]; calPiyano(f); vur(x); });
  return (
    <div {...k} className="relative h-full w-full touch-none select-none p-2 flex items-center justify-center">
      <div className="relative h-full max-h-[420px] w-full max-w-3xl rounded-2xl bg-slate-900 p-2 pt-4 shadow-2xl">
        <div className="relative flex h-full gap-1">
          {DO_MAJOR.map((_, i) => (
            <div key={i} data-k={i} className={`flex flex-1 items-end justify-center rounded-b-xl pb-2 shadow ${parlak[i] ? 'bg-sky-200' : 'bg-white'}`}>
              <span className="pointer-events-none text-xs sm:text-sm font-black text-slate-400">{NOTA_ADI[i]}</span>
            </div>
          ))}
          {SIYAH.map(([sol], j) => (
            <div key={`s${j}`} data-k={`s${j}`} className={`absolute top-0 h-[58%] w-[8%] rounded-b-lg shadow-lg ${parlak[`s${j}`] ? 'bg-slate-600' : 'bg-slate-950'}`}
              style={{ left: `calc(${((sol + 1) / 8) * 100}% - 4%)` }} />
          ))}
        </div>
      </div>
    </div>
  );
};

// Gitar: 6 tel yatay; dokun ya da tellerin üstünden kaydır (tel çizgisini geçince çalar)
const GITAR_TEL = [329.63, 246.94, 196.0, 146.83, 110.0, 82.41]; // yukarıdan aşağı: ince → kalın
const TEL_Y = (i: number) => 70 + i * 32;
const Gitar: React.FC = () => {
  const svg = useRef<SVGSVGElement>(null);
  const dikey = useDikey();
  const sonY = useRef(new Map<number, number>());
  const [titre, setTitre] = useState<Record<number, number>>({});
  const cek = (i: number) => { calGitar(GITAR_TEL[i]); setTitre((t) => ({ ...t, [i]: (t[i] || 0) + 1 })); };
  const bas = (e: React.PointerEvent) => {
    const p = yatayaCevir(svgNokta(svg.current, e), dikey); if (!p) return;
    sonY.current.set(e.pointerId, p[1]);
    const i = GITAR_TEL.findIndex((_, k) => Math.abs(TEL_Y(k) - p[1]) < 14); if (i >= 0) cek(i);
  };
  const kaydir = (e: React.PointerEvent) => {
    const once = sonY.current.get(e.pointerId); if (once === undefined) return;
    const p = yatayaCevir(svgNokta(svg.current, e), dikey); if (!p) return;
    const [a, b] = once < p[1] ? [once, p[1]] : [p[1], once];
    GITAR_TEL.forEach((_, k) => { const y = TEL_Y(k); if (y > a && y <= b) cek(k); });
    sonY.current.set(e.pointerId, p[1]);
  };
  const birak = (e: React.PointerEvent) => sonY.current.delete(e.pointerId);
  return (
    <svg ref={svg} viewBox={dikey ? DIKEY_KUTU : YATAY_KUTU} className="h-full w-full touch-none select-none" role="img" aria-label="Gitar"
      onPointerDown={bas} onPointerMove={kaydir} onPointerUp={birak} onPointerCancel={birak}>
      <g transform={dikey ? DONDUR : undefined}>
      <rect x={0} y={20} width={400} height={260} rx={30} fill="#f59e0b" />
      <rect x={0} y={20} width={400} height={260} rx={30} fill="url(#gitarAhsap)" opacity={0.25} />
      <defs><linearGradient id="gitarAhsap" x1="0" x2="1"><stop offset="0" stopColor="#78350f" /><stop offset="0.5" stopColor="#fff" /><stop offset="1" stopColor="#78350f" /></linearGradient></defs>
      <circle cx={200} cy={150} r={70} fill="#451a03" stroke="#92400e" strokeWidth={10} />
      <rect x={20} y={50} width={14} height={200} rx={4} fill="#57534e" />
      <rect x={366} y={50} width={14} height={200} rx={4} fill="#57534e" />
      {GITAR_TEL.map((_, i) => {
        const y = TEL_Y(i), n = titre[i] || 0;
        return (
          <g key={`${i}-${n}`}>
            <line x1={20} y1={y} x2={380} y2={y} stroke="transparent" strokeWidth={24} />
            <line x1={20} y1={y} x2={380} y2={y} stroke={i < 3 ? '#e5e7eb' : '#d6d3d1'} strokeWidth={1.5 + i * 0.7} pointerEvents="none"
              style={n > 0 ? { animation: 'calgi-tel .45s ease-out' } : undefined} />
          </g>
        );
      })}
      </g>
    </svg>
  );
};

// Keman: 4 tel; parmakla yayı sürükle, hareket ettikçe ses sürer (hız → ses yüksekliği). Parmağın hizasındaki tel çalar.
const KEMAN_TEL = [659.25, 440.0, 293.66, 196.0]; // Mi5 La4 Re4 Sol3 (yukarıdan)
const KTEL_Y = (i: number) => 105 + i * 30;
const Keman: React.FC = () => {
  const svg = useRef<SVGSVGElement>(null);
  const dikey = useDikey();
  const ses = useRef<SurenSes | null>(null);
  const son = useRef<{ x: number; t: number } | null>(null);
  const sus = useRef<number>(0);
  const [yay, setYay] = useState<{ x: number; tel: number } | null>(null);
  const tel = (y: number) => { let iyi = 0; KEMAN_TEL.forEach((_, i) => { if (Math.abs(KTEL_Y(i) - y) < Math.abs(KTEL_Y(iyi) - y)) iyi = i; }); return iyi; };
  const kes = () => { ses.current?.dur(); ses.current = null; };
  useEffect(() => kes, []);
  const bas = (e: React.PointerEvent) => { const p = yatayaCevir(svgNokta(svg.current, e), dikey); if (!p) return; son.current = { x: p[0], t: performance.now() }; setYay({ x: p[0], tel: tel(p[1]) }); };
  const kaydir = (e: React.PointerEvent) => {
    if (!son.current) return;
    const p = yatayaCevir(svgNokta(svg.current, e), dikey); if (!p) return;
    const simdi = performance.now(), hiz = Math.abs(p[0] - son.current.x) / Math.max(8, simdi - son.current.t); // birim/ms
    son.current = { x: p[0], t: simdi };
    const i = tel(p[1]); setYay({ x: p[0], tel: i });
    if (hiz < 0.02) return;
    const hacim = Math.min(0.6, 0.2 + hiz * 0.6);
    if (!ses.current) ses.current = kemanBasla(KEMAN_TEL[i]);
    ses.current.ayarla(KEMAN_TEL[i], hacim);
    clearTimeout(sus.current); sus.current = window.setTimeout(kes, 160); // yay durunca ses söner
  };
  const birak = () => { son.current = null; setYay(null); clearTimeout(sus.current); kes(); };
  return (
    <svg ref={svg} viewBox={dikey ? DIKEY_KUTU : YATAY_KUTU} className="h-full w-full touch-none select-none" role="img" aria-label="Keman"
      onPointerDown={bas} onPointerMove={kaydir} onPointerUp={birak} onPointerCancel={birak}>
      <g transform={dikey ? DONDUR : undefined}>
      <path d="M 40 150 C 40 60, 150 60, 160 95 C 175 120, 225 120, 240 95 C 250 60, 360 60, 360 150 C 360 240, 250 240, 240 205 C 225 180, 175 180, 160 205 C 150 240, 40 240, 40 150 Z" fill="#b45309" stroke="#78350f" strokeWidth={5} />
      <path d="M 150 130 c 6 -10 6 -24 -2 -30 M 250 130 c -6 -10 -6 -24 2 -30" stroke="#451a03" strokeWidth={4} fill="none" />
      <rect x={70} y={95} width={260} height={110} rx={10} fill="#1c1917" opacity={0.85} />
      {KEMAN_TEL.map((_, i) => <line key={i} x1={20} y1={KTEL_Y(i)} x2={380} y2={KTEL_Y(i)} stroke={yay?.tel === i ? '#fde68a' : '#e7e5e4'} strokeWidth={yay?.tel === i ? 3 : 1.6} />)}
      {yay && (
        <g pointerEvents="none" transform={`translate(${yay.x} 0)`}>
          <line x1={0} y1={30} x2={0} y2={280} stroke="#78350f" strokeWidth={7} strokeLinecap="round" />
          <line x1={7} y1={36} x2={7} y2={274} stroke="#f5f5f4" strokeWidth={4} />
        </g>
      )}
      </g>
      {!yay && <text x={dikey ? 150 : 200} y={dikey ? 392 : 290} textAnchor="middle" fontSize={dikey ? 13 : 16} fontWeight={800} fill="#78350f">{dikey ? 'Parmağını tellerde aşağı yukarı kaydır' : 'Parmağını tellerin üstünde sağa sola kaydır'}</text>}
    </svg>
  );
};

// Üflemeli: delik/kamış basılı tutuldukça ses sürer; parmak kayarsa nota değişir (her parmağa bir ses)
const useUflemeli = (basla: (f: number) => SurenSes, frek: (k: string) => number) => {
  const sesler = useRef(new Map<number, SurenSes>());
  const [basili, setBasili] = useState<Record<number, string>>({});
  useEffect(() => () => { sesler.current.forEach((s) => s.dur()); }, []);
  const k = useKaydir((x, e) => {
    const s = sesler.current.get(e.pointerId);
    if (s) s.ayarla(frek(x)); else sesler.current.set(e.pointerId, basla(frek(x)));
    setBasili((b) => ({ ...b, [e.pointerId]: x }));
  }, (id) => { sesler.current.get(id)?.dur(); sesler.current.delete(id); setBasili((b) => { const y = { ...b }; delete y[id]; return y; }); });
  return { k, acik: new Set(Object.values(basili)) };
};

const Flut: React.FC = () => {
  const { k, acik } = useUflemeli(flutBasla, (x) => DO_MAJOR[Number(x)] * 2);
  return (
    <div {...k} className="relative h-full w-full touch-none select-none flex flex-col items-center justify-center gap-2 p-3">
      <div className="relative flex h-24 sm-landscape:h-20 w-full max-w-3xl items-center rounded-full bg-gradient-to-b from-amber-600 via-amber-700 to-amber-900 pl-[12%] pr-[4%] shadow-2xl">
        <div className="absolute left-0 top-1/2 h-16 w-[14%] -translate-y-1/2 rounded-l-full bg-amber-900" />
        <div className="flex flex-1 items-center justify-around">
          {DO_MAJOR.map((_, i) => (
            <div key={i} data-k={i} className="flex h-20 w-[11%] items-center justify-center">
              <span className={`pointer-events-none block aspect-square w-[70%] max-w-[44px] rounded-full border-4 border-amber-950 transition ${acik.has(String(i)) ? 'bg-amber-950 scale-90' : 'bg-amber-200/30'}`} />
            </div>
          ))}
        </div>
      </div>
      <div className="pointer-events-none flex w-full max-w-3xl justify-around pl-[12%] pr-[4%] text-sm font-black text-slate-500">{NOTA_ADI.map((n, i) => <span key={i} className="w-[11%] text-center">{n}</span>)}</div>
    </div>
  );
};

const Mizika: React.FC = () => {
  const { k, acik } = useUflemeli(mizikaBasla, (x) => DO_MAJOR[Number(x)]);
  return (
    <div {...k} className="relative h-full w-full touch-none select-none flex items-center justify-center p-3">
      <div className="w-full max-w-3xl rounded-2xl bg-gradient-to-b from-slate-200 via-slate-400 to-slate-600 p-3 shadow-2xl">
        <div className="flex gap-2 rounded-lg bg-slate-800 p-2">
          {DO_MAJOR.map((_, i) => (
            <div key={i} data-k={i} className={`flex h-28 sm-landscape:h-16 flex-1 items-center justify-center rounded-md transition ${acik.has(String(i)) ? 'bg-sky-400' : 'bg-slate-900'}`}>
              <span className="pointer-events-none text-sm font-black text-slate-300">{i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Sallanınca da çalsın (marakas, tef): telefon ivmeölçeri; izin istemeyen cihazlarda
const useSalla = (cal: () => void) => {
  useEffect(() => {
    let son = 0;
    const h = (e: DeviceMotionEvent) => {
      const a = e.acceleration ?? e.accelerationIncludingGravity; if (!a) return;
      const g = Math.hypot(a.x || 0, a.y || 0, a.z || 0) - (e.acceleration ? 0 : 9.8);
      const t = performance.now();
      if (g > 11 && t - son > 160) { son = t; cal(); }
    };
    window.addEventListener('devicemotion', h);
    return () => window.removeEventListener('devicemotion', h);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
};

const Marakas: React.FC = () => {
  const [vurgu, vur] = useVurgu();
  const cal = (k: string) => { calMarakas(); vur(k); };
  useSalla(() => cal('s'));
  const tek = (k: string, x: number, renk: string) => (
    <g key={`${k}-${vurgu[k] || 0}-${vurgu.s || 0}`} className={vurgu[k] || vurgu.s ? 'calgi-salla' : ''} onPointerDown={() => cal(k)}>
      <rect x={x - 9} y={150} width={18} height={120} rx={8} fill="#a16207" />
      <ellipse cx={x} cy={100} rx={58} ry={68} fill={renk} />
      <path d={`M ${x - 50} 90 Q ${x} 70 ${x + 50} 90`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.7} />
      <path d={`M ${x - 54} 115 Q ${x} 135 ${x + 54} 115`} stroke="#fde047" strokeWidth={8} fill="none" />
      <circle cx={x - 20} cy={70} r={12} fill="#fff" opacity={0.35} />
    </g>
  );
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full touch-none select-none" role="img" aria-label="Marakas">
      {tek('a', 130, '#16a34a')}{tek('b', 270, '#dc2626')}
    </svg>
  );
};

const Tef: React.FC = () => {
  const [vurgu, vur] = useVurgu();
  useSalla(() => { calTef(false); vur('z'); });
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full touch-none select-none" role="img" aria-label="Tef">
      <g key={`z-${vurgu.z || 0}`} className={vurgu.z ? 'calgi-salla' : ''} onPointerDown={() => { calTef(false); vur('z'); }}>
        <circle cx={200} cy={150} r={135} fill="#b45309" />
        {Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * Math.PI * 2, x = 200 + Math.cos(a) * 122, y = 150 + Math.sin(a) * 122;
          return <g key={k}><rect x={x - 16} y={y - 9} width={32} height={18} rx={4} fill="#78350f" /><circle cx={x} cy={y} r={11} fill="#e5e7eb" stroke="#9ca3af" strokeWidth={2} /></g>;
        })}
      </g>
      <g key={`d-${vurgu.d || 0}`} className={vurgu.d ? 'calgi-vur' : ''} onPointerDown={(e) => { e.stopPropagation(); calTef(true); vur('d'); }}>
        <circle cx={200} cy={150} r={104} fill="#fef3c7" stroke="#d6d3d1" strokeWidth={3} />
        <circle cx={170} cy={120} r={34} fill="#fff" opacity={0.4} />
      </g>
    </svg>
  );
};

const Zil: React.FC = () => {
  const [n, setN] = useState(0);
  const cal = () => { calZil(); setN((x) => x + 1); };
  const tek = (x: number, yon: number) => (
    <g transform={`translate(${x} 150)`}>
      <g key={n} style={n > 0 ? { animation: `${yon > 0 ? 'calgi-zil-sag' : 'calgi-zil-sol'} .22s ease-out` } : undefined}>
        <ellipse rx={78} ry={78} fill="#d4a017" stroke="#a16207" strokeWidth={4} />
        <ellipse rx={56} ry={56} fill="#e0b13a" />
        <ellipse rx={24} ry={24} fill="#b7861a" />
        <circle cx={-26} cy={-28} r={16} fill="#fff" opacity={0.35} />
      </g>
    </g>
  );
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full touch-none select-none" role="img" aria-label="Zil" onPointerDown={cal}>
      <path d="M 110 150 Q 200 40 290 150" stroke="#78350f" strokeWidth={6} fill="none" />
      {tek(110, 1)}{tek(290, -1)}
      {n > 0 && <circle key={n} cx={200} cy={150} r={6} fill="none" stroke="#facc15" strokeWidth={5} style={{ animation: 'calgi-dalga .7s ease-out forwards' }} />}
    </svg>
  );
};

const CALAR: Record<CalgiId, React.FC> = { davul: Davul, gitar: Gitar, keman: Keman, flut: Flut, marakas: Marakas, zil: Zil, tef: Tef, piyano: Piyano, ksilofon: Ksilofon, mizika: Mizika };

export const CalgiCal: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [secili, setSecili] = useState<Calgi | null>(null);
  useEffect(() => { etkinlikSay('Çalgı Çal', 'acildi'); void speak('Çalgını seç.'); }, []);
  useEffect(() => { if (secili) void speak('Şimdi sen çal.'); }, [secili]);
  if (secili) {
    const Calar = CALAR[secili.id];
    return (
      <OyunCercevesi baslik={buyukBas(secili.ad)} emoji="🎵" onBack={() => setSecili(null)} yonerge="Şimdi sen çal.">
        <style>{STIL}</style>
        <div className="absolute inset-0 flex items-center justify-center px-2 pb-2">
          <div className="h-full w-full max-w-4xl"><Calar /></div>
        </div>
      </OyunCercevesi>
    );
  }
  return (
    <OyunCercevesi baslik="Çalgı Çal" emoji="🎵" onBack={onBack} yonerge="Çalgını seç.">
      <div className="absolute inset-0 overflow-y-auto px-3 pb-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 landscape:grid-cols-5 gap-3 w-full max-w-4xl mx-auto">
          {CALGILAR.map((k) => (
            <button key={k.id} onClick={() => setSecili(k)} className="rounded-3xl bg-white shadow-lg overflow-hidden active:scale-95 transition">
              <img src={k.url} alt="" draggable={false} className="w-full aspect-square object-contain p-2" />
              <span className="block pb-2 text-2xl sm-landscape:text-xl font-black text-slate-800">{buyukBas(k.ad)}</span>
            </button>
          ))}
        </div>
      </div>
    </OyunCercevesi>
  );
};
