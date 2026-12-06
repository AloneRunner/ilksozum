// Çalgı sesleri: tamamı WebAudio sentezi (Gökhan Hoca D6). İndirilen örnek yok, lisans/boyut derdi yok.
// Kısa (vurmalı/telli) sesler `cal*`, basılı tutuldukça süren sesler (keman, flüt, mızıka) `surekli*` + dur().
type Ctx = AudioContext;
let ctx: Ctx | null = null;
let cikis: AudioNode | null = null;

const al = (): Ctx => {
  if (!ctx) {
    ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    // Ortak çıkış: sıkıştırıcı aynı anda çok dokunuşta cızırtıyı (clipping) önler
    const k = ctx.createDynamicsCompressor();
    k.threshold.value = -14; k.ratio.value = 6;
    const g = ctx.createGain(); g.gain.value = 0.9;
    k.connect(g); g.connect(ctx.destination);
    cikis = k;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

let gurultu: AudioBuffer | null = null;
const gurultuAl = (c: Ctx) => {
  if (!gurultu) {
    gurultu = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = gurultu.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return gurultu;
};

/** Zarflı tek ton: sinüs/üçgen; hızlı çıkış, üstel sönüm */
const ton = (c: Ctx, f: number, t: number, sure: number, ses: number, tip: OscillatorType = 'sine', hedef: AudioNode = cikis!) => {
  const o = c.createOscillator(), g = c.createGain();
  o.type = tip; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(ses, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  o.connect(g); g.connect(hedef); o.start(t); o.stop(t + sure + 0.05);
  return o;
};

/** Süzülmüş gürültü patlaması */
const patlama = (c: Ctx, t: number, sure: number, ses: number, filtre: BiquadFilterType, f: number, q = 1) => {
  const s = c.createBufferSource(); s.buffer = gurultuAl(c);
  const b = c.createBiquadFilter(); b.type = filtre; b.frequency.value = f; b.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(ses, t); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  s.connect(b); b.connect(g); g.connect(cikis!);
  s.start(t, Math.random() * 0.5); s.stop(t + sure + 0.05);
};

// --- Davul seti ---
export type DavulYuzey = 'bas' | 'trampet' | 'tom' | 'zil';
export const calDavul = (y: DavulYuzey, guc = 1) => {
  const c = al(), t = c.currentTime;
  if (y === 'bas') {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.35);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1.0 * guc, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    o.connect(g); g.connect(cikis!); o.start(t); o.stop(t + 0.6);
    patlama(c, t, 0.03, 0.3 * guc, 'lowpass', 1500);
  } else if (y === 'trampet') {
    ton(c, 190, t, 0.15, 0.5 * guc, 'triangle');
    patlama(c, t, 0.22, 0.6 * guc, 'bandpass', 2200, 0.7);
  } else if (y === 'tom') {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(120, t + 0.3);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.8 * guc, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(g); g.connect(cikis!); o.start(t); o.stop(t + 0.5);
    patlama(c, t, 0.05, 0.2 * guc, 'bandpass', 900);
  } else {
    patlama(c, t, 1.4, 0.35 * guc, 'highpass', 5000);
    patlama(c, t, 0.6, 0.25 * guc, 'bandpass', 3500, 2);
  }
};

// --- Ksilofon: tahta tokmak + iki kısmi (1 ve ~3,9 kat), kısa sönüm ---
export const calKsilofon = (f: number) => {
  const c = al(), t = c.currentTime;
  ton(c, f, t, 0.9, 0.55);
  ton(c, f * 3.93, t, 0.25, 0.18);
  patlama(c, t, 0.02, 0.15, 'bandpass', 3000);
};

// --- Piyano: zengin harmonikli dalga, süzgeç kapanır (parlak vuruş → yumuşak sönüm) ---
let piyanoDalga: PeriodicWave | null = null;
export const calPiyano = (f: number) => {
  const c = al(), t = c.currentTime;
  piyanoDalga ??= c.createPeriodicWave(new Float32Array([0, 1, 0.55, 0.35, 0.22, 0.12, 0.08, 0.05, 0.03]), new Float32Array(9));
  const sure = 2.2 - Math.min(1.2, f / 800);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(9000, f * 10), t); lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2), t + sure);
  lp.connect(cikis!);
  for (const sap of [-2, 2]) { // iki tel, hafif akortsuz: piyano parlaklığı
    const o = c.createOscillator(), g = c.createGain();
    o.setPeriodicWave(piyanoDalga); o.frequency.value = f; o.detune.value = sap;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.28, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g); g.connect(lp); o.start(t); o.stop(t + sure + 0.05);
  }
};

// --- Gitar: Karplus-Strong (tel), frekans başına önbellek ---
const gitarOnbellek = new Map<number, AudioBuffer>();
export const calGitar = (f: number, guc = 1) => {
  const c = al(), t = c.currentTime;
  let b = gitarOnbellek.get(f);
  if (!b) {
    const sr = c.sampleRate, n = Math.round(sr / f), uz = Math.round(sr * 2.6);
    b = c.createBuffer(1, uz, sr);
    const d = b.getChannelData(0), hat = new Float32Array(n);
    for (let i = 0; i < n; i++) hat[i] = (Math.random() * 2 - 1) * 0.8;
    let p = 0;
    for (let i = 0; i < uz; i++) {
      const s = hat[p], s2 = hat[(p + 1) % n];
      d[i] = s; hat[p] = 0.996 * 0.5 * (s + s2); p = (p + 1) % n;
    }
    gitarOnbellek.set(f, b);
  }
  const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 3200;
  s.buffer = b; g.gain.value = 0.7 * guc;
  s.connect(lp); lp.connect(g); g.connect(cikis!); s.start(t);
};

// --- Marakas: kum tanesi hışırtısı (yüksek geçiren gürültü, kısa), iki vuruş ---
export const calMarakas = () => {
  const c = al(), t = c.currentTime;
  patlama(c, t, 0.09, 0.5, 'bandpass', 5500, 1.2);
  patlama(c, t + 0.05, 0.12, 0.35, 'highpass', 4000);
};

// --- Alkış (Ritim Taklit "ellerimle"): üç-dört çok kısa gürültü vuruşu üst üste + kısa oda yankısı ---
export const calAlkis = () => {
  const c = al(), t = c.currentTime;
  for (let k = 0; k < 4; k++) patlama(c, t + k * 0.009, 0.02, 0.7, 'bandpass', 1100 + Math.random() * 500, 0.9);
  patlama(c, t + 0.03, 0.14, 0.25, 'bandpass', 1400, 0.7);
};

// --- Tef: deri (alçak ton) + zilcikler (birkaç kısa yüksek patlama) ---
export const calTef = (deri = true) => {
  const c = al(), t = c.currentTime;
  if (deri) { ton(c, 210, t, 0.18, 0.45, 'triangle'); patlama(c, t, 0.06, 0.25, 'lowpass', 900); }
  for (let k = 0; k < 4; k++) patlama(c, t + k * 0.018 + Math.random() * 0.01, 0.25, 0.22, 'bandpass', 6000 + k * 700, 3);
};

// --- El zili (çarpara): uyumsuz kısmiler, uzun çınlama ---
export const calZil = () => {
  const c = al(), t = c.currentTime;
  const f = 1250;
  [[1, 0.35, 3.2], [2.76, 0.18, 2.2], [5.4, 0.1, 1.4], [8.93, 0.05, 0.9]].forEach(([k, s, sure]) => ton(c, f * k, t, sure, s));
  patlama(c, t, 0.03, 0.2, 'highpass', 4000);
};

// --- Süren sesler: keman (yay), flüt, mızıka ---
export interface SurenSes { ayarla: (f: number, ses?: number) => void; dur: () => void }
const surekli = (kur: (c: Ctx, cikisG: GainNode) => { oscs: OscillatorNode[]; ayarlaF: (f: number) => void; ekDur?: () => void }, acilis = 0.08, kapanis = 0.15): ((f: number) => SurenSes) => (f) => {
  const c = al(), t = c.currentTime;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + acilis); g.connect(cikis!);
  const { oscs, ayarlaF, ekDur } = kur(c, g);
  ayarlaF(f);
  let bitti = false;
  return {
    ayarla: (yf, ses) => { if (bitti) return; ayarlaF(yf); if (ses !== undefined) g.gain.setTargetAtTime(Math.max(0.0001, ses), c.currentTime, 0.05); },
    dur: () => {
      if (bitti) return; bitti = true;
      const s = c.currentTime;
      g.gain.cancelScheduledValues(s); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), s); g.gain.exponentialRampToValueAtTime(0.0001, s + kapanis);
      oscs.forEach((o) => o.stop(s + kapanis + 0.05)); ekDur?.();
    },
  };
};

// Keman: testere dişi + gövde süzgeci + gecikmeli vibrato
export const kemanBasla = surekli((c, g) => {
  const o = c.createOscillator(); o.type = 'sawtooth';
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 1.5;
  const govde = c.createBiquadFilter(); govde.type = 'peaking'; govde.frequency.value = 480; govde.gain.value = 6;
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.6;
  lg.gain.setValueAtTime(0, c.currentTime); lg.gain.linearRampToValueAtTime(6, c.currentTime + 0.4);
  lfo.connect(lg); lg.connect(o.frequency);
  o.connect(govde); govde.connect(lp); lp.connect(g);
  o.start(); lfo.start();
  return { oscs: [o, lfo], ayarlaF: (f) => o.frequency.setTargetAtTime(f, c.currentTime, 0.02) };
}, 0.12, 0.2);

// Flüt: sinüs + biraz üçgen + nefes gürültüsü, hafif vibrato
export const flutBasla = surekli((c, g) => {
  const o = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain();
  o2.type = 'triangle'; g2.gain.value = 0.18;
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5; lg.gain.value = 3;
  lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
  const n = c.createBufferSource(); n.buffer = gurultuAl(c); n.loop = true;
  const nb = c.createBiquadFilter(); nb.type = 'bandpass'; nb.Q.value = 2;
  const ng = c.createGain(); ng.gain.value = 0.07;
  n.connect(nb); nb.connect(ng); ng.connect(g);
  o.connect(g); o2.connect(g2); g2.connect(g);
  o.start(); o2.start(); lfo.start(); n.start();
  return {
    oscs: [o, o2, lfo],
    ayarlaF: (f) => { o.frequency.setTargetAtTime(f, c.currentTime, 0.015); o2.frequency.setTargetAtTime(f, c.currentTime, 0.015); nb.frequency.value = f * 2; },
    ekDur: () => n.stop(c.currentTime + 0.2),
  };
}, 0.06, 0.12);

// Mızıka: iki kamış (oktav değil, üçlü aralık) kare+testere karışımı, titreşimli
export const mizikaBasla = surekli((c, g) => {
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.connect(g);
  const o = c.createOscillator(), o2 = c.createOscillator(), a = c.createGain(), b = c.createGain();
  o.type = 'square'; o2.type = 'sawtooth'; a.gain.value = 0.22; b.gain.value = 0.16;
  const trem = c.createOscillator(), tg = c.createGain(); trem.frequency.value = 6; tg.gain.value = 0.05;
  trem.connect(tg); tg.connect(a.gain);
  o.connect(a); o2.connect(b); a.connect(lp); b.connect(lp);
  o.start(); o2.start(); trem.start();
  return { oscs: [o, o2, trem], ayarlaF: (f) => { o.frequency.setTargetAtTime(f, c.currentTime, 0.01); o2.frequency.setTargetAtTime(f * 1.26, c.currentTime, 0.01); } };
}, 0.05, 0.1);

// --- Notalar ---
export const DO_MAJOR = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25]; // Do4 … Do5
export const NOTA_ADI = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'];

// --- Tanıtım ezgisi: "Bu ... sesi." kartında ve "Bu ses hangi çalgının?" sorusunda çalınır. Söz bitince çağrılır; ~1,5 sn sürer ---
export type CalgiId = 'davul' | 'gitar' | 'keman' | 'flut' | 'marakas' | 'zil' | 'tef' | 'piyano' | 'ksilofon' | 'mizika';
const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
// Yeni tanıtım ya da tanitimDur() eskisini keser (söz ile çalgı sesi üst üste binmesin)
let tanitimNo = 0;
export const tanitimDur = () => { tanitimNo++; };
export const tanitimCal = async (id: CalgiId) => {
  const no = ++tanitimNo, surer = () => no === tanitimNo;
  const n = DO_MAJOR;
  const dizi = async (cal: (f: number) => void, sira: number[], ara = 220) => { for (const k of sira) { if (!surer()) return; cal(n[k]); await bekle(ara); } };
  const suren = async (bas: (f: number) => SurenSes, sira: number[], ara = 330, kat = 1) => {
    const s = bas(n[sira[0]] * kat);
    for (const k of sira) { if (!surer()) break; s.ayarla(n[k] * kat); await bekle(ara); }
    s.dur();
  };
  switch (id) {
    case 'davul': for (const y of ['bas', 'trampet', 'bas', 'trampet', 'tom', 'zil'] as DavulYuzey[]) { if (!surer()) return; calDavul(y); await bekle(230); } break;
    case 'ksilofon': await dizi(calKsilofon, [0, 2, 4, 7]); break;
    case 'piyano': await dizi(calPiyano, [0, 2, 4, 7], 260); break;
    case 'gitar': for (const f of [82.41, 110, 146.83, 196, 246.94, 329.63]) { if (!surer()) return; calGitar(f); await bekle(110); } await bekle(500); break;
    case 'keman': await suren(kemanBasla, [4, 5, 4, 2], 380); break;
    case 'flut': await suren(flutBasla, [0, 1, 2, 4], 330, 2); break;
    case 'mizika': await suren(mizikaBasla, [0, 2, 0, 4], 300); break;
    case 'marakas': for (let k = 0; k < 6; k++) { if (!surer()) return; calMarakas(); await bekle(k % 2 ? 260 : 140); } break;
    case 'tef': for (let k = 0; k < 4; k++) { if (!surer()) return; calTef(k % 2 === 0); await bekle(280); } break;
    case 'zil': calZil(); await bekle(700); if (surer()) { calZil(); await bekle(900); } break;
  }
};
