import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { speak, playEffect } from '../../services/speechService.ts';
import { sayInstruction } from '../../utils/gameVoice.ts';
import { titret } from '../../utils/titresim.ts';
import { soundImitationImages } from '../../services/database/soundImitationImages.ts';
import { nesneUrl } from '../../services/nesneGorsel.ts';
import { etkinlikSay } from '../../services/sayac.ts';

// Koyun Kırkma ile aynı mekanik, iki yeni tema (Gökhan Hoca 2026-12-05, A8): Arabayı Yıka (köpüğü süngerle sil),
// Camı Sil (buğuyu sil, arkadan resim çıkar). Üstte bir örtü katmanı (canvas) parmakla silinir; %90 silinince biter.
export type SilmeTema = 'koyun' | 'araba' | 'cam';

export const TemaSecici: React.FC<{ tema: SilmeTema; onSec: (t: SilmeTema) => void }> = ({ tema, onSec }) => (
  <div className="flex gap-1 rounded-full bg-white/85 p-1 shadow-lg" role="group" aria-label="Oyun">
    {([['koyun', '🐑', 'Kırk'], ['araba', '🚗', 'Yıka'], ['cam', '🪟', 'Sil']] as const).map(([id, e, ad]) => (
      <button key={id} onClick={() => onSec(id)} aria-pressed={tema === id}
        className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-black active:scale-95 ${tema === id ? 'bg-emerald-500 text-white' : 'text-slate-700'}`}>
        <span aria-hidden="true">{e}</span>{ad}
      </button>
    ))}
  </div>
);

const ARABA_RENK = ['#ef4444', '#3b82f6', '#f59e0b', '#22c55e', '#a855f7'];
const CAM_HAYVAN = ['kedi', 'köpek', 'inek', 'at', 'tavuk', 'ördek', 'kuş', 'aslan', 'fil', 'koyun'];
const BITIS = 90;

// Araba (yandan): gövde, kabin, camlar, tekerler. viewBox 400×240
const Araba: React.FC<{ renk: string; parla: boolean }> = ({ renk, parla }) => (
  <svg viewBox="0 0 400 240" className="h-full w-full" aria-hidden="true">
    <ellipse cx={200} cy={222} rx={170} ry={10} fill="rgba(0,0,0,0.18)" />
    <path d="M 40 170 L 40 130 Q 42 112 66 108 L 120 100 L 160 56 Q 168 48 182 48 L 270 48 Q 284 48 294 60 L 330 104 L 356 110 Q 372 114 372 134 L 372 170 Q 372 180 362 180 L 50 180 Q 40 180 40 170 Z" fill={renk} />
    <path d="M 172 62 L 140 102 L 214 102 L 214 62 Z" fill="#bae6fd" />
    <path d="M 226 62 L 226 102 L 314 102 L 284 66 Q 280 62 272 62 Z" fill="#bae6fd" />
    <rect x={44} y={128} width={22} height={12} rx={4} fill="#fde68a" />
    <rect x={352} y={126} width={18} height={14} rx={4} fill="#fca5a5" />
    <rect x={190} y={116} width={22} height={6} rx={3} fill="rgba(0,0,0,0.25)" />
    <path d="M 60 140 L 360 140" stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
    {[110, 300].map((x) => (
      <g key={x}>
        <circle cx={x} cy={180} r={36} fill="#1f2937" />
        <circle cx={x} cy={180} r={18} fill="#9ca3af" />
        <circle cx={x} cy={180} r={6} fill="#4b5563" />
      </g>
    ))}
    {parla && [[90, 80], [250, 40], [340, 100], [180, 150]].map(([x, y], i) => (
      <text key={i} x={x} y={y} fontSize={34} style={{ animation: `silme-parla 1s ${i * 0.15}s ease-out both` }}>✨</text>
    ))}
  </svg>
);

const SilmeOyunu: React.FC<{ tema: 'araba' | 'cam'; onBack: () => void; onTema: (t: SilmeTema) => void }> = ({ tema, onBack, onTema }) => {
  const kutuRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ilkRef = useRef(1);
  const sayacRef = useRef(0);
  const bittiRef = useRef(false);
  const silerRef = useRef(false);
  const [tur, setTur] = useState(0);
  const [ilerleme, setIlerleme] = useState(0);
  const [bitti, setBitti] = useState(false);
  const [imlec, setImlec] = useState({ x: -100, y: -100 });
  const hayvanlar = useRef(CAM_HAYVAN.map((k) => soundImitationImages.find((i) => i.word === k)).filter((i): i is NonNullable<typeof i> => !!i));
  const hayvan = hayvanlar.current[tur % Math.max(1, hayvanlar.current.length)];

  useEffect(() => { etkinlikSay(tema === 'araba' ? 'Arabayı Yıka' : 'Camı Sil', 'acildi'); }, [tema]);
  useEffect(() => { sayInstruction(tema === 'araba' ? 'Arabayı yıka.' : 'Camı sil.', 400); }, [tema, tur]);

  const say = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const d = ctx.getImageData(0, 0, w, h).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4 * 7) if (d[i] > 40) n++;
    return n;
  };

  // Örtüyü çiz: köpük kabarcıkları ya da buğu
  const kur = useCallback(() => {
    const kutu = kutuRef.current, c = canvasRef.current;
    if (!kutu || !c) return;
    const w = kutu.clientWidth, h = kutu.clientHeight;
    c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    let tohum = 7 + tur * 131;
    const rnd = () => (tohum = (tohum * 9301 + 49297) % 233280) / 233280;
    if (tema === 'araba') {
      // Arabanın kapladığı alan (viewBox 400×240 → kutu): gövdeyi köpükle ört
      const s = Math.min(w / 400, h / 240), ox = (w - 400 * s) / 2, oy = (h - 240 * s) / 2;
      const X = (x: number) => ox + x * s, Y = (y: number) => oy + y * s;
      for (let i = 0; i < 260; i++) {
        const x = X(45 + rnd() * 325), y = Y(50 + rnd() * 165);
        if (y < Y(100) && (x < X(130) || x > X(330))) continue; // kabin dışı boşluk
        const r = (10 + rnd() * 18) * s;
        const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.7, 'rgba(240,249,255,0.97)'); g.addColorStop(1, 'rgba(186,230,253,0.9)');
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
        ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.18, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
      }
    } else {
      // Cam: buğu (yarı saydam beyaz-gri, damla izleri)
      const pad = Math.min(w, h) * 0.06;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(226,232,240,0.97)'); g.addColorStop(1, 'rgba(203,213,225,0.97)');
      ctx.fillStyle = g; ctx.fillRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 90; i++) { ctx.beginPath(); ctx.arc(pad + rnd() * (w - pad * 2), pad + rnd() * (h - pad * 2), 2 + rnd() * 6, 0, Math.PI * 2); ctx.fill(); }
    }
    ilkRef.current = Math.max(1, say(ctx, w, h));
    sayacRef.current = 0; bittiRef.current = false;
    setIlerleme(0); setBitti(false);
  }, [tema, tur]);

  // Yeni turda resim örtüsüz görünmesin: çizimden önce örtü
  useLayoutEffect(() => { kur(); }, [kur]);
  useEffect(() => {
    const z = setTimeout(kur, 120);
    const r = () => { if (!bittiRef.current) kur(); };
    window.addEventListener('resize', r);
    return () => { clearTimeout(z); window.removeEventListener('resize', r); };
  }, [kur]);

  const bitir = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    bittiRef.current = true; silerRef.current = false;
    ctx.clearRect(0, 0, w, h);
    setIlerleme(100); setBitti(true);
    void playEffect('correct'); titret('orta', 0);
    etkinlikSay(tema === 'araba' ? 'Arabayı Yıka' : 'Camı Sil', 'bitti');
    setTimeout(() => { void speak('Aferin!'); }, 900);
  };

  // Hızlı kaydırmada iki nokta arası da silinsin (ara noktalar)
  const sonRef = useRef<{ x: number; y: number } | null>(null);
  const sil = (cx: number, cy: number) => {
    const c = canvasRef.current; if (!c || bittiRef.current) return;
    const ctx = c.getContext('2d', { willReadFrequently: true }); if (!ctx) return;
    const r = c.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
    const yar = Math.max(26, Math.min(c.width, c.height) * 0.07);
    const once = sonRef.current ?? { x, y };
    const adim = Math.max(1, Math.ceil(Math.hypot(x - once.x, y - once.y) / (yar * 0.5)));
    ctx.globalCompositeOperation = 'destination-out';
    for (let k = 1; k <= adim; k++) {
      const px = once.x + ((x - once.x) * k) / adim, py = once.y + ((y - once.y) * k) / adim;
      const g = ctx.createRadialGradient(px, py, 0, px, py, yar);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.7, 'rgba(0,0,0,0.95)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath(); ctx.arc(px, py, yar, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    sonRef.current = { x, y };
    if (++sayacRef.current % 4 === 0) olc(ctx, c.width, c.height);
  };
  const olc = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const p = Math.min(100, Math.max(0, (1 - say(ctx, w, h) / ilkRef.current) * 100));
    setIlerleme(p);
    if (p >= BITIS) bitir(ctx, w, h);
  };
  const konum = (e: React.PointerEvent) => { const r = kutuRef.current?.getBoundingClientRect(); if (r) setImlec({ x: e.clientX - r.left, y: e.clientY - r.top }); };
  const down = (e: React.PointerEvent) => { if (bittiRef.current) return; silerRef.current = true; sonRef.current = null; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); konum(e); sil(e.clientX, e.clientY); };
  const move = (e: React.PointerEvent) => { konum(e); if (silerRef.current) sil(e.clientX, e.clientY); };
  const up = () => {
    silerRef.current = false; sonRef.current = null;
    const c = canvasRef.current, ctx = c?.getContext('2d', { willReadFrequently: true });
    if (c && ctx && !bittiRef.current) olc(ctx, c.width, c.height);
  };

  const araba = tema === 'araba';
  return (
    <div className="fixed inset-0 overflow-hidden select-none" style={{ touchAction: 'none', background: araba ? 'linear-gradient(180deg,#bae6fd 0%,#e0f2fe 55%,#94a3b8 56%,#64748b 100%)' : 'linear-gradient(180deg,#fef3c7,#fde68a)' }}>
      <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between gap-2 p-3">
        <button onClick={onBack} className="p-3 rounded-full bg-white/90 shadow-lg" aria-label="Geri">
          <svg className="w-6 h-6 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <TemaSecici tema={tema} onSec={onTema} />
        <button onClick={kur} className="p-3 rounded-full bg-white/90 shadow-lg" aria-label="Baştan">
          <svg className="w-6 h-6 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
        </button>
      </div>
      <div className="absolute top-[4.5rem] left-1/2 -translate-x-1/2 z-40 w-64">
        <div className="bg-white/50 backdrop-blur rounded-full p-1.5 shadow-lg">
          <div className="bg-white/60 rounded-full h-4 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-200" style={{ width: `${ilerleme}%`, background: 'linear-gradient(90deg,#38bdf8,#22c55e)' }} />
          </div>
        </div>
      </div>

      {/* Sahne: altta resim, üstte silinen örtü (aynı kutu) */}
      <div className="absolute inset-x-3 top-28 bottom-6 sm-landscape:top-24 flex items-center justify-center">
        <div ref={kutuRef} className="relative h-full w-full max-w-3xl"
          style={araba ? undefined : { width: 'min(100%, 48rem, calc((100vh - 8.5rem) * 4 / 3))', aspectRatio: '4 / 3', height: 'auto' }}>
          {araba ? (
            <div className="absolute inset-0"><Araba renk={ARABA_RENK[tur % ARABA_RENK.length]} parla={bitti} /></div>
          ) : (
            <div className="absolute inset-0 rounded-2xl border-[14px] border-amber-700 bg-sky-100 shadow-2xl overflow-hidden">
              {hayvan && <img src={nesneUrl(hayvan.imageUrl)} alt="" draggable={false} className="h-full w-full object-cover" />}
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[10px] -translate-x-1/2 bg-amber-700" />
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[10px] -translate-y-1/2 bg-amber-700" />
            </div>
          )}
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ cursor: 'none' }}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} />
          {!bitti && (
            <div className="pointer-events-none absolute z-30 text-5xl" style={{ left: imlec.x - 28, top: imlec.y - 28 }} aria-hidden="true">{araba ? '🧽' : '🧤'}</div>
          )}
        </div>
      </div>

      {bitti && (
        <div className="absolute top-28 sm-landscape:top-auto sm-landscape:bottom-2 left-0 right-0 z-50 flex justify-center">
          <div className="bg-white/95 rounded-2xl p-4 px-6 sm-landscape:p-2 sm-landscape:px-4 sm-landscape:flex sm-landscape:items-center sm-landscape:gap-4 text-center shadow-2xl border-4 border-green-400" style={{ animation: 'silme-gir .5s ease-out' }}>
            <h2 className="text-2xl font-black text-green-600 mb-3 sm-landscape:mb-0 sm-landscape:text-xl">✨ {araba ? 'Araba tertemiz!' : 'Cam tertemiz!'} ✨</h2>
            <button onClick={() => setTur((t) => t + 1)} className="bg-green-500 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg text-lg active:scale-95">
              {araba ? '🚗 Sıradaki araba' : '🪟 Sıradaki cam'}
            </button>
          </div>
        </div>
      )}
      <style>{`
        @keyframes silme-parla { 0% { opacity: 0; transform: scale(.3) } 50% { opacity: 1; transform: scale(1.2) } 100% { opacity: .9; transform: scale(1) } }
        @keyframes silme-gir { 0% { transform: scale(.5); opacity: 0 } 70% { transform: scale(1.08) } 100% { transform: scale(1); opacity: 1 } }
      `}</style>
    </div>
  );
};

export default SilmeOyunu;
