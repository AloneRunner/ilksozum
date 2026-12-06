import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Kutlama, OyunCercevesi, OyunSonu, useSeviye } from '../oyunKiti/OyunKiti.tsx';
import { speak, playEffect } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { titret } from '../../utils/titresim.ts';

// El–göz koordinasyonu (Gökhan Hoca, 2026-12-05). İki oyun, ceza ve süre yok; kolay başlar, başardıkça zorlaşır (useSeviye).

// ---------------------------------------------------------------------------------------------------------------
// Sepetle Yakala: sepet parmakla sağa sola kayar, düşen elmalar yakalanır. Kaçan elma yalnız kaybolur.
// Düzey 1: tek elma, yavaş · 2: iki elma, daha hızlı · 3: arada taş düşer (sepete girerse sepet sallanır, ses yok).
const HEDEF_ELMA = 10;
interface Dusen { id: number; x: number; y: number; hiz: number; tas: boolean }

export const SepetYakala: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { seviye, basari, zorlandi } = useSeviye('sepetYakala', 2);
  const alan = useRef<HTMLDivElement>(null);
  const [sepetX, setSepetX] = useState(0.5); // alan genişliğinin oranı
  const sepetRef = useRef(0.5);
  const [dusenler, setDusenler] = useState<Dusen[]>([]);
  const [tutulan, setTutulan] = useState(0);
  const [sallan, setSallan] = useState(false);
  const [kutla, setKutla] = useState(false);
  const [bitti, setBitti] = useState(false);
  const [tur, setTur] = useState(0);
  const durum = useRef({ dusenler: [] as Dusen[], tutulan: 0, kacan: 0, sayac: 0, sonUret: 0, bitti: false });

  useEffect(() => { etkinlikSay('Sepetle Yakala', 'acildi'); }, []);
  useEffect(() => {
    durum.current = { dusenler: [], tutulan: 0, kacan: 0, sayac: 0, sonUret: 0, bitti: false };
    setDusenler([]); setTutulan(0); setBitti(false);
    void speak('Sepeti kaydır, elmaları yakala.');
    const ayni = [1, 2, 2][seviye], hizTaban = [0.18, 0.26, 0.32][seviye], aralik = [1500, 1100, 900][seviye];
    let son = performance.now(), raf = 0;
    const adim = (t: number) => {
      const d = durum.current, dt = Math.min(0.05, (t - son) / 1000); son = t;
      if (d.bitti) return;
      if (d.dusenler.length < ayni && t - d.sonUret > aralik) {
        d.sonUret = t;
        const tas = seviye === 2 && Math.random() < 0.25;
        d.dusenler.push({ id: d.sayac++, x: 0.1 + Math.random() * 0.8, y: -0.08, hiz: hizTaban * (0.85 + Math.random() * 0.3), tas });
      }
      const kalan: Dusen[] = [];
      for (const o of d.dusenler) {
        o.y += o.hiz * dt;
        // sepet hizası: y 0.82–0.92 arası, yatayda sepet genişliğinin yarısı (oran)
        if (o.y >= 0.82 && o.y <= 0.93 && Math.abs(o.x - sepetRef.current) < 0.13) {
          if (o.tas) { setSallan(true); setTimeout(() => setSallan(false), 500); titret('hafif', 60); }
          else { d.tutulan++; setTutulan(d.tutulan); void playEffect('correct', { volume: 0.3 }); titret('hafif', 30); }
          continue;
        }
        if (o.y > 1.05) { if (!o.tas) d.kacan++; continue; }
        kalan.push(o);
      }
      d.dusenler = kalan;
      setDusenler([...kalan]);
      if (d.tutulan >= HEDEF_ELMA) {
        d.bitti = true;
        if (d.kacan <= 5) basari(); else if (d.kacan > 15) zorlandi();
        etkinlikSay('Sepetle Yakala', 'bitti');
        setKutla(true);
        return;
      }
      raf = requestAnimationFrame(adim);
    };
    raf = requestAnimationFrame(adim);
    return () => cancelAnimationFrame(raf);
  }, [tur]); // eslint-disable-line react-hooks/exhaustive-deps

  const kaydir = (e: React.PointerEvent) => {
    const r = alan.current?.getBoundingClientRect(); if (!r) return;
    const x = Math.min(0.92, Math.max(0.08, (e.clientX - r.left) / r.width));
    sepetRef.current = x; setSepetX(x);
  };

  return (
    <OyunCercevesi baslik="Sepetle Yakala" emoji="🧺" onBack={onBack} adim={Math.min(tutulan, HEDEF_ELMA)} toplamAdim={HEDEF_ELMA} yonerge="Sepeti kaydır, elmaları yakala.">
      <div ref={alan} className="absolute inset-0 touch-none select-none overflow-hidden rounded-t-3xl bg-gradient-to-b from-sky-200 to-emerald-100"
        onPointerDown={(e) => { (e.currentTarget as Element).setPointerCapture?.(e.pointerId); kaydir(e); }} onPointerMove={kaydir}>
        <div className="absolute inset-x-0 bottom-0 h-[8%] bg-emerald-400/70" />
        {dusenler.map((o) => (
          <span key={o.id} className="pointer-events-none absolute -translate-x-1/2 text-5xl sm-landscape:text-4xl" style={{ left: `${o.x * 100}%`, top: `${o.y * 100}%` }} aria-hidden>{o.tas ? '🪨' : '🍎'}</span>
        ))}
        <span className={`pointer-events-none absolute bottom-[4%] -translate-x-1/2 text-[5.5rem] leading-none sm-landscape:text-7xl ${sallan ? 'ok-sallan' : ''}`} style={{ left: `${sepetX * 100}%` }} aria-hidden>🧺</span>
        <Kutlama acik={kutla} onBitti={() => { setKutla(false); setBitti(true); }} />
        {bitti && <OyunSonu onTekrar={() => setTur((x) => x + 1)} onBack={onBack} />}
      </div>
    </OyunCercevesi>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Yoldan Taşı: karakter parmakla yolun (kanalın) içinden hedefe taşınır. Kenara gelince başa dönmez, orada durur ve
// titrer. Düzey: kanal daralır, kıvrım artar.
const W = 400, H = 300;
const SAHNELER = [
  { kim: '🐝', hedef: '🌸', soz: 'Arıyı çiçeğe götür.' },
  { kim: '🚗', hedef: '🏠', soz: 'Arabayı garaja götür.' },
];
// Kontrol noktalarından yumuşak yol (Catmull-Rom) örnekleri
const yolUret = (duzey: number, tohum: number) => {
  const r = (() => { let h = tohum * 9301 + 49297; return () => { h = (h * 9301 + 49297) % 233280; return h / 233280; }; })();
  const n = [3, 4, 6][duzey];
  const noktalar: [number, number][] = Array.from({ length: n + 1 }, (_, i) => [40 + (i * (W - 80)) / n, i === 0 || i === n ? H / 2 : 50 + r() * (H - 100)]);
  const ornek: [number, number][] = [];
  for (let i = 0; i < noktalar.length - 1; i++) {
    const p0 = noktalar[Math.max(0, i - 1)], p1 = noktalar[i], p2 = noktalar[i + 1], p3 = noktalar[Math.min(noktalar.length - 1, i + 2)];
    for (let t = 0; t < 1; t += 0.02) {
      const t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      ornek.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  ornek.push(noktalar[noktalar.length - 1]);
  return ornek;
};
const TUR_SAYISI = 4;

export const YoldanTasi: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { seviye, basari, zorlandi } = useSeviye('yoldanTasi', 2);
  const [tur, setTur] = useState(0);
  const [oyun, setOyun] = useState(0);
  const yol = useMemo(() => yolUret(seviye, tur * 7 + oyun * 31 + 3), [seviye, tur, oyun]);
  const genislik = [64, 50, 38][seviye];
  const sahne = SAHNELER[tur % 2];
  const svg = useRef<SVGSVGElement>(null);
  const [kim, setKim] = useState<[number, number]>(yol[0]);
  const [tutuyor, setTutuyor] = useState(false);
  const [carpti, setCarpti] = useState(false);
  const [kutla, setKutla] = useState(false);
  const [bitti, setBitti] = useState(false);
  const carpma = useRef(0);
  const enIleri = useRef(0);

  useEffect(() => { etkinlikSay('Yoldan Taşı', 'acildi'); }, []);
  useEffect(() => {
    setKim(yol[0]); enIleri.current = 0;
    void (async () => { if (tur === 0) await speak('Yoldan çıkmadan taşı.'); await speak(sahne.soz); })();
  }, [yol]); // eslint-disable-line react-hooks/exhaustive-deps

  const nokta = (e: React.PointerEvent): [number, number] | null => {
    const m = svg.current?.getScreenCTM(); if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y];
  };
  const enYakin = (p: [number, number]) => {
    let iyi = 0, d = Infinity;
    yol.forEach(([x, y], i) => { const k = (x - p[0]) ** 2 + (y - p[1]) ** 2; if (k < d) { d = k; iyi = i; } });
    return { i: iyi, d: Math.sqrt(d) };
  };
  const bas = (e: React.PointerEvent) => {
    const p = nokta(e); if (!p || kutla) return;
    if (Math.hypot(p[0] - kim[0], p[1] - kim[1]) > 45) return; // karakterin üstünden tutulur
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    setTutuyor(true);
  };
  const surukle = (e: React.PointerEvent) => {
    if (!tutuyor || kutla) return;
    const p = nokta(e); if (!p) return;
    const { i, d } = enYakin(p);
    // Kanal dışına çıkma ya da kestirme (yolu atlama) olmaz: karakter kenarda durur
    if (d > genislik / 2 - 4 || i > enIleri.current + 12) {
      if (!carpti) { setCarpti(true); carpma.current++; titret('hafif', 40); setTimeout(() => setCarpti(false), 350); }
      return;
    }
    enIleri.current = Math.max(enIleri.current, i);
    setKim(p);
    const son = yol[yol.length - 1];
    if (i >= yol.length - 3 || Math.hypot(p[0] - son[0], p[1] - son[1]) < genislik / 2) {
      setTutuyor(false); setKutla(true); void playEffect('correct');
    }
  };
  const sonraki = () => {
    setKutla(false);
    if (tur + 1 < TUR_SAYISI) { setTur(tur + 1); return; }
    if (carpma.current <= 6) basari(); else if (carpma.current > 20) zorlandi();
    etkinlikSay('Yoldan Taşı', 'bitti');
    setBitti(true);
  };
  const d = `M ${yol.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;
  const son = yol[yol.length - 1];

  return (
    <OyunCercevesi baslik="Yoldan Taşı" emoji="🐝" onBack={onBack} adim={tur} toplamAdim={TUR_SAYISI} yonerge={sahne.soz}>
      <div className="absolute inset-0 flex items-center justify-center p-2">
        {/* kutu oranı viewBox ile aynı: harf kutusu boşluğu olmasın, dokunma koordinatı şaşmasın */}
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} style={{ width: `min(100%, calc((100vh - 7rem) * ${W / H}))`, aspectRatio: `${W} / ${H}` }} className="touch-none select-none rounded-3xl bg-gradient-to-br from-lime-100 to-emerald-200 shadow-inner"
          onPointerDown={bas} onPointerMove={surukle} onPointerUp={() => setTutuyor(false)} onPointerCancel={() => setTutuyor(false)} role="img" aria-label={sahne.soz}>
          <path d={d} fill="none" stroke="#a16207" strokeOpacity={0.25} strokeWidth={genislik + 10} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke="#fef3c7" strokeWidth={genislik} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke="#f59e0b" strokeWidth={3} strokeDasharray="8 10" strokeLinecap="round" opacity={0.6} />
          <text x={son[0]} y={son[1]} fontSize={44} textAnchor="middle" dominantBaseline="central">{sahne.hedef}</text>
          <g transform={`translate(${kim[0].toFixed(1)} ${kim[1].toFixed(1)})`}>
            {!tutuyor && !kutla && kim === yol[0] && <circle r={30} fill="none" stroke="#fff" strokeWidth={4} opacity={0.9}><animate attributeName="r" values="24;34;24" dur="1.2s" repeatCount="indefinite" /></circle>}
            <text fontSize={40} textAnchor="middle" dominantBaseline="central" className={carpti ? 'ok-sallan' : ''} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>{sahne.kim}</text>
          </g>
        </svg>
        <Kutlama acik={kutla} onBitti={sonraki} sure={1300} />
        {bitti && <OyunSonu onTekrar={() => { carpma.current = 0; setTur(0); setOyun((x) => x + 1); setBitti(false); }} onBack={onBack} />}
      </div>
    </OyunCercevesi>
  );
};

export default SepetYakala;
