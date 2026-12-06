import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { OyunCercevesi } from '../oyunKiti/OyunKiti.tsx';
import { speak } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { SERBEST_CIZIM } from '../../data/hocaIcerik2.ts';

// Serbest Çizim (Gökhan Hoca 2026-12-05): boş kâğıt, 8 renk, 3 kalınlık, silgi, geri al, temizle. Doğru/yanlış yok.
// Çizgiler dizi olarak tutulur: geri alma ve ekran dönünce yeniden çizim bunun üstünden.
const RENKLER = ['#111827', '#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];
const KALINLIK = [6, 14, 28];
interface Cizgi { renk: string; k: number; silgi: boolean; n: [number, number][] } // noktalar 0..1 (oran)

const SerbestCizim: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const tuval = useRef<HTMLCanvasElement>(null);
  const kutu = useRef<HTMLDivElement>(null);
  const cizgiler = useRef<Cizgi[]>([]);
  const simdiki = useRef<Cizgi | null>(null);
  const [renk, setRenk] = useState(RENKLER[1]);
  const [k, setK] = useState(1);
  const [silgi, setSilgi] = useState(false);
  const [sayi, setSayi] = useState(0); // geri al / temizle düğmelerinin durumu için
  const [sor, setSor] = useState(false);

  useEffect(() => { etkinlikSay('Serbest Çizim', 'acildi'); const z = setTimeout(() => speak(SERBEST_CIZIM.giris), 400); return () => clearTimeout(z); }, []);

  const ciz = useCallback((c: Cizgi, ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.globalCompositeOperation = c.silgi ? 'destination-out' : 'source-over';
    ctx.strokeStyle = c.renk; ctx.fillStyle = c.renk; ctx.lineWidth = c.k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (c.n.length === 1) { ctx.beginPath(); ctx.arc(c.n[0][0] * w, c.n[0][1] * h, c.k / 2, 0, Math.PI * 2); ctx.fill(); return; }
    ctx.beginPath(); ctx.moveTo(c.n[0][0] * w, c.n[0][1] * h);
    for (let i = 1; i < c.n.length; i++) ctx.lineTo(c.n[i][0] * w, c.n[i][1] * h);
    ctx.stroke();
  }, []);

  const hepsiniCiz = useCallback(() => {
    const c = tuval.current; if (!c) return;
    const ctx = c.getContext('2d')!; const o = window.devicePixelRatio || 1;
    ctx.setTransform(o, 0, 0, o, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
    const w = c.width / o, h = c.height / o;
    for (const x of cizgiler.current) ciz(x, ctx, w, h);
  }, [ciz]);

  // Boyut: kutunun tamamı; dönünce oranlı noktalar yeniden çizilir
  useLayoutEffect(() => {
    const ayarla = () => {
      const c = tuval.current, b = kutu.current; if (!c || !b) return;
      const o = window.devicePixelRatio || 1, r = b.getBoundingClientRect();
      c.width = Math.round(r.width * o); c.height = Math.round(r.height * o);
      c.style.width = `${r.width}px`; c.style.height = `${r.height}px`;
      hepsiniCiz();
    };
    ayarla();
    const g = new ResizeObserver(ayarla); if (kutu.current) g.observe(kutu.current);
    return () => g.disconnect();
  }, [hepsiniCiz]);

  const nokta = (e: React.PointerEvent): [number, number] => {
    const r = tuval.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  const bas = (e: React.PointerEvent) => {
    if (simdiki.current) return; // ikinci parmak yok sayılır
    (e.target as Element).setPointerCapture?.(e.pointerId);
    simdiki.current = { renk, k: KALINLIK[k] * (silgi ? 2 : 1), silgi, n: [nokta(e)] };
    const c = tuval.current!, o = window.devicePixelRatio || 1;
    ciz(simdiki.current, c.getContext('2d')!, c.width / o, c.height / o);
  };
  const surukle = (e: React.PointerEvent) => {
    const s = simdiki.current; if (!s) return;
    const p = nokta(e); const son = s.n[s.n.length - 1];
    s.n.push(p);
    const c = tuval.current!, o = window.devicePixelRatio || 1, w = c.width / o, h = c.height / o, ctx = c.getContext('2d')!;
    ciz({ ...s, n: [son, p] }, ctx, w, h);
  };
  const birak = () => {
    if (!simdiki.current) return;
    cizgiler.current.push(simdiki.current); simdiki.current = null; setSayi(cizgiler.current.length);
  };
  const geriAl = () => { cizgiler.current.pop(); setSayi(cizgiler.current.length); hepsiniCiz(); };
  const temizle = () => { cizgiler.current = []; setSayi(0); setSor(false); hepsiniCiz(); };
  const bitti = () => { etkinlikSay('Serbest Çizim', 'bitti'); void speak(SERBEST_CIZIM.bitti); };

  const dugme = 'h-11 min-w-11 sm-landscape:h-10 sm-landscape:min-w-10 rounded-xl bg-white px-2 text-xl font-black shadow active:scale-95 disabled:opacity-30';
  return (
    <OyunCercevesi baslik="Serbest Çizim" emoji="🖍️" onBack={onBack} yonerge={SERBEST_CIZIM.giris}>
      <div className="absolute inset-0 flex flex-col sm-landscape:flex-row gap-2 px-3 pb-3">
        <div ref={kutu} className="relative min-h-0 flex-1 overflow-hidden rounded-3xl bg-white shadow-inner ring-2 ring-slate-200">
          <canvas ref={tuval} className="absolute inset-0 touch-none" onPointerDown={bas} onPointerMove={surukle} onPointerUp={birak} onPointerCancel={birak} onPointerLeave={birak} aria-label="Çizim kâğıdı" />
        </div>
        {/* araçlar: dikeyde altta, yatayda sağda */}
        <div className="flex shrink-0 flex-col sm-landscape:w-[10.5rem] sm-landscape:justify-center gap-2">
          <div className="grid grid-cols-8 sm-landscape:grid-cols-4 gap-1.5">
            {RENKLER.map((r) => (
              <button key={r} onClick={() => { setRenk(r); setSilgi(false); }} aria-label="Renk" aria-pressed={!silgi && renk === r}
                className={`aspect-square rounded-full shadow active:scale-95 ${!silgi && renk === r ? 'ring-4 ring-offset-2 ring-slate-700' : ''}`} style={{ background: r }} />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {KALINLIK.map((x, i) => (
              <button key={x} onClick={() => setK(i)} aria-label={`Kalınlık ${i + 1}`} aria-pressed={k === i}
                className={`flex h-11 w-11 sm-landscape:h-10 sm-landscape:w-10 items-center justify-center rounded-xl bg-white shadow ${k === i ? 'ring-4 ring-sky-400' : ''}`}>
                <span className="rounded-full bg-slate-700" style={{ width: x * 0.9, height: x * 0.9, maxWidth: 30, maxHeight: 30 }} />
              </button>
            ))}
            <button onClick={() => setSilgi((s) => !s)} aria-pressed={silgi} aria-label="Silgi" className={`${dugme} ${silgi ? 'ring-4 ring-sky-400' : ''}`}>🧽</button>
            <button onClick={geriAl} disabled={!sayi} aria-label="Geri al" className={dugme}>↶</button>
            <button onClick={() => (sayi ? setSor(true) : undefined)} disabled={!sayi} aria-label="Temizle" className={dugme}>🗑️</button>
            <button onClick={bitti} disabled={!sayi} aria-label="Bitti" className={`${dugme} bg-emerald-500 text-white`}>⭐</button>
          </div>
        </div>
        {sor && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/30" onClick={() => setSor(false)}>
            <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <span className="text-lg font-black text-slate-700">Resim silinsin mi?</span>
              <div className="flex gap-3">
                <button onClick={temizle} className="rounded-2xl bg-rose-500 px-6 py-3 text-lg font-black text-white active:scale-95">Sil</button>
                <button onClick={() => setSor(false)} className="rounded-2xl bg-slate-100 px-6 py-3 text-lg font-black text-slate-700 active:scale-95">Vazgeç</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </OyunCercevesi>
  );
};

export default SerbestCizim;
