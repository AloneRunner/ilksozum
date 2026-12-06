import React, { useEffect, useRef, useState } from 'react';
import ArrowLeftIcon from './icons/ArrowLeftIcon.tsx';
import { t } from '../i18n/index.ts';
import { playEffect } from '../services/speechService.ts';
import { sayInstruction, sayCorrect } from '../utils/gameVoice.ts';
import { useAppContext } from '../contexts/AppContext.ts';
import { titret } from '../utils/titresim.ts';
import { odakAcik, ODAK_KARANLIK } from '../utils/odakModu.ts';
import { useSeviye } from './oyunKiti/OyunKiti.tsx';

export type LineTracingLevel = 'straight' | 'wave' | 'spiral' | 'zigzag' | 'curve' | 'loop';

interface LineTracingScreenProps {
  currentCard: number;
  totalCards: number;
  isAutoSpeakEnabled: boolean;
  onAdvance: (isCorrect: boolean) => Promise<void>;
  onBack: () => void;
  level?: LineTracingLevel; // verilirse o çizgi; yoksa düzeye göre sırayla
}
// Gökhan Hoca 2026-12-05 ("çizgi çalışmaları çok az"): 3 düzeyde 18 çizgi. Düzey çocuk başardıkça kendiliğinden artar
// (useSeviye 'cizgiTakip'), üstteki 1-2-3 ile elle de seçilir. Düzey arttıkça yol bandı incelir.
type Cizgi = 'yatay' | 'dikey' | 'egik' | 'koseL' | 'dalgaBuyuk' | 'dalgaKucuk' | 'zikzakSeyrek' | 'zikzakSik' | 'yay' | 'u' | 'basamak'
  | 'daire' | 'kare' | 'ucgen' | 'sekiz' | 'sarmal' | 'ilmek' | 'kesik';
const DUZEYLER: Cizgi[][] = [
  ['yatay', 'dikey', 'egik', 'koseL'],
  ['dalgaBuyuk', 'zikzakSeyrek', 'yay', 'u', 'dalgaKucuk', 'basamak', 'zikzakSik'],
  ['daire', 'kare', 'ucgen', 'sarmal', 'ilmek', 'sekiz', 'kesik'],
];
const CIZGI_ADI: Record<Cizgi, string> = {
  yatay: 'Yatay çizgi', dikey: 'Dikey çizgi', egik: 'Eğik çizgi', koseL: 'Köşeli çizgi', dalgaBuyuk: 'Büyük dalga', dalgaKucuk: 'Küçük dalga',
  zikzakSeyrek: 'Zikzak', zikzakSik: 'Sık zikzak', yay: 'Yay', u: 'U çizgisi', basamak: 'Basamak', daire: 'Daire', kare: 'Kare', ucgen: 'Üçgen',
  sekiz: 'Sekiz', sarmal: 'Sarmal', ilmek: 'İlmek', kesik: 'Kesik çizgi',
};
// Eski düzey adı (dışarıdan level verilirse) → yeni çizgi
const ESKI: Record<LineTracingLevel, Cizgi> = { straight: 'yatay', wave: 'dalgaBuyuk', zigzag: 'zikzakSeyrek', curve: 'yay', spiral: 'sarmal', loop: 'ilmek' };
const BANT = [40, 32, 26], YAKIN = [26, 22, 18];

// Her çizgide bir karakter hedefine gider (cümleler Gökçe kayıtlı, yeni çizgiler aynı altı sahneyi kullanır)
type SahneId = 'araba' | 'balik' | 'tavsan' | 'ari' | 'salyangoz' | 'kopek';
const SAHNE: Record<SahneId, { kim: string; hedef: string; cumle: string; aynala?: boolean }> = {
  araba: { kim: '🚗', hedef: '🏠', cumle: 'Arabayı eve götür.', aynala: true },
  balik: { kim: '🐟', hedef: '🪸', cumle: 'Balığı mercana götür.', aynala: true },
  tavsan: { kim: '🐰', hedef: '🥕', cumle: 'Tavşanı havuca götür.' },
  ari: { kim: '🐝', hedef: '🌸', cumle: 'Arıyı çiçeğe götür.' },
  salyangoz: { kim: '🐌', hedef: '🍃', cumle: 'Salyangozu yaprağa götür.' },
  kopek: { kim: '🐶', hedef: '🦴', cumle: 'Köpeği kemiğe götür.' },
};
const CIZGI_SAHNE: Record<Cizgi, SahneId> = {
  yatay: 'araba', dikey: 'ari', egik: 'tavsan', koseL: 'kopek', dalgaBuyuk: 'balik', dalgaKucuk: 'balik', zikzakSeyrek: 'tavsan', zikzakSik: 'tavsan',
  yay: 'ari', u: 'kopek', basamak: 'araba', daire: 'ari', kare: 'araba', ucgen: 'kopek', sekiz: 'balik', sarmal: 'salyangoz', ilmek: 'kopek', kesik: 'araba',
};

// Telefonda Capacitor Haptics ile (navigator.vibrate Android'de izinsiz çalışmıyordu)
const VIBRATE = (ms: number) => titret(ms >= 25 ? 'orta' : 'hafif', 80);

// Küçük çocuk parmağı için bağışlayıcı mesafeler (CSS px)
const ILERLE_TAMAM = 0.96;   // bu orana gelince hedefe vardı

const LineTracingScreen: React.FC<LineTracingScreenProps> = ({ currentCard, totalCards, onAdvance, onBack, level }) => {
  const { settings } = useAppContext();
  const isCosmic = settings.theme === 'deneme2';
  const [odak] = useState(odakAcik); // odak modu: yalnız karakterin çevresi aydınlık

  // Odak modunda çizgi alanı lamba altındaki beyaz kâğıt gibi: aydınlık daire içinde çizgi koyu görünür
  const COLORS = odak ? {
    grid: 'rgba(15,23,42,0.05)',
    band: 'rgba(15,23,42,0.10)',
    line: 'rgba(15,23,42,0.45)',
    done: '#22c55e',
    trailError: '#ef4444',
  } : isCosmic ? {
    grid: 'rgba(6,182,212,0.15)',
    band: 'rgba(30,41,59,0.85)',
    line: '#0e7490',
    done: '#22d3ee',
    trailError: '#ef4444',
  } : {
    grid: 'rgba(255,255,255,0.1)',
    band: 'rgba(255,255,255,0.22)',
    line: 'rgba(255,255,255,0.75)',
    done: '#22c55e',
    trailError: '#ef4444',
  };
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [kimPos, setKimPos] = useState<{ x: number; y: number } | null>(null);
  const [hedefPos, setHedefPos] = useState<{ x: number; y: number } | null>(null);
  const [bitti, setBitti] = useState(false);
  const drawingRef = useRef(false);
  const samplesRef = useRef<Array<{ x: number; y: number }>>([]);
  const bestIndexRef = useRef(0);
  const bittiRef = useRef(false);

  const { seviye, basari, zorlandi } = useSeviye('cizgiTakip', 2);
  const [elleDuzey, setElleDuzey] = useState<number | null>(null);
  const duzey = elleDuzey ?? seviye;
  const [kayma] = useState(() => Math.floor(Math.random() * 7)); // her oturum başka çizgiden başlasın
  const effectiveLevel: Cizgi = level ? ESKI[level] : DUZEYLER[duzey][(currentCard - 1 + kayma) % DUZEYLER[duzey].length];
  const sahne = { ...SAHNE[CIZGI_SAHNE[effectiveLevel]], ad: CIZGI_ADI[effectiveLevel] };
  const CIZGI_GENISLIK = BANT[duzey], USTUNDE = YAKIN[duzey];
  const hataRef = useRef(0); // çizgiden çıkma sayısı: azsa düzey artar, çoksa düşer

  // Yolun noktalarını üret (CSS px)
  const yolNoktalari = (w: number, h: number) => {
    const margin = 44;
    const startX = margin, endX = w - margin, span = endX - startX;
    const midY = Math.floor(h / 2), cx = Math.floor(w / 2);
    const ustY = margin, altY = h - margin;
    const pts: Array<{ x: number; y: number }> = [];
    const ekle = (x: number, y: number) => pts.push({ x, y });
    const dogru = (x1: number, y1: number, x2: number, y2: number) => {
      const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 3));
      for (let i = pts.length ? 1 : 0; i <= n; i++) ekle(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n);
    };
    const kirik = (l: [number, number][]) => { for (let i = 1; i < l.length; i++) dogru(l[i - 1][0], l[i - 1][1], l[i][0], l[i][1]); };
    const dalga = (amp: number, devir: number) => { for (let i = 0; i <= span; i += 3) ekle(startX + i, midY + Math.sin((i / span) * devir * Math.PI * 2) * amp); };
    const zikzak = (seg: number, amp: number) => kirik(Array.from({ length: seg + 1 }, (_, i) => [startX + (i / seg) * span, midY + (i % 2 === 0 ? -amp : amp)] as [number, number]));
    const R = Math.min(w, h) * 0.34;
    switch (effectiveLevel) {
      case 'yatay': dogru(startX, midY, endX, midY); break;
      case 'dikey': dogru(cx, ustY, cx, altY); break;
      case 'egik': dogru(startX + span * 0.1, altY, endX - span * 0.1, ustY); break;
      case 'koseL': kirik([[startX + span * 0.15, ustY], [startX + span * 0.15, altY], [endX - span * 0.1, altY]]); break;
      case 'dalgaBuyuk': dalga(Math.max(28, Math.min(80, h * 0.24)), 2); break;
      case 'dalgaKucuk': dalga(Math.max(18, Math.min(40, h * 0.12)), 4); break;
      case 'zikzakSeyrek': zikzak(4, Math.max(32, Math.min(90, h * 0.26))); break;
      case 'zikzakSik': zikzak(8, Math.max(24, Math.min(60, h * 0.18))); break;
      case 'yay': for (let i = 0; i <= span; i += 3) ekle(startX + i, midY + h * 0.18 - Math.sin((i / span) * Math.PI) * (h * 0.36)); break;
      case 'u': {
        const ux1 = cx - Math.min(span * 0.3, h * 0.4), ux2 = cx + Math.min(span * 0.3, h * 0.4), ur = (ux2 - ux1) / 2, uy = Math.min(altY - ur, midY);
        dogru(ux1, ustY, ux1, uy);
        for (let a = Math.PI; a >= 0; a -= 0.04) ekle(cx + Math.cos(a) * ur, uy + Math.sin(a) * ur);
        dogru(ux2, uy, ux2, ustY); break;
      }
      case 'basamak': {
        const n = 4, bx = span / n, by = (altY - ustY) / n;
        const l: [number, number][] = [[startX, altY]];
        for (let i = 0; i < n; i++) { l.push([startX + bx * i, altY - by * (i + 1)]); l.push([startX + bx * (i + 1), altY - by * (i + 1)]); }
        kirik(l); break;
      }
      case 'daire': for (let a = 0; a <= Math.PI * 2 * 0.86; a += 0.03) ekle(cx + Math.cos(a + Math.PI) * R, midY + Math.sin(a + Math.PI) * R); break;
      case 'kare': { const k = R; kirik([[cx - k, midY - k], [cx + k, midY - k], [cx + k, midY + k], [cx - k, midY + k], [cx - k, midY - k * 0.25]]); break; }
      case 'ucgen': { const k = R * 1.1; kirik([[cx, midY - k], [cx + k, midY + k * 0.8], [cx - k, midY + k * 0.8], [cx - k * 0.45, midY - k * 0.01]]); break; }
      case 'sekiz': {
        // Yatay sekiz (∞): yatay telefonda da sığar
        const ax = Math.min(span * 0.42, R * 1.6), ay = R * 0.85;
        for (let t = 0.5; t <= 0.5 + Math.PI * 2 * 0.88; t += 0.02) ekle(cx + ax * Math.sin(t), midY + ay * Math.sin(t) * Math.cos(t) * 1.6);
        break;
      }
      case 'sarmal': {
        // Dıştan içe: salyangoz dışarıdan başlar, ortadaki yaprağa gider
        const turns = 2, maxR = Math.min(w, h) * 0.38, minR = 18, tot = Math.PI * 2 * turns;
        for (let a = 0; a <= tot; a += 0.03) { const r = maxR - (a / tot) * (maxR - minR); ekle(cx + Math.cos(a + Math.PI) * r, midY + Math.sin(a + Math.PI) * r); }
        break;
      }
      case 'ilmek': {
        const radius = Math.min(w, h) * 0.26;
        for (let k = 0; k <= 1; k += 0.03) ekle(startX + (cx - startX) * k, midY + radius);
        for (let a = Math.PI / 2; a <= Math.PI / 2 + Math.PI * 2; a += 0.04) ekle(cx + Math.cos(a) * radius * -1, midY + Math.sin(a) * radius);
        for (let k = 0; k <= 1; k += 0.03) ekle(cx + (endX - cx) * k, midY + radius);
        break;
      }
      case 'kesik': dalga(Math.max(20, Math.min(50, h * 0.14)), 1.5); break;
    }
    return pts;
  };

  const drawScene = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    // Ekran dönerse ilerleme kaybolmasın: oranı koru
    const eskiOran = samplesRef.current.length > 1 ? bestIndexRef.current / (samplesRef.current.length - 1) : 0;
    const pts = yolNoktalari(w, h);
    samplesRef.current = pts;
    (window as any).__cizgiYol = pts; // otomatik test için
    bestIndexRef.current = Math.round(eskiOran * (pts.length - 1));

    const yol = (to = pts.length - 1) => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i <= to; i++) ctx.lineTo(pts[i].x, pts[i].y);
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // geniş yol bandı
    // Kesik çizgi birleştirme: bant yok, yalnız noktalı kılavuz
    if (effectiveLevel !== 'kesik') { yol(); ctx.lineWidth = CIZGI_GENISLIK; ctx.strokeStyle = COLORS.band; ctx.stroke(); }
    // ortada kesikli kılavuz çizgi
    ctx.setLineDash(effectiveLevel === 'kesik' ? [4, 16] : [10, 12]); yol(); ctx.lineWidth = effectiveLevel === 'kesik' ? 8 : 5; ctx.strokeStyle = COLORS.line; ctx.stroke(); ctx.setLineDash([]);
    cizIlerleme(ctx);

    setHedefPos(pts[pts.length - 1]);
    setKimPos(pts[bestIndexRef.current]);
    setProgress(bestIndexRef.current / (pts.length - 1));
  };

  // Geçilen kısmı yeşile boya
  const cizIlerleme = (ctx: CanvasRenderingContext2D) => {
    const pts = samplesRef.current;
    const to = bestIndexRef.current;
    if (to < 1) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i <= to; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.lineWidth = CIZGI_GENISLIK - 12;
    ctx.strokeStyle = COLORS.done;
    ctx.stroke();
    ctx.restore();
  };

  useEffect(() => {
    bestIndexRef.current = 0;
    samplesRef.current = [];
    bittiRef.current = false;
    hataRef.current = 0;
    setBitti(false);
    drawScene();
    sayInstruction(`Parmağınla ${sahne.cumle.charAt(0).toLowerCase()}${sahne.cumle.slice(1)} Çizginin üstünden git.`, 400);
    const onResize = () => drawScene();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveLevel, isCosmic, currentCard, duzey]);

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (bittiRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (e.type === 'pointerdown') {
      drawingRef.current = true;
      try { canvas.setPointerCapture(e.pointerId); } catch { }
    }
    if (e.type === 'pointerup' || e.type === 'pointercancel' || e.type === 'pointerleave') {
      // Parmak kalktı: ilerleme korunur, kaldığı yerden devam eder (hata sesi yok)
      drawingRef.current = false;
      return;
    }
    if (!drawingRef.current) return;

    const samples = samplesRef.current;
    if (samples.length < 2) return;
    const curr = bestIndexRef.current;
    // Sadece ilerideki yakın kısma bakılır: spiral/ilmekte iç halkaya atlamayı önler
    const startIdx = Math.max(0, curr - 10);
    const endIdx = Math.min(samples.length - 1, curr + 40);
    let candIdx = curr, best = Infinity;
    for (let i = startIdx; i <= endIdx; i++) {
      const d = Math.hypot(samples[i].x - x, samples[i].y - y);
      if (d < best) { best = d; candIdx = i; }
    }
    const ustunde = best <= USTUNDE;
    if (!ustunde) {
      // Çizgiden çıktı: kırmızı iz, hafif titreşim; ilerleme silinmez
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = COLORS.trailError;
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      VIBRATE(15);
      hataRef.current++;
      return;
    }
    if (candIdx > curr) {
      bestIndexRef.current = candIdx;
      cizIlerleme(ctx);
      const pct = candIdx / (samples.length - 1);
      setProgress(pct);
      setKimPos(samples[candIdx]);
      if (pct >= ILERLE_TAMAM) {
        bestIndexRef.current = samples.length - 1;
        cizIlerleme(ctx);
        setKimPos(samples[samples.length - 1]);
        setProgress(1);
        bittiRef.current = true;
        setBitti(true);
        drawingRef.current = false;
        playEffect('correct');
        sayCorrect();
        if (elleDuzey === null) { if (hataRef.current <= 8) basari(); else if (hataRef.current > 40) zorlandi(); }
        setTimeout(() => { void onAdvance(true); }, 1600);
      }
    }
  };

  return (
    <div className={`flex flex-col h-full w-full overflow-hidden landscape:flex-row ${odak ? 'bg-slate-950' : isCosmic ? 'bg-slate-900' : 'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500'}`}>
      {isCosmic && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-transparent to-slate-900/80 pointer-events-none" />
        </>
      )}

      <div className={`relative z-10 flex items-center justify-between p-3 backdrop-blur-sm ${odak ? 'opacity-30' : ''} landscape:flex-col landscape:h-full landscape:w-20 landscape:justify-start landscape:gap-4 landscape:py-4 ${isCosmic ? 'bg-slate-800/80 border-b landscape:border-r border-cyan-500/20' : 'bg-black/20'}`}>
        <button onClick={onBack} aria-label={t('app.back', 'Geri')} className={`p-2 rounded-full transition-all active:scale-95 ${isCosmic ? 'bg-slate-700 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20' : 'hover:bg-white/30'}`}>
          <ArrowLeftIcon className={`w-7 h-7 landscape:w-6 landscape:h-6 drop-shadow-lg ${isCosmic ? 'text-cyan-400' : 'text-white'}`} />
        </button>
        <div className={`font-bold text-base landscape:text-sm px-3 py-1 landscape:px-2 landscape:py-1 rounded-full shadow-lg ${isCosmic ? 'bg-cyan-900/40 text-cyan-100 border border-cyan-500/30' : 'text-white bg-white/20'}`}>
          {currentCard}/{totalCards}
        </div>
        {!level && (
          <div className="flex gap-1 landscape:flex-col" role="radiogroup" aria-label="Düzey">
            {[0, 1, 2].map((d) => (
              <button key={d} role="radio" aria-checked={duzey === d} onClick={() => setElleDuzey(d)}
                className={`h-8 w-8 rounded-full text-sm font-black shadow ${duzey === d ? 'bg-white text-indigo-700' : 'bg-white/20 text-white'}`} aria-label={`${d + 1}. düzey`}>{d + 1}</button>
            ))}
          </div>
        )}
      </div>

      <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
        <div className={`px-4 py-2 landscape:py-1 text-center ${odak ? 'opacity-30' : ''}`}>
          <p className={`text-lg landscape:text-sm font-bold drop-shadow-md ${isCosmic ? 'text-cyan-100' : 'text-white'}`}>
            {bitti ? 'Aferin! 🎉' : sahne.cumle}
          </p>
          <p className={`text-xs landscape:text-[10px] mt-0.5 ${isCosmic ? 'text-cyan-400/70' : 'text-white/80'}`}>{sahne.ad}</p>
        </div>

        <div className="flex-1 px-3 pb-2 landscape:px-4 landscape:pb-2 flex flex-col min-h-0">
          <div className="flex-1 relative min-h-0">
            <canvas
              ref={canvasRef}
              className={`w-full h-full touch-none rounded-2xl shadow-2xl border-4 ${odak ? 'bg-white border-white/10' : isCosmic ? 'bg-slate-800/50 border-cyan-500/10 shadow-cyan-900/20' : 'bg-black/30 border-white/20'}`}
              onPointerDown={handlePointer}
              onPointerMove={handlePointer}
              onPointerUp={handlePointer}
              onPointerCancel={handlePointer}
              onPointerLeave={handlePointer}
            />
            {/* Odak modu: karakterin çevresi lamba altında gibi aydınlık, geri kalanı karanlık; hedef karanlığın üstünde görünür */}
            {odak && kimPos && (() => {
              const c = canvasRef.current, R = Math.max(80, Math.min(c?.clientWidth ?? 400, c?.clientHeight ?? 300) * 0.3);
              return <div className="absolute pointer-events-none rounded-full -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-75"
                style={{ left: kimPos.x + 4, top: kimPos.y + 4, width: R * 2, height: R * 2, boxShadow: `0 0 0 200vmax ${ODAK_KARANLIK}, inset 0 0 ${R * 0.5}px ${R * 0.3}px ${ODAK_KARANLIK}` }} />;
            })()}
            {/* Hedef ve karakter (canvas'ın üstünde, dokunmayı engellemez) */}
            {hedefPos && (
              <div className={`absolute pointer-events-none text-5xl -translate-x-1/2 -translate-y-1/2 ${bitti ? 'animate-bounce' : ''}`}
                style={{ left: hedefPos.x + 4, top: hedefPos.y + 4 }}>{sahne.hedef}</div>
            )}
            {kimPos && (
              <div className="absolute pointer-events-none text-4xl -translate-x-1/2 -translate-y-1/2 drop-shadow-lg transition-[left,top] duration-75"
                style={{ left: kimPos.x + 4, top: kimPos.y + 4 }}>
                {/* emoji sola bakıyorsa yürüdüğü yöne çevir */}
                <span className="inline-block" style={sahne.aynala ? { transform: 'scaleX(-1)' } : undefined}>{sahne.kim}</span>
              </div>
            )}
            {progress === 0 && kimPos && !bitti && (
              <div className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2" style={{ left: kimPos.x + 4, top: kimPos.y + 4 }}>
                <div className="w-16 h-16 rounded-full border-4 border-white/80 animate-ping" />
              </div>
            )}
          </div>

          <div className="mt-2 landscape:mt-1 flex-shrink-0">
            <div className={`w-full rounded-full h-2 shadow-inner ${isCosmic ? 'bg-slate-700' : 'bg-white/30'}`}>
              <div className={`h-2 rounded-full transition-all duration-300 shadow-lg ${isCosmic ? 'bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-cyan-500/50' : 'bg-gradient-to-r from-emerald-400 to-green-500'}`} style={{ width: `${Math.floor(progress * 100)}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LineTracingScreen;
