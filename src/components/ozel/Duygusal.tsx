import React, { useEffect, useRef, useState } from 'react';
import { OyunCercevesi, Kutlama, OyunSonu } from '../oyunKiti/OyunKiti.tsx';
import { getMutedState, speak } from '../../services/speechService.ts';
import { etkinlikSay, basariSay } from '../../services/sayac.ts';
import { oturumYaz, duyguYaz, duygulariOku, duyguStratejiYaz } from '../../utils/raporKayit.ts';
import { STRATEJILER, STRATEJI_SORU, RITIM_CALGILAR, RITIM_HIZ, type RitimCalgi } from '../../data/hocaIcerik2.ts';
import { calAlkis, calMarakas, calTef, calZil } from '../../services/calgiSes.ts';
import { DUYGU_YUZLER } from '../../data/halKavramlar.ts';
import { RITIM, NASILIM_SORU, NASILIM } from './ozelVeri.ts';
import { NefesAl } from './Mola.tsx';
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

// Ritimler: vuruşlar arası bekleme (ms). Önce düz 1-3 vuruş, sonra aralı (tam tam … tam) ve 4-5 vuruş;
// en sonda aynı ritim yavaş ve hızlı (Hoca 2026-12-05: farklı ritim şekilleri).
const RITIMLER: number[][] = [[], [500], [500, 500], [500, 500], [350, 900], [500, 500, 500], [900, 350, 350], [450, 450, 450, 450], [850, 850, 850], [260, 260, 260]];
const HIZ_SOZ: Record<number, string> = { 8: RITIM_HIZ.yavas, 9: RITIM_HIZ.hizli };
// Çalgı seçimi: davul, ellerimle (alkış), marakas, tef, zil. Seçim öğrenciye göre saklanır.
const calgiAnahtar = () => { let p = 'misafir'; try { p = JSON.parse(localStorage.getItem('activeProfileId_v1') || 'null') || 'misafir'; } catch { /* yok */ } return `ritimCalgi_${p}`; };
const vur = (c: RitimCalgi) => {
  if (getMutedState()) return;
  if (c === 'alkis') calAlkis(); else if (c === 'marakas') calMarakas(); else if (c === 'tef') calTef(); else if (c === 'zil') calZil(); else davul();
};
const CALGI_RENK: Record<RitimCalgi, [string, string]> = {
  davul: ['from-rose-200 to-rose-400', 'from-rose-300 to-rose-500'], alkis: ['from-amber-100 to-amber-300', 'from-amber-200 to-amber-400'],
  marakas: ['from-lime-100 to-lime-300', 'from-lime-200 to-lime-400'], tef: ['from-orange-100 to-orange-300', 'from-orange-200 to-orange-400'],
  zil: ['from-sky-100 to-sky-300', 'from-sky-200 to-sky-400'],
};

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
  const [calgi, setCalgi] = useState<RitimCalgi>(() => { try { return (localStorage.getItem(calgiAnahtar()) as RitimCalgi) || 'davul'; } catch { return 'davul'; } });
  const cb = RITIM_CALGILAR.find((x) => x.id === calgi) ?? RITIM_CALGILAR[0];
  const calgiSec = (c: RitimCalgi) => { setCalgi(c); try { localStorage.setItem(calgiAnahtar(), c); } catch { /* yok say */ } vur(c); void speak(RITIM_CALGILAR.find((x) => x.id === c)!.giris); };
  const ritim = RITIMLER[i], adet = ritim.length + 1;

  useEffect(() => { etkinlikSay('Ritim Taklit', 'acildi'); return () => { canli.current = false; clearTimeout(zaman.current); }; }, []);

  const cal = async () => {
    setDurum('dinle'); setVurus(0);
    if (HIZ_SOZ[i] && ilk.current) await konus(HIZ_SOZ[i]);
    await konus(RITIM.dinle); await bekle(300);
    for (let k = 0; k < adet && canli.current; k++) {
      vur(calgi); setYanik(k); setZipla((z) => z + 1);
      await bekle(k < ritim.length ? ritim[k] : 400);
    }
    if (!canli.current) return;
    setYanik(-1); await konus(cb.senCal); setDurum('sen');
  };
  useEffect(() => { if (i > 0 || durum !== 'bekle') { ilk.current = true; void cal(); } }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  const degerlendir = async (n: number) => {
    setDurum('dinle');
    if (n === adet) {
      if (ilk.current) dogru.current++;
      setKutla(true); await bekle(700); await konus(RITIM.dogru); setKutla(false);
      if (i + 1 < RITIMLER.length) { setI(i + 1); return; }
      etkinlikSay('Ritim Taklit', 'bitti'); etkinlikSay(`Ritim Taklit: ${cb.ad}`, 'bitti'); basariSay('Ritim Taklit', dogru.current, RITIMLER.length);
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
    vur(calgi); setZipla((z) => z + 1);
    const n = vurus + 1; setVurus(n);
    clearTimeout(zaman.current);
    zaman.current = setTimeout(() => void degerlendir(n), 1500); // son vuruştan 1,5 sn sonra bakılır
  };
  const tekrar = () => { kayit.current = { bas: Date.now(), yanlis: 0, hatalar: [] }; dogru.current = 0; setBitti(false); setDurum('bekle'); setI(0); };

  return (
    <OyunCercevesi baslik="Ritim Taklit" emoji="🥁" onBack={onBack} adim={i} toplamAdim={RITIMLER.length}
      yonerge={durum === 'bekle' ? RITIM.giris : durum === 'sen' ? cb.senCal : RITIM.dinle}>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-3 pb-3">
        <div className="flex gap-3">
          {Array.from({ length: adet }, (_, k) => (
            <span key={k} className={`h-7 w-7 rounded-full border-4 transition-colors ${durum === 'sen' ? (k < vurus ? 'bg-emerald-400 border-emerald-500' : 'border-slate-300') : k === yanik ? 'bg-amber-400 border-amber-500' : 'border-slate-300'}`} />
          ))}
        </div>
        {durum === 'bekle' && i === 0 && (
          <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Çalgı seç">
            {RITIM_CALGILAR.map((c) => (
              <button key={c.id} onClick={() => calgiSec(c.id)} aria-pressed={calgi === c.id}
                className={`flex w-[4.4rem] flex-col items-center rounded-2xl py-1 shadow active:scale-95 ${calgi === c.id ? 'bg-rose-500 text-white' : 'bg-white text-slate-700'}`}>
                <span className="text-3xl leading-none">{c.emoji}</span>
                <span className="text-[11px] font-black">{c.ad}</span>
              </button>
            ))}
          </div>
        )}
        <button onClick={dokun} aria-label={cb.ad}
          className={`relative flex h-[min(42vh,66vw)] w-[min(42vh,66vw)] items-center justify-center rounded-full shadow-2xl transition-transform active:scale-95 bg-gradient-to-b ${durum === 'sen' ? `${CALGI_RENK[calgi][1]} ring-8 ring-emerald-300` : CALGI_RENK[calgi][0]}`}>
          <span key={zipla} className="text-[min(24vh,38vw)] leading-none ok-zipla">{cb.emoji}</span>
        </button>
        <span className="text-xl font-black text-slate-600">
          {durum === 'bekle' ? 'Başlamak için dokun' : durum === 'sen' ? 'Sıra sende!' : 'Dinle…'}
        </span>
      </div>
      <Kutlama acik={kutla} />
      {bitti && <OyunSonu onTekrar={tekrar} onBack={onBack} />}
    </OyunCercevesi>
  );
};

// Nefes Al Mola.tsx'te (balon, mum, çiçek, kare nefes); burada yeniden dışa verilir
export { NefesAl };

// --- Bugün Nasılım?: çocuk kendi duygusunu seçer, cümleyi duyar; zor duyguda nefes önerilir. Seçimler cihazda kalır. ---
const yuz = (d: string) => DUYGU_YUZLER.find((y) => y.duygu === d)?.url;
const YUZ: Record<string, string | undefined> = { mutlu: yuz('mutlu'), uzgun: yuz('üzgün'), kizgin: yuz('kızgın'), korkmus: yuz('korkmuş') };

// Zor duyguda "Ne yapmak istersin?": nefes al, sarıl, sessiz köşe, yardım iste, su iç, mola (Gökhan Hoca 2026-12-05)
type Strateji = (typeof STRATEJILER)[number];
export const BugunNasilim: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [secili, setSecili] = useState<(typeof NASILIM)[number] | null>(null);
  const [nefes, setNefes] = useState(false);
  const [strateji, setStrateji] = useState<Strateji | null>(null);
  const [gecmis, setGecmis] = useState(() => duygulariOku());
  useEffect(() => { etkinlikSay('Bugün Nasılım', 'acildi'); }, []);
  const sec = async (d: (typeof NASILIM)[number]) => {
    setSecili(d); setNefes(false); setStrateji(null); duyguYaz(d.id); setGecmis(duygulariOku());
    etkinlikSay(`Bugün Nasılım: ${d.ad}`, 'bitti');
    await konus(d.soz);
    await konus(d.id === 'mutlu' ? d.cevap : STRATEJI_SORU);
  };
  const stratejiSec = (s: Strateji) => {
    duyguStratejiYaz(s.id); setGecmis(duygulariOku()); etkinlikSay(`Bugün Nasılım: ${s.ad}`, 'bitti');
    if (s.id === 'nefes') { setNefes(true); return; }
    setStrateji(s); void speak(s.soz);
  };
  const geri = () => { if (nefes || strateji) { setNefes(false); setStrateji(null); } else { setSecili(null); } };
  return (
    <OyunCercevesi baslik="Bugün Nasılım?" emoji="🙂" onBack={secili ? geri : onBack} yonerge={NASILIM_SORU}>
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
        {secili && !nefes && !strateji && (
          <div className="flex flex-1 flex-col sm-landscape:flex-row items-center justify-center gap-4 sm-landscape:gap-6">
            <div className="flex flex-col items-center gap-2">
              {YUZ[secili.id] ? <img src={YUZ[secili.id]} alt="" className={`${secili.id === 'mutlu' ? 'w-[min(40vh,70vw)]' : 'w-[min(24vh,40vw)] sm-landscape:w-[min(40vh,30vw)]'} aspect-square rounded-3xl object-cover shadow-xl`} /> : <span className="text-8xl">{secili.emoji}</span>}
              <span className="text-3xl sm-landscape:text-2xl font-black text-slate-800 text-center">{secili.soz}</span>
            </div>
            {secili.id !== 'mutlu' && (
              <div className="flex flex-col items-center gap-2">
                <button onClick={() => void speak(STRATEJI_SORU)} className="text-xl font-black text-slate-600">{STRATEJI_SORU} 🔊</button>
                <div className="grid grid-cols-3 gap-2 sm-landscape:gap-1.5">
                  {STRATEJILER.map((s) => (
                    <button key={s.id} onClick={() => stratejiSec(s)}
                      className="flex w-[min(28vw,9rem)] sm-landscape:w-[min(16vw,7.5rem)] flex-col items-center rounded-2xl bg-white py-2 sm-landscape:py-1 shadow-lg active:scale-95">
                      <span className="text-5xl sm-landscape:text-4xl">{s.emoji}</span>
                      <span className="text-base sm-landscape:text-sm font-black text-slate-700">{s.ad}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        {secili && strateji && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 sm-landscape:gap-2">
            <span className="text-[min(30vh,40vw)] leading-none" style={{ animation: 'ok-yildiz .35s ease-out both' }}>{strateji.emoji}</span>
            <button onClick={() => void speak(strateji.soz)} className="text-4xl sm-landscape:text-3xl font-black text-slate-800 text-center">{strateji.soz} 🔊</button>
            <span className="rounded-full bg-amber-100 px-4 py-1 text-sm font-bold text-amber-800">Öğretmenine göster</span>
          </div>
        )}
        {secili && nefes && <div className="w-full flex-1"><NefesAl onBack={() => setNefes(false)} gomulu /></div>}
      </div>
    </OyunCercevesi>
  );
};
