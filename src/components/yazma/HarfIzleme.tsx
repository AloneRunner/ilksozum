import React, { useCallback, useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import { playEffect } from '../../services/speechService.ts';
import { sayInstruction } from '../../utils/gameVoice.ts';
import { titret } from '../../utils/titresim.ts';

// Harf ya da hece üstünden parmakla geçme denetimi (Harf Çizgisi ve Hece Okuma yazma adımı ortak).
// Kontrol: yazının üstünde bir nokta ağı var. Çocuk yazının çoğunu boyamalı (KAPLAMA), çizdiğinin çoğu yazının üstünde
// kalmalı (UZERINDE) ve yazının her bölgesi ayrı ayrı boyanmalı (BOLGE; harf başına 3 sütun × 3 satır). Karalama kabul edilmez.
// Gökhan Hoca (2026-12-05): "daha harfi çizmeden kabul ediyor". Yarıçap yazının kalınlığına göre, eşikler profildeki
// "çizim hassasiyeti"ne göre. Kolay = eski davranış (ince motor güçlüğü olan çocuk için).
const AG_ADIM = 7; // nokta ağı aralığı (CSS px)
export type Hassasiyet = 'kolay' | 'normal' | 'titiz';
const ESIK: Record<Hassasiyet, { kaplama: number; uzerinde: number; bolge: number }> = {
  kolay: { kaplama: 0.7, uzerinde: 0.45, bolge: 0 },
  normal: { kaplama: 0.85, uzerinde: 0.6, bolge: 0.7 },
  titiz: { kaplama: 0.92, uzerinde: 0.72, bolge: 0.8 },
};
const SATIR = 3;
const VIBRATE = (ms: number) => titret(ms >= 25 ? 'orta' : 'hafif', 80);

export interface IzlemeRenk { harf: string; harfBitti: string; cizgi: string }
export interface HarfIzlemeTutamac { temizle: () => void }
interface Props {
  metin: string;
  hassasiyet: Hassasiyet;
  renk: IzlemeRenk;
  onTamam: () => void;
  /** oran: 0–1 (eşiğe göre), uyari: çocuğa/öğretmene kısa açıklama */
  onDurum?: (oran: number, uyari: string) => void;
  className?: string;
  style?: React.CSSProperties;
  kenar?: number; // kutu kenarlığı (px); dokunma koordinatı içerik alanına göre
}
type Nokta = { x: number; y: number; boyandi: boolean; b: number };

export const HarfIzleme = forwardRef<HarfIzlemeTutamac, Props>(({ metin, hassasiyet, renk, onTamam, onDurum, className, style, kenar = 4 }, ref) => {
  const esik = ESIK[hassasiyet];
  const [strokes, setStrokes] = useState<Array<Array<{ x: number; y: number }>>>([]);
  const [currentStroke, setCurrentStroke] = useState<Array<{ x: number; y: number }>>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const boyutRef = useRef(0);
  const agRef = useRef<Nokta[]>([]);
  const izgaraRef = useRef<Map<string, number[]>>(new Map());
  const sayacRef = useRef({ boyanan: 0, cizilen: 0, uzerinde: 0 });
  const yaricapRef = useRef({ boya: 28, uzak: 36 });
  const bolgeRef = useRef<{ toplam: number[]; boyanan: number[] }>({ toplam: [], boyanan: [] });
  const sonUyariRef = useRef(0);
  const completingRef = useRef(false);
  const durum = (oran: number, uyari: string) => onDurum?.(oran, uyari);

  const anahtar = (x: number, y: number) => `${Math.floor(x / yaricapRef.current.boya)},${Math.floor(y / yaricapRef.current.boya)}`;

  // Yazıyı çiz ve nokta ağını çıkar
  const hazirla = useCallback(() => {
    const cont = containerRef.current, canvas = canvasRef.current;
    if (!cont || !canvas) return;
    const size = cont.clientWidth;
    if (size < 10) return;
    const eskiBoyut = boyutRef.current;
    boyutRef.current = size;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.floor(size * dpr);
    canvas.height = Math.floor(size * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const font = getComputedStyle(document.body).fontFamily || 'sans-serif';
    // Tek harf kutunun %72'si; hece sığmazsa küçülür (genişlik en çok %88)
    let boy = Math.round(size * 0.72);
    ctx.font = `bold ${boy}px ${font}`;
    const gen = ctx.measureText(metin).width;
    if (gen > size * 0.88) { boy = Math.floor(boy * (size * 0.88) / gen); ctx.font = `bold ${boy}px ${font}`; }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const m = ctx.measureText(metin);
    const y = size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    ctx.fillStyle = '#000';
    ctx.fillText(metin, size / 2, y);

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const ag: Nokta[] = [];
    for (let py = AG_ADIM / 2; py < size; py += AG_ADIM) {
      for (let px = AG_ADIM / 2; px < size; px += AG_ADIM) {
        const i = (Math.floor(py * dpr) * canvas.width + Math.floor(px * dpr)) * 4 + 3;
        if (data[i] > 128) ag.push({ x: px, y: py, boyandi: false, b: 0 });
      }
    }
    // Çizgi kalınlığı ≈ 2 × alan / çevre (kenar noktası = 4 komşusundan biri yazı dışında)
    const var_ = new Set(ag.map((p) => `${p.x},${p.y}`));
    const kenarSay = ag.filter((p) => [[AG_ADIM, 0], [-AG_ADIM, 0], [0, AG_ADIM], [0, -AG_ADIM]].some(([dx, dy]) => !var_.has(`${p.x + dx},${p.y + dy}`))).length;
    const kalinlik = kenarSay ? (2 * ag.length * AG_ADIM) / kenarSay : 30;
    yaricapRef.current = hassasiyet === 'kolay' ? { boya: 28, uzak: 36 } : { boya: Math.max(10, kalinlik * 0.7), uzak: Math.max(16, kalinlik * 1.0) };
    // Bölgeler: harf başına 3 sütun (en çok 9), 3 satır; az noktalı bölge (< %4 / harf sayısı) denetlenmez
    const sutun = Math.min(9, 3 * Math.max(1, [...metin].length));
    const xs = ag.map((p) => p.x), ys = ag.map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs) + 1, Math.min(...ys), Math.max(...ys) + 1];
    const toplam = Array(sutun * SATIR).fill(0);
    ag.forEach((p) => {
      p.b = Math.min(sutun - 1, Math.floor(((p.x - x0) / (x1 - x0)) * sutun)) + sutun * Math.min(SATIR - 1, Math.floor(((p.y - y0) / (y1 - y0)) * SATIR));
      toplam[p.b]++;
    });
    bolgeRef.current = { toplam, boyanan: Array(sutun * SATIR).fill(0) };
    const izgara = new Map<string, number[]>();
    ag.forEach((p, i) => { const k = anahtar(p.x, p.y); const l = izgara.get(k); if (l) l.push(i); else izgara.set(k, [i]); });
    agRef.current = ag;
    izgaraRef.current = izgara;
    (window as any).__harfAg = ag; // otomatik test için (tools: harf çizgisi denetimi)
    (window as any).__harfYaricap = yaricapRef.current;

    // Görünen soluk yazı
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = renk.harf;
    ctx.fillText(metin, size / 2, y);

    if (eskiBoyut && eskiBoyut !== size) { setStrokes([]); setCurrentStroke([]); }
    sayacRef.current = { boyanan: 0, cizilen: 0, uzerinde: 0 };
    completingRef.current = false;
    durum(0, '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metin, renk.harf, hassasiyet]);

  useEffect(() => {
    // Yazı tipi yüklenmeden ölçersek harf yanlış çıkar
    const h = () => hazirla();
    if ((document as any).fonts?.ready) (document as any).fonts.ready.then(h); else h();
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, [hazirla]);

  const temizle = () => { setStrokes([]); setCurrentStroke([]); hazirla(); };
  useImperativeHandle(ref, () => ({ temizle }));

  const noktaBoya = (x: number, y: number) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = renk.harfBitti;
    ctx.fillRect(x - AG_ADIM / 2, y - AG_ADIM / 2, AG_ADIM, AG_ADIM);
  };

  const noktaEkle = (x: number, y: number) => {
    const ag = agRef.current, izgara = izgaraRef.current, sayac = sayacRef.current;
    const { boya, uzak } = yaricapRef.current;
    const cx = Math.floor(x / boya), cy = Math.floor(y / boya);
    let enYakin = Infinity;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const l = izgara.get(`${cx + dx},${cy + dy}`);
      if (!l) continue;
      for (const i of l) {
        const p = ag[i];
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < enYakin) enYakin = d;
        if (d <= boya && !p.boyandi) { p.boyandi = true; sayac.boyanan++; bolgeRef.current.boyanan[p.b]++; noktaBoya(p.x, p.y); }
      }
    }
    sayac.cizilen++;
    if (enYakin <= uzak) sayac.uzerinde++;
  };

  // Eksik bölgelerin noktaları kısa süre turuncu yanar
  const eksikGoster = (bolgeler: number[]) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !bolgeler.length) return;
    const noktalar = agRef.current.filter((p) => !p.boyandi && bolgeler.includes(p.b));
    ctx.fillStyle = 'rgba(251,191,36,0.85)';
    noktalar.forEach((p) => ctx.fillRect(p.x - AG_ADIM / 2, p.y - AG_ADIM / 2, AG_ADIM, AG_ADIM));
    setTimeout(() => {
      if (completingRef.current) return;
      ctx.fillStyle = renk.harf;
      noktalar.filter((p) => !p.boyandi).forEach((p) => { ctx.clearRect(p.x - AG_ADIM / 2, p.y - AG_ADIM / 2, AG_ADIM, AG_ADIM); ctx.fillRect(p.x - AG_ADIM / 2, p.y - AG_ADIM / 2, AG_ADIM, AG_ADIM); });
    }, 1200);
  };

  const kontrolEt = () => {
    if (completingRef.current) return;
    const ag = agRef.current, sayac = sayacRef.current;
    if (!ag.length) return;
    const k = sayac.boyanan / ag.length;
    const u = sayac.cizilen ? sayac.uzerinde / sayac.cizilen : 0;
    const { toplam, boyanan } = bolgeRef.current;
    const harfSay = Math.max(1, [...metin].length);
    const eksik = esik.bolge ? toplam.map((_, i) => i).filter((i) => toplam[i] >= (ag.length * 0.04) / harfSay && boyanan[i] / toplam[i] < esik.bolge) : [];
    const oran = Math.min(1, (eksik.length ? Math.min(k, esik.kaplama * 0.95) : k) / esik.kaplama);
    (window as any).__harfDurum = { k, u, eksik };
    if (k >= esik.kaplama && u >= esik.uzerinde && !eksik.length) {
      completingRef.current = true;
      durum(1, '');
      VIBRATE(30);
      playEffect('correct');
      sayInstruction('Çok güzel çizdin!');
      setTimeout(() => onTamam(), 1500);
      return;
    }
    const simdi = Date.now(), konussun = simdi - sonUyariRef.current > 6000;
    if (k >= esik.kaplama * 0.6 && u < esik.uzerinde) {
      durum(oran, 'Harfin dışına çok taştı. Harfin üstünden gidelim.');
      if (konussun) { sonUyariRef.current = simdi; void sayInstruction('Harfin üstünden git.', 0); }
    } else if (k >= esik.kaplama * 0.6) {
      durum(oran, 'Biraz daha çiz: turuncu yerler eksik.');
      eksikGoster(eksik.length ? eksik : toplam.map((_, i) => i));
      if (konussun) { sonUyariRef.current = simdi; void sayInstruction('Biraz daha çiz.', 0); }
    } else durum(oran, '');
  };

  const konum = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left - kenar, y: e.clientY - rect.top - kenar };
  };
  const down = (e: React.PointerEvent) => {
    if (completingRef.current) return;
    drawingRef.current = true;
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* yok say */ }
    const p = konum(e);
    noktaEkle(p.x, p.y);
    setCurrentStroke([p]);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawingRef.current) return;
    const p = konum(e);
    noktaEkle(p.x, p.y);
    setCurrentStroke((prev) => [...prev, p]);
  };
  const up = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setStrokes((prev) => (currentStroke.length ? [...prev, currentStroke] : prev));
    setCurrentStroke([]);
    kontrolEt();
  };
  const nokta = (s: Array<{ x: number; y: number }>) => s.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div ref={containerRef} className={`relative touch-none ${className || ''}`} style={{ aspectRatio: '1', boxSizing: 'content-box', ...style }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {strokes.map((s, i) => s.length > 1 && (
          <polyline key={i} points={nokta(s)} fill="none" stroke={renk.cizgi} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
        ))}
        {currentStroke.length > 1 && (
          <polyline points={nokta(currentStroke)} fill="none" stroke={renk.cizgi} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
        )}
      </svg>
    </div>
  );
});
HarfIzleme.displayName = 'HarfIzleme';
