import React, { useEffect, useRef, useState } from 'react';
import { OyunCercevesi, Kutlama, OyunSonu } from '../oyunKiti/OyunKiti.tsx';
import { getMutedState, speak } from '../../services/speechService.ts';
import { etkinlikSay, basariSay } from '../../services/sayac.ts';
import { oturumYaz, duyguYaz, duygulariOku } from '../../utils/raporKayit.ts';
import { DUYGU_YUZLER } from '../../data/halKavramlar.ts';
import { RITIM, NEFES, NASILIM_SORU, NASILIM } from './ozelVeri.ts';
import { bekle, konus } from './ozelOrtak.tsx';

// Müzik ve Duygular ekleri (2026-11-29): Ritim Taklit, Nefes Al, Bugün Nasılım?

// --- Davul sesi (WebAudio; dosya gerekmez) ---
let ses: AudioContext | null = null;
const davul = () => {
  if (getMutedState()) return;
  try {
    ses ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ses.state === 'suspended') void ses.resume();
    const t = ses.currentTime, o = ses.createOscillator(), g = ses.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.25);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    o.connect(g).connect(ses.destination); o.start(t); o.stop(t + 0.4);
  } catch { /* ses yoksa sessiz devam */ }
};

// Ritimler: vuruşlar arası bekleme (ms). Önce düz 1-3 vuruş, sonra aralı (tam tam … tam) ve 4-5 vuruş.
const RITIMLER: number[][] = [[], [500], [500, 500], [500, 500], [350, 900], [500, 500, 500], [900, 350, 350], [450, 450, 450, 450]];

export const RitimTaklit: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [i, setI] = useState(0);
  const [durum, setDurum] = useState<'bekle' | 'dinle' | 'sen'>('bekle');
  const [vurus, setVurus] = useState(0); // çocuğun vuruş sayısı
  const [yanik, setYanik] = useState(-1); // dinlerken yanan nokta
  const [zipla, setZipla] = useState(0);
  const [kutla, setKutla] = useState(false);
  const [bitti, setBitti] = useState(false);
  const canli = useRef(true), zaman = useRef<ReturnType<typeof setTimeout>>(), ilk = useRef(true), dogru = useRef(0);
  const kayit = useRef({ bas: Date.now(), yanlis: 0, hatalar: [] as string[] });
  const ritim = RITIMLER[i], adet = ritim.length + 1;

  useEffect(() => { etkinlikSay('Ritim Taklit', 'acildi'); return () => { canli.current = false; clearTimeout(zaman.current); }; }, []);

  const cal = async () => {
    setDurum('dinle'); setVurus(0);
    await konus(RITIM.dinle); await bekle(300);
    for (let k = 0; k < adet && canli.current; k++) {
      davul(); setYanik(k); setZipla((z) => z + 1);
      await bekle(k < ritim.length ? ritim[k] : 400);
    }
    if (!canli.current) return;
    setYanik(-1); await konus(RITIM.senCal); setDurum('sen');
  };
  useEffect(() => { if (i > 0 || durum !== 'bekle') { ilk.current = true; void cal(); } }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  const degerlendir = async (n: number) => {
    setDurum('dinle');
    if (n === adet) {
      if (ilk.current) dogru.current++;
      setKutla(true); await bekle(700); await konus(RITIM.dogru); setKutla(false);
      if (i + 1 < RITIMLER.length) { setI(i + 1); return; }
      etkinlikSay('Ritim Taklit', 'bitti'); basariSay('Ritim Taklit', dogru.current, RITIMLER.length);
      oturumYaz({ ad: 'Ritim Taklit', id: 'ritim', sure: Math.round((Date.now() - kayit.current.bas) / 1000), dogru: dogru.current, toplam: RITIMLER.length, ipucu: 0, yanlis: kayit.current.yanlis, hatalar: kayit.current.hatalar });
      setBitti(true); return;
    }
    if (ilk.current) { kayit.current.yanlis++; kayit.current.hatalar.push(`${adet} vuruş (${n} çaldı)`); }
    ilk.current = false;
    await konus(RITIM.tekrar); void cal();
  };
  const dokun = () => {
    if (durum === 'bekle') { void cal(); return; } // ilk dokunuş sesi açar ve başlatır
    if (durum !== 'sen') return;
    davul(); setZipla((z) => z + 1);
    const n = vurus + 1; setVurus(n);
    clearTimeout(zaman.current);
    zaman.current = setTimeout(() => void degerlendir(n), 1500); // son vuruştan 1,5 sn sonra bakılır
  };
  const tekrar = () => { kayit.current = { bas: Date.now(), yanlis: 0, hatalar: [] }; dogru.current = 0; setBitti(false); setDurum('bekle'); setI(0); };

  return (
    <OyunCercevesi baslik="Ritim Taklit" emoji="🥁" onBack={onBack} adim={i} toplamAdim={RITIMLER.length}
      yonerge={durum === 'bekle' ? RITIM.giris : durum === 'sen' ? RITIM.senCal : RITIM.dinle}>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-3 pb-3">
        <div className="flex gap-3">
          {Array.from({ length: adet }, (_, k) => (
            <span key={k} className={`h-7 w-7 rounded-full border-4 transition-colors ${durum === 'sen' ? (k < vurus ? 'bg-emerald-400 border-emerald-500' : 'border-slate-300') : k === yanik ? 'bg-amber-400 border-amber-500' : 'border-slate-300'}`} />
          ))}
        </div>
        <button onClick={dokun} aria-label="Davul"
          className={`relative flex h-[min(46vh,70vw)] w-[min(46vh,70vw)] items-center justify-center rounded-full shadow-2xl transition-transform active:scale-95 ${durum === 'sen' ? 'bg-gradient-to-b from-rose-300 to-rose-500 ring-8 ring-emerald-300' : 'bg-gradient-to-b from-rose-200 to-rose-400'}`}>
          <span key={zipla} className="text-[min(26vh,40vw)] leading-none ok-zipla">🥁</span>
        </button>
        <span className="text-xl font-black text-slate-600">
          {durum === 'bekle' ? 'Başlamak için davula dokun' : durum === 'sen' ? 'Sıra sende! Davula vur.' : 'Dinle…'}
        </span>
      </div>
      <Kutlama acik={kutla} />
      {bitti && <OyunSonu onTekrar={tekrar} onBack={onBack} />}
    </OyunCercevesi>
  );
};

// --- Nefes Al: balon 4 sn şişer (nefes al), 5 sn söner (yavaşça ver); 5 kez ---
const NEFES_TUR = 5;
export const NefesAl: React.FC<{ onBack: () => void; gomulu?: boolean; onBitti?: () => void }> = ({ onBack, gomulu, onBitti }) => {
  const [evre, setEvre] = useState<'bekle' | 'al' | 'ver' | 'bitti'>('bekle');
  const [tur, setTur] = useState(0);
  const canli = useRef(true);
  useEffect(() => { etkinlikSay('Nefes Al', 'acildi'); return () => { canli.current = false; }; }, []);
  const basla = async () => {
    setTur(0); setEvre('ver');
    await konus(NEFES.giris);
    for (let k = 0; k < NEFES_TUR && canli.current; k++) {
      setTur(k + 1); setEvre('al'); void speak(NEFES.al); await bekle(4000);
      if (!canli.current) return;
      setEvre('ver'); void speak(NEFES.ver); await bekle(5000);
    }
    if (!canli.current) return;
    setEvre('bitti'); etkinlikSay('Nefes Al', 'bitti'); await konus(NEFES.son);
    onBitti?.();
  };
  const icerik = (
    <div className="flex h-full w-full flex-col items-center justify-center gap-5">
      <div className="flex h-[min(52vh,80vw)] w-[min(52vh,80vw)] items-center justify-center">
        <div className="rounded-full bg-gradient-to-br from-sky-300 to-indigo-400 shadow-2xl"
          style={{ width: '100%', height: '100%', transform: `scale(${evre === 'al' ? 1 : 0.4})`, transition: `transform ${evre === 'al' ? 4 : 5}s ease-in-out` }} />
      </div>
      <span className="text-3xl font-black text-slate-700 h-10">{evre === 'al' ? 'Nefes al…' : evre === 'ver' && tur > 0 ? 'Yavaşça ver…' : evre === 'bitti' ? 'Aferin! 🌟' : ''}</span>
      <div className="flex gap-2">{Array.from({ length: NEFES_TUR }, (_, k) => <span key={k} className={`h-4 w-4 rounded-full ${k < tur ? 'bg-indigo-400' : 'bg-slate-200'}`} />)}</div>
      {(evre === 'bekle' || evre === 'bitti') && (
        <button onClick={() => void basla()} className="rounded-full bg-indigo-500 px-8 py-3 text-2xl font-black text-white shadow-lg active:scale-95">
          {evre === 'bekle' ? '🎈 Başla' : '🔁 Bir daha'}
        </button>
      )}
    </div>
  );
  if (gomulu) return icerik;
  return (
    <OyunCercevesi baslik="Nefes Al" emoji="🎈" onBack={onBack} yonerge={NEFES.giris}>
      <div className="absolute inset-0 px-3 pb-3">{icerik}</div>
    </OyunCercevesi>
  );
};

// --- Bugün Nasılım?: çocuk kendi duygusunu seçer, cümleyi duyar; zor duyguda nefes önerilir. Seçimler cihazda kalır. ---
const yuz = (d: string) => DUYGU_YUZLER.find((y) => y.duygu === d)?.url;
const YUZ: Record<string, string | undefined> = { mutlu: yuz('mutlu'), uzgun: yuz('üzgün'), kizgin: yuz('kızgın'), korkmus: yuz('korkmuş') };

export const BugunNasilim: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [secili, setSecili] = useState<(typeof NASILIM)[number] | null>(null);
  const [nefes, setNefes] = useState(false);
  const [gecmis, setGecmis] = useState(() => duygulariOku());
  useEffect(() => { etkinlikSay('Bugün Nasılım', 'acildi'); }, []);
  const sec = async (d: (typeof NASILIM)[number]) => {
    setSecili(d); setNefes(false); duyguYaz(d.id); setGecmis(duygulariOku());
    etkinlikSay(`Bugün Nasılım: ${d.ad}`, 'bitti');
    await konus(d.soz); await konus(d.cevap);
  };
  return (
    <OyunCercevesi baslik="Bugün Nasılım?" emoji="🙂" onBack={secili ? () => { setSecili(null); setNefes(false); } : onBack} yonerge={NASILIM_SORU}>
      <div className="absolute inset-0 flex flex-col items-center gap-3 overflow-y-auto px-3 pb-3">
        {!secili && <>
          <div className="grid w-full max-w-4xl grid-cols-2 gap-3 landscape:grid-cols-4">
            {NASILIM.map((d) => (
              <button key={d.id} onClick={() => void sec(d)} className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg active:scale-95">
                {YUZ[d.id] ? <img src={YUZ[d.id]} alt="" draggable={false} className="aspect-square w-full object-cover" /> : <span className="py-6 text-8xl">{d.emoji}</span>}
                <span className="py-2 text-center text-2xl font-black text-slate-800">{d.emoji} {d.ad}</span>
              </button>
            ))}
          </div>
          {gecmis.length > 0 && (
            <div className="rounded-2xl bg-white/80 px-4 py-2 text-center shadow-sm">
              <span className="block text-xs font-bold text-slate-500">Son seçimler (ebeveyn için)</span>
              <span className="text-2xl tracking-wider">{gecmis.slice(-10).map((g) => NASILIM.find((d) => d.id === g.d)?.emoji ?? '').join(' ')}</span>
            </div>
          )}
        </>}
        {secili && !nefes && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            {YUZ[secili.id] ? <img src={YUZ[secili.id]} alt="" className="w-[min(40vh,70vw)] aspect-square rounded-3xl object-cover shadow-xl" /> : <span className="text-9xl">{secili.emoji}</span>}
            <span className="text-4xl font-black text-slate-800">{secili.soz}</span>
            {secili.id !== 'mutlu' && (
              <button onClick={() => setNefes(true)} className="rounded-full bg-indigo-500 px-8 py-3 text-2xl font-black text-white shadow-lg active:scale-95">🎈 Nefes alalım</button>
            )}
          </div>
        )}
        {secili && nefes && <div className="w-full flex-1"><NefesAl onBack={() => setNefes(false)} gomulu /></div>}
      </div>
    </OyunCercevesi>
  );
};
