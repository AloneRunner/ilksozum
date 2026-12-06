import React, { useEffect, useRef, useState } from 'react';
import { OyunCercevesi } from '../oyunKiti/OyunKiti.tsx';
import { getMutedState, speak } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { sakinCal, type SakinCalan } from '../../services/sakinSes.ts';
import { DUYGU_YUZLER } from '../../data/halKavramlar.ts';
import {
  NEFES_TURLERI, SAKIN_SESLER, SAKIN_SES_GIRIS, MOLA_DUYGULAR, MOLA_SECIMLER, MOLA_DUYGU_SORU, MOLA_SECIM_SORU,
  type NefesTuru, type SakinSesId, type MolaDuyguId, type MolaSecimId,
} from '../../data/hocaIcerik2.ts';
import { NEFES } from './ozelVeri.ts';
import { bekle, konus } from './ozelOrtak.tsx';

// Mola Köşesi (Gökhan Hoca 2026-12-05): birkaç nefes egzersizi, dinlendirici sesler, duyguya göre mola.

const profilAnahtar = (ad: string) => {
  let p = 'misafir';
  try { p = JSON.parse(localStorage.getItem('activeProfileId_v1') || 'null') || 'misafir'; } catch { /* yok say */ }
  return `${ad}_${p}`;
};
const okuJson = <T,>(k: string, v: T): T => { try { return (JSON.parse(localStorage.getItem(k) || 'null') as T) ?? v; } catch { return v; } };
const yazJson = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok say */ } };

// ---------------------------------------------------------------- Nefes Al (4 çeşit)
type Evre = 'bekle' | 'al' | 'tut' | 'ver' | 'dur' | 'bitti';
const SURE: Record<NefesTuru, Partial<Record<Evre, number>>> = {
  balon: { al: 4000, ver: 5000 }, mum: { al: 3000, ver: 4000 }, cicek: { al: 4000, ver: 5000 }, kare: { al: 4000, tut: 4000, ver: 4000, dur: 4000 },
};
const TUR_SAYISI = (t: NefesTuru) => (t === 'kare' ? 4 : 5);
const MUM = 5;

// Kare nefes: nokta karenin kenarında ilerler (al: üst, tut: sağ, ver: alt, bekle: sol), içinde 1-2-3-4 sayılır
const KareYol: React.FC<{ evre: Evre; bas: number }> = ({ evre, bas }) => {
  const [t, setT] = useState(0);
  useEffect(() => {
    let id = 0;
    const adim = () => { setT(Math.min(1, (Date.now() - bas) / 4000)); id = requestAnimationFrame(adim); };
    id = requestAnimationFrame(adim);
    return () => cancelAnimationFrame(id);
  }, [bas, evre]);
  const kenar = ({ al: 0, tut: 1, ver: 2, dur: 3 } as Record<string, number>)[evre] ?? -1;
  const [x, y] = kenar === 0 ? [10 + 80 * t, 10] : kenar === 1 ? [90, 10 + 80 * t] : kenar === 2 ? [90 - 80 * t, 90] : kenar === 3 ? [10, 90 - 80 * t] : [10, 10];
  const sayi = kenar >= 0 ? Math.min(4, Math.floor(t * 4) + 1) : 0;
  const KENARLAR = ['M10 10 H90', 'M90 10 V90', 'M90 90 H10', 'M10 90 V10'];
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <rect x="10" y="10" width="80" height="80" rx="4" fill="#eef2ff" stroke="#c7d2fe" strokeWidth="3" />
      {kenar >= 0 && <path d={KENARLAR[kenar]} stroke="#6366f1" strokeWidth="4" strokeLinecap="round" />}
      {sayi > 0 && <text x="50" y="62" textAnchor="middle" fontSize="34" fontWeight="900" fill="#4338ca">{sayi}</text>}
      <circle cx={x} cy={y} r="6" fill="#f59e0b" stroke="#fff" strokeWidth="2" />
    </svg>
  );
};

// Pasta: her "Mumu üfle"de bir mum söner
const Pasta: React.FC<{ sonen: number; evre: Evre }> = ({ sonen, evre }) => (
  <div className="relative flex h-full w-full flex-col items-center justify-end pb-[8%]">
    <div className="flex w-[70%] justify-around">
      {Array.from({ length: MUM }, (_, k) => {
        const yaniyor = k >= sonen, sonuyor = k === sonen && evre === 'ver';
        return (
          <div key={k} className="flex flex-col items-center">
            <span className="block h-[2.6rem] w-[1.4rem] origin-bottom rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-gradient-to-t from-orange-500 via-amber-400 to-yellow-200 shadow-[0_0_18px_6px_rgba(251,191,36,.55)]"
              style={{ opacity: yaniyor ? 1 : 0, transform: sonuyor ? 'scale(0.25) rotate(-35deg)' : 'scale(1)', transition: `transform ${sonuyor ? 4 : 0.3}s ease-in, opacity .4s` }} />
            <span className="mt-1 block h-16 w-3 rounded-sm bg-gradient-to-b from-sky-300 to-sky-500" style={{ backgroundImage: 'repeating-linear-gradient(-35deg,#7dd3fc 0 6px,#f0f9ff 6px 10px)' }} />
          </div>
        );
      })}
    </div>
    <div className="h-[22%] w-[86%] rounded-t-3xl bg-pink-300 shadow-inner" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%,#fff 0 4px,transparent 5px),radial-gradient(circle at 70% 50%,#fff 0 4px,transparent 5px)' }} />
    <div className="h-[24%] w-[94%] rounded-b-2xl bg-gradient-to-b from-amber-200 to-amber-400 shadow-xl" />
  </div>
);

export const NefesAl: React.FC<{ onBack: () => void; gomulu?: boolean; onBitti?: () => void; tur?: NefesTuru }> = ({ onBack, gomulu, onBitti, tur: sabit }) => {
  const [tur, setTurSec] = useState<NefesTuru>(() => sabit ?? okuJson<NefesTuru>(profilAnahtar('nefesTuru'), 'balon'));
  const [evre, setEvre] = useState<Evre>('bekle');
  const [sayac, setSayac] = useState(0);
  const [sonen, setSonen] = useState(0);
  const [evreBas, setEvreBas] = useState(0);
  const canli = useRef(true);
  const bilgi = NEFES_TURLERI.find((n) => n.id === tur)!;
  useEffect(() => { etkinlikSay('Nefes Al', 'acildi'); return () => { canli.current = false; }; }, []);
  const turSec = (t: NefesTuru) => { setTurSec(t); setSonen(0); setEvre('bekle'); yazJson(profilAnahtar('nefesTuru'), t); };

  const evreGec = async (e: Evre, soz?: string) => {
    if (!canli.current) return false;
    setEvre(e); setEvreBas(Date.now()); if (soz) void speak(soz);
    await bekle(SURE[tur][e] ?? 0);
    return canli.current;
  };
  const basla = async () => {
    setSayac(0); setSonen(0); setEvre('dur');
    await konus(bilgi.giris);
    const n = TUR_SAYISI(tur);
    for (let k = 0; k < n; k++) {
      setSayac(k + 1);
      if (!(await evreGec('al', bilgi.al))) return;
      if (tur === 'kare' && !(await evreGec('tut', bilgi.tut))) return;
      if (!(await evreGec('ver', bilgi.ver))) return;
      if (tur === 'mum') setSonen(k + 1);
      if (tur === 'kare' && !(await evreGec('dur', bilgi.bekle))) return;
    }
    if (!canli.current) return;
    setEvre('bitti'); etkinlikSay(`Nefes Al: ${bilgi.ad}`, 'bitti'); await konus(NEFES.son);
    onBitti?.();
  };
  const calisiyor = evre !== 'bekle' && evre !== 'bitti';
  const yazi = evre === 'al' ? (tur === 'cicek' ? 'Kokla…' : 'Nefes al…') : evre === 'tut' ? 'Tut…' : evre === 'ver' ? (tur === 'mum' ? 'Üfle…' : 'Yavaşça ver…') : evre === 'dur' && sayac > 0 ? 'Bekle…' : evre === 'bitti' ? 'Aferin! 🌟' : '';

  const resim = tur === 'balon' ? (
    <div className="h-full w-full rounded-full bg-gradient-to-br from-sky-300 to-indigo-400 shadow-2xl"
      style={{ transform: `scale(${evre === 'al' ? 1 : 0.4})`, transition: `transform ${evre === 'al' ? 4 : 5}s ease-in-out` }} />
  ) : tur === 'cicek' ? (
    <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-b from-emerald-50 to-pink-50">
      <span className="leading-none" style={{ fontSize: 'min(30vh,48vw)', transform: `scale(${evre === 'al' ? 1.15 : 0.8})`, transition: `transform ${evre === 'al' ? 4 : 5}s ease-in-out`, filter: evre === 'al' ? 'drop-shadow(0 0 24px #f9a8d4)' : 'none' }}>🌸</span>
    </div>
  ) : tur === 'mum' ? <Pasta sonen={sonen} evre={evre} /> : <KareYol evre={evre} bas={evreBas} />;

  const icerik = (
    <div className="flex h-full w-full flex-col sm-landscape:flex-row items-center justify-center gap-4">
      <div className="hareket-gerekli flex shrink-0 h-[min(48vh,78vw)] w-[min(48vh,78vw)] sm-landscape:h-[64vh] sm-landscape:w-[64vh] items-center justify-center">{resim}</div>
      <div className="flex flex-col items-center gap-3 sm-landscape:min-w-[16rem]">
        <span className="h-10 text-3xl font-black text-slate-700">{yazi}</span>
        <div className="flex gap-2">{Array.from({ length: TUR_SAYISI(tur) }, (_, k) => <span key={k} className={`h-4 w-4 rounded-full ${k < sayac ? 'bg-indigo-400' : 'bg-slate-200'}`} />)}</div>
        {!calisiyor && !sabit && (
          <div className="grid grid-cols-4 gap-1.5">
            {NEFES_TURLERI.map((n) => (
              <button key={n.id} onClick={() => turSec(n.id)} aria-pressed={tur === n.id}
                className={`flex w-[4.6rem] flex-col items-center rounded-2xl py-1.5 shadow active:scale-95 ${tur === n.id ? 'bg-indigo-500 text-white' : 'bg-white text-slate-700'}`}>
                <span className="text-3xl leading-none">{n.emoji}</span>
                <span className="mt-0.5 text-[11px] font-black leading-tight">{n.ad}</span>
              </button>
            ))}
          </div>
        )}
        {!calisiyor && (
          <button onClick={() => void basla()} className="rounded-full bg-indigo-500 px-8 py-3 text-2xl font-black text-white shadow-lg active:scale-95">
            {evre === 'bekle' ? `${bilgi.emoji} Başla` : '🔁 Bir daha'}
          </button>
        )}
      </div>
    </div>
  );
  if (gomulu) return icerik;
  return (
    <OyunCercevesi baslik="Nefes Al" emoji="🎈" onBack={onBack} yonerge={bilgi.giris}>
      <div className="absolute inset-0 overflow-y-auto px-3 pb-3">{icerik}</div>
    </OyunCercevesi>
  );
};

// ---------------------------------------------------------------- Sakin Sesler
export const SakinSesler: React.FC<{ onBack: () => void; gomulu?: boolean }> = ({ onBack, gomulu }) => {
  const [calan, setCalan] = useState<SakinSesId | null>(null);
  const [seviye, setSeviye] = useState(() => okuJson<number>('sakinSesSeviye', 0.7));
  const ref = useRef<SakinCalan | null>(null);
  const sessiz = getMutedState();
  useEffect(() => { etkinlikSay('Sakin Sesler', 'acildi'); return () => { ref.current?.dur(); }; }, []);
  const sec = async (id: SakinSesId) => {
    ref.current?.dur(); ref.current = null;
    if (calan === id) { setCalan(null); return; }
    setCalan(id);
    await konus(SAKIN_SESLER.find((s) => s.id === id)!.soz);
    ref.current = sakinCal(id, seviye);
    etkinlikSay(`Sakin Sesler: ${SAKIN_SESLER.find((s) => s.id === id)!.ad}`, 'bitti');
  };
  const seviyeAyarla = (v: number) => { setSeviye(v); ref.current?.ses(v); yazJson('sakinSesSeviye', v); };
  const aktif = SAKIN_SESLER.find((s) => s.id === calan);
  const icerik = (
    <div className="flex h-full w-full flex-col sm-landscape:flex-row items-center justify-center gap-4">
      <div className="flex shrink-0 h-[min(30vh,60vw)] w-[min(30vh,60vw)] sm-landscape:h-[54vh] sm-landscape:w-[54vh] items-center justify-center">
        <div className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-indigo-200 via-sky-200 to-emerald-200 shadow-2xl ${calan ? 'mola-yavas-nefes' : ''}`}>
          <span className="leading-none" style={{ fontSize: 'min(14vh,28vw)' }}>{aktif?.emoji ?? '🎧'}</span>
        </div>
      </div>
      <div className="flex w-full max-w-md flex-col items-center gap-3">
        <div className="grid w-full grid-cols-3 gap-2">
          {SAKIN_SESLER.map((s) => (
            <button key={s.id} onClick={() => void sec(s.id)} aria-pressed={calan === s.id}
              className={`flex flex-col items-center rounded-2xl py-2 shadow-md active:scale-95 ${calan === s.id ? 'bg-indigo-500 text-white ring-4 ring-indigo-200' : 'bg-white text-slate-700'}`}>
              <span className="text-4xl sm-landscape:text-3xl leading-none">{s.emoji}</span>
              <span className="mt-1 text-sm font-black">{s.ad}</span>
            </button>
          ))}
        </div>
        <label className="flex w-full items-center gap-2 rounded-full bg-white/90 px-4 py-2 shadow">
          <span aria-hidden>🔈</span>
          <input type="range" min={0.1} max={1} step={0.05} value={seviye} onChange={(e) => seviyeAyarla(Number(e.target.value))} className="flex-1 accent-indigo-500" aria-label="Ses düzeyi" />
          <span aria-hidden>🔊</span>
        </label>
        {calan && <button onClick={() => void sec(calan)} className="rounded-full bg-slate-700 px-6 py-2 text-lg font-black text-white shadow active:scale-95">⏹ Durdur</button>}
        {sessiz && <span className="rounded-xl bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800">Uygulamanın sesi kapalı. Ayarlardan açın.</span>}
      </div>
      <style>{`@keyframes mola-yavas-nefes{0%,100%{transform:scale(.88)}50%{transform:scale(1)}} .mola-yavas-nefes{animation:mola-yavas-nefes 9s ease-in-out infinite}`}</style>
    </div>
  );
  if (gomulu) return icerik;
  return (
    <OyunCercevesi baslik="Sakin Sesler" emoji="🌧️" onBack={onBack} yonerge={SAKIN_SES_GIRIS}>
      <div className="absolute inset-0 overflow-y-auto px-3 pb-3">{icerik}</div>
    </OyunCercevesi>
  );
};

// ---------------------------------------------------------------- Duyguma Göre Mola
// Önce duygu, sonra öneriler. Öğrencinin o duyguda daha önce seçtikleri öne geçer (her öğrenci aynı şekilde rahatlamaz).
type Tercih = Partial<Record<MolaDuyguId, Partial<Record<MolaSecimId, number>>>>;
const yuzUrl = (d?: string) => (d ? DUYGU_YUZLER.find((y) => y.duygu === d)?.url : undefined);

export const DuygumaGoreMola: React.FC<{ onBack: () => void; onAc?: (anahtar: string) => void }> = ({ onBack, onAc }) => {
  const [duygu, setDuygu] = useState<(typeof MOLA_DUYGULAR)[number] | null>(null);
  const [secim, setSecim] = useState<(typeof MOLA_SECIMLER)[number] | null>(null);
  const [hepsi, setHepsi] = useState(false);
  const [tercih, setTercih] = useState<Tercih>(() => okuJson<Tercih>(profilAnahtar('molaTercih_v1'), {}));
  useEffect(() => { etkinlikSay('Duyguma Göre Mola', 'acildi'); }, []);

  const duyguSec = async (d: (typeof MOLA_DUYGULAR)[number]) => {
    setDuygu(d); setSecim(null); setHepsi(false);
    await konus(d.soz); await konus(MOLA_SECIM_SORU);
  };
  const oneriler = (d: (typeof MOLA_DUYGULAR)[number]) => {
    const sayim = tercih[d.id] ?? {};
    const sirali = [...MOLA_SECIMLER].sort((a, b) => (sayim[b.id] ?? 0) - (sayim[a.id] ?? 0) || (d.oneri.indexOf(a.id) + 1 || 99) - (d.oneri.indexOf(b.id) + 1 || 99));
    const ilk = sirali.filter((s) => (sayim[s.id] ?? 0) > 0 || d.oneri.includes(s.id)).slice(0, 4);
    return { ilk, kalan: sirali.filter((s) => !ilk.includes(s)) };
  };
  const secimYap = (s: (typeof MOLA_SECIMLER)[number]) => {
    if (!duygu) return;
    const yeni: Tercih = { ...tercih, [duygu.id]: { ...(tercih[duygu.id] ?? {}), [s.id]: ((tercih[duygu.id] ?? {})[s.id] ?? 0) + 1 } };
    setTercih(yeni); yazJson(profilAnahtar('molaTercih_v1'), yeni);
    etkinlikSay(`Duyguma Göre Mola: ${duygu.ad} → ${s.ad}`, 'bitti');
    if (s.oge && onAc) { void speak(s.soz); onAc(s.oge); return; }
    setSecim(s); void speak(s.soz);
  };
  const geri = () => { if (secim) setSecim(null); else if (duygu) setDuygu(null); else onBack(); };

  const kart = (s: (typeof MOLA_SECIMLER)[number], kucuk?: boolean) => (
    <button key={s.id} onClick={() => secimYap(s)}
      className={`flex flex-col items-center rounded-2xl bg-white shadow-lg active:scale-95 ${kucuk ? 'py-1.5' : 'py-3 sm-landscape:py-2'}`}>
      <span className={`${kucuk ? 'text-3xl' : 'text-5xl sm-landscape:text-4xl'} leading-none`}>{s.emoji}</span>
      <span className={`mt-1 ${kucuk ? 'text-xs' : 'text-base'} font-black text-slate-700`}>{s.ad}</span>
    </button>
  );

  return (
    <OyunCercevesi baslik="Duyguma Göre Mola" emoji="💜" onBack={geri} yonerge={duygu ? MOLA_SECIM_SORU : MOLA_DUYGU_SORU}>
      <div className="absolute inset-0 flex flex-col items-center gap-3 overflow-y-auto px-3 pb-3">
        {!duygu && (
          <div className="grid w-full max-w-4xl grid-cols-3 gap-3 landscape:grid-cols-5">
            {MOLA_DUYGULAR.map((d) => {
              const url = yuzUrl(d.yuz);
              return (
                <button key={d.id} onClick={() => void duyguSec(d)} className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg active:scale-95">
                  {url ? <img src={url} alt="" draggable={false} className="aspect-square w-full object-cover" /> : <span className="flex aspect-square w-full items-center justify-center bg-gradient-to-br from-fuchsia-50 to-indigo-50 text-7xl">{d.emoji}</span>}
                  <span className="py-2 text-center text-xl font-black text-slate-800">{d.emoji} {d.ad}</span>
                </button>
              );
            })}
          </div>
        )}
        {duygu && !secim && (() => {
          const { ilk, kalan } = oneriler(duygu);
          return (
            <div className="flex w-full max-w-3xl flex-1 flex-col sm-landscape:flex-row items-center justify-center gap-4">
              <div className="flex flex-col items-center gap-1">
                {yuzUrl(duygu.yuz) ? <img src={yuzUrl(duygu.yuz)} alt="" className="aspect-square w-[min(22vh,36vw)] rounded-3xl object-cover shadow-xl" /> : <span className="text-8xl">{duygu.emoji}</span>}
                <span className="text-2xl font-black text-slate-800">{duygu.soz}</span>
              </div>
              <div className="flex w-full max-w-md flex-col items-center gap-2">
                <button onClick={() => void speak(MOLA_SECIM_SORU)} className="text-xl font-black text-slate-600">{MOLA_SECIM_SORU} 🔊</button>
                <div className="grid w-full grid-cols-2 gap-2">{ilk.map((s) => kart(s))}</div>
                {!hepsi ? (
                  <button onClick={() => setHepsi(true)} className="rounded-full bg-white/80 px-4 py-1 text-sm font-black text-slate-600 shadow active:scale-95">Başka bir şey</button>
                ) : (
                  <div className="grid w-full grid-cols-3 gap-2">{kalan.map((s) => kart(s, true))}</div>
                )}
              </div>
            </div>
          );
        })()}
        {secim?.ekran === 'nefes' && <div className="w-full flex-1"><NefesAl onBack={() => setSecim(null)} gomulu /></div>}
        {secim?.ekran === 'sesler' && <div className="w-full flex-1"><SakinSesler onBack={() => setSecim(null)} gomulu /></div>}
        {secim && !secim.ekran && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <span className="text-[min(30vh,40vw)] leading-none">{secim.emoji}</span>
            <button onClick={() => void speak(secim.soz)} className="text-center text-4xl sm-landscape:text-3xl font-black text-slate-800">{secim.soz} 🔊</button>
            <span className="rounded-full bg-amber-100 px-4 py-1 text-sm font-bold text-amber-800">Öğretmenine göster</span>
          </div>
        )}
      </div>
    </OyunCercevesi>
  );
};
