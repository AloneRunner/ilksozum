// Mola Köşesi › Sakin Sesler (Gökhan Hoca 2026-12-05: "dinlendirici sesler, yağmur sesi gibi").
// Hepsi WebAudio ile cihazda üretilir: dosya yok, uygulama boyutu artmaz, sonsuz döngü (dikiş sesi yok).
import { getMutedState } from './speechService.ts';
import type { SakinSesId } from '../data/hocaIcerik2.ts';

let ctx: AudioContext | null = null;
const baglam = () => {
  ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

// 8 sn'lik gürültü tamponları (beyaz / pembe / kahverengi), bir kez üretilir
const tampon: Partial<Record<'beyaz' | 'pembe' | 'kahve', AudioBuffer>> = {};
const gurultu = (c: AudioContext, tur: 'beyaz' | 'pembe' | 'kahve') => {
  if (tampon[tur]) return tampon[tur]!;
  const n = c.sampleRate * 8, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, son = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (tur === 'beyaz') d[i] = w * 0.5;
    else if (tur === 'pembe') { b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2 + w * 0.02) * 1.6; }
    else { son = (son + 0.02 * w) / 1.02; d[i] = son * 3.2; }
  }
  // uçları yumuşat (döngü birleşiminde tık olmasın)
  const k = 2000; for (let i = 0; i < k; i++) { const a = i / k; d[i] *= a; d[n - 1 - i] *= a; }
  return (tampon[tur] = b);
};
const kaynak = (c: AudioContext, tur: 'beyaz' | 'pembe' | 'kahve') => {
  const s = c.createBufferSource(); s.buffer = gurultu(c, tur); s.loop = true; s.start(); return s;
};
const suzgec = (c: AudioContext, type: BiquadFilterType, f: number, q = 0.7) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };

export interface SakinCalan { ses: (v: number) => void; dur: () => void }

/** Sesi başlatır; ses(v) 0–1 arası, dur() yavaşça kısarak kapatır. Uygulama sessizdeyse hiçbir şey çalmaz. */
export const sakinCal = (id: SakinSesId, seviye = 0.7): SakinCalan => {
  if (getMutedState()) return { ses: () => {}, dur: () => {} };
  const c = baglam();
  const ana = c.createGain(); ana.gain.value = 0; ana.connect(c.destination);
  ana.gain.linearRampToValueAtTime(seviye, c.currentTime + 1.5); // yumuşak giriş
  const durdurulacak: AudioScheduledSourceNode[] = [];
  const zamanlayicilar: ReturnType<typeof setTimeout>[] = [];
  let canli = true;
  const tekrarla = (f: () => number) => { const dongu = () => { if (!canli) return; const ms = f(); zamanlayicilar.push(setTimeout(dongu, ms)); }; dongu(); };

  if (id === 'yagmur') {
    const s = kaynak(c, 'pembe'); durdurulacak.push(s);
    const g = c.createGain(); g.gain.value = 0.55;
    s.connect(suzgec(c, 'highpass', 500)).connect(suzgec(c, 'lowpass', 6500)).connect(g).connect(ana);
    // tek tük damlalar
    tekrarla(() => {
      const t = c.currentTime, o = c.createOscillator(), dg = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(1800 + Math.random() * 2600, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.05);
      dg.gain.setValueAtTime(0.04 + Math.random() * 0.05, t); dg.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      o.connect(dg).connect(ana); o.start(t); o.stop(t + 0.08);
      return 40 + Math.random() * 220;
    });
  } else if (id === 'deniz') {
    const s = kaynak(c, 'kahve'); durdurulacak.push(s);
    const lp = suzgec(c, 'lowpass', 700), g = c.createGain(); g.gain.value = 0.2;
    s.connect(lp).connect(g).connect(ana);
    // dalga: 3–4 sn yükselir, 4–6 sn çekilir; yükselirken süzgeç açılır (köpük)
    tekrarla(() => {
      const t = c.currentTime, cik = 3 + Math.random(), in_ = 4 + Math.random() * 2;
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0.9, t + cik); g.gain.linearRampToValueAtTime(0.18, t + cik + in_);
      lp.frequency.cancelScheduledValues(t); lp.frequency.setValueAtTime(lp.frequency.value, t);
      lp.frequency.linearRampToValueAtTime(1600, t + cik); lp.frequency.linearRampToValueAtTime(500, t + cik + in_);
      return (cik + in_) * 1000;
    });
  } else if (id === 'ruzgar') {
    const s = kaynak(c, 'beyaz'); durdurulacak.push(s);
    const bp = suzgec(c, 'bandpass', 600, 1.8), g = c.createGain(); g.gain.value = 0.5;
    s.connect(bp).connect(g).connect(ana);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 350;
    lfo.connect(lg).connect(bp.frequency); lfo.start(); durdurulacak.push(lfo);
    const lfo2 = c.createOscillator(), lg2 = c.createGain(); lfo2.frequency.value = 0.11; lg2.gain.value = 0.25;
    lfo2.connect(lg2).connect(g.gain); lfo2.start(); durdurulacak.push(lfo2);
  } else if (id === 'ates') {
    const s = kaynak(c, 'kahve'); durdurulacak.push(s);
    const g = c.createGain(); g.gain.value = 0.35;
    s.connect(suzgec(c, 'lowpass', 450)).connect(g).connect(ana);
    // çıtırtılar: çok kısa yüksek gürültü patlamaları
    const hp = suzgec(c, 'highpass', 1800); const cg = c.createGain(); cg.gain.value = 1; hp.connect(cg).connect(ana);
    tekrarla(() => {
      const t = c.currentTime, b = c.createBufferSource(), pg = c.createGain();
      b.buffer = gurultu(c, 'beyaz'); pg.gain.setValueAtTime(0.25 + Math.random() * 0.5, t); pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.02 + Math.random() * 0.03);
      b.connect(pg).connect(hp); b.start(t, Math.random() * 7, 0.06);
      return Math.random() < 0.25 ? 30 + Math.random() * 60 : 120 + Math.random() * 600;
    });
  } else if (id === 'kutu') {
    // müzik kutusu: pentatonik, yavaş, rastgele ama yumuşak (art arda büyük sıçrama yok)
    const NOTALAR = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    let i = 3;
    tekrarla(() => {
      i = Math.max(0, Math.min(NOTALAR.length - 1, i + Math.floor(Math.random() * 5) - 2));
      const t = c.currentTime, f = NOTALAR[i];
      for (const [kat, hacim] of [[1, 0.22], [2.01, 0.06], [3.98, 0.025]] as const) {
        const o = c.createOscillator(), dg = c.createGain();
        o.type = 'sine'; o.frequency.value = f * kat;
        dg.gain.setValueAtTime(0.0001, t); dg.gain.exponentialRampToValueAtTime(hacim, t + 0.01); dg.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
        o.connect(dg).connect(ana); o.start(t); o.stop(t + 2.3);
      }
      return Math.random() < 0.2 ? 1400 : 650 + Math.random() * 300;
    });
  } else {
    const s = kaynak(c, 'kahve'); durdurulacak.push(s);
    const g = c.createGain(); g.gain.value = 0.6;
    s.connect(suzgec(c, 'lowpass', 350)).connect(g).connect(ana);
  }

  return {
    ses: (v) => { ana.gain.cancelScheduledValues(c.currentTime); ana.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, v)), c.currentTime + 0.2); },
    dur: () => {
      if (!canli) return; canli = false;
      zamanlayicilar.forEach(clearTimeout);
      const t = c.currentTime; ana.gain.cancelScheduledValues(t); ana.gain.setValueAtTime(ana.gain.value, t); ana.gain.linearRampToValueAtTime(0, t + 0.8);
      setTimeout(() => { durdurulacak.forEach((s) => { try { s.stop(); } catch { /* zaten durdu */ } }); ana.disconnect(); }, 900);
    },
  };
};

/** Mola bitti çanı: üç yumuşak zil */
export const molaCani = () => {
  if (getMutedState()) return;
  const c = baglam();
  [0, 0.45, 0.9].forEach((gec, k) => {
    const t = c.currentTime + gec, f = [880, 1108.73, 1318.51][k];
    for (const [kat, hacim] of [[1, 0.3], [2.76, 0.08]] as const) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f * kat;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(hacim, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 1.9);
    }
  });
};
