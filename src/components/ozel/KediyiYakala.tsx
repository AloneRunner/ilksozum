import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OyunCercevesi, OyunSonu, Kutlama } from '../oyunKiti/OyunKiti.tsx';
import { etkinlikSay, basariSay } from '../../services/sayac.ts';
import { soundImitationImages } from '../../services/database/soundImitationImages.ts';
import { nesneUrl } from '../../services/nesneGorsel.ts';
import { odakAcik, ODAK_KARANLIK } from '../../utils/odakModu.ts';
import { YAKALA_HAYVANLAR, YAKALA_HEDEFLER, yakalaCumle } from './ozelVeri.ts';
import { karistir, konus, bekle } from './ozelOrtak.tsx';
import { gercekSesCal } from './gercekSes.tsx';

// Kediyi Yakala (Kaan, 2026-11-10: "birkaç hayvan çıkacak, bazen kedi olacak bazen olmayacak, kedi olunca yakalayacak").
// Dikkat ve bekle-dokun: çalıların arkasından hayvan çıkar, yalnız hedefe dokunulur. Ceza yok: başka hayvana dokununca
// o hayvan sessizce solar; kaçırılan hedef çalıya geri iner. Hedef yakalanınca gerçek sesi çalar, ses bitmeden yenisi çıkmaz.
// Hoca'nın kuralı gibi: 10 hedeften 8'i yakalanır (en çok 2 yanlış dokunuşla) → sıradaki aşama; iki kez geçilemezse bir geri.

interface Asama { ad: string; delik: number; kalma: number; sasirtici: number; ikili?: boolean; hedefDegisir?: boolean; yalnizKopek?: boolean }
const ASAMALAR: Asama[] = [
  { ad: 'Sadece kedi', delik: 1, kalma: 3500, sasirtici: 0 },
  { ad: 'Kedi ve köpek', delik: 1, kalma: 3000, sasirtici: 5, yalnizKopek: true },
  { ad: 'Üç çalı', delik: 3, kalma: 2600, sasirtici: 7 },
  { ad: 'İkisi birden', delik: 3, kalma: 2400, sasirtici: 6, ikili: true },
  { ad: 'Başka hayvan', delik: 3, kalma: 2600, sasirtici: 7, hedefDegisir: true },
];
const HEDEF_SAYI = 10, GECME = 8, YANLIS_SINIR = 2;

type Hal = 'cik' | 'yakalandi' | 'soldu' | 'in';
interface Cikan { id: number; delik: number; hayvan: string; hal: Hal; soluk?: boolean }
interface Olay { hayvanlar: string[]; delikler: number[] }
interface Kayit { asama: number; enUst: number; seri: number }

const profil = () => { try { return JSON.parse(localStorage.getItem('activeProfileId_v1') || 'null') || 'misafir'; } catch { return 'misafir'; } };
const anahtar = () => `kediyiYakala_${profil()}`;
const oku = (): Kayit => { try { return { asama: 0, enUst: 0, seri: 0, ...JSON.parse(localStorage.getItem(anahtar()) || '{}') }; } catch { return { asama: 0, enUst: 0, seri: 0 }; } };
const yaz = (k: Kayit) => { try { localStorage.setItem(anahtar(), JSON.stringify(k)); } catch { /* yok say */ } };

const resim = (ad: string) => { const g = soundImitationImages.find((i) => i.word === ad); return g ? nesneUrl(g.imageUrl) : ''; };

/** İlk çıkan hep hedeftir (çocuk ne arayacağını görsün); sonra hedefler ve şaşırtıcılar karışık. */
const olaylarKur = (a: Asama, hedef: string): Olay[] => {
  const digerleri = a.yalnizKopek ? ['köpek'] : YAKALA_HAYVANLAR.filter((h) => h !== hedef);
  const sec = () => digerleri[Math.floor(Math.random() * digerleri.length)];
  const delikSec = (n: number) => karistir(Array.from({ length: a.delik }, (_, i) => i)).slice(0, n);
  const hedefler: Olay[] = Array.from({ length: HEDEF_SAYI }, (_, i) =>
    a.ikili && i % 2 === 1 ? { hayvanlar: karistir([hedef, sec()]), delikler: delikSec(2) } : { hayvanlar: [hedef], delikler: delikSec(1) });
  const sasirticilar: Olay[] = Array.from({ length: a.sasirtici }, () => ({ hayvanlar: [sec()], delikler: delikSec(1) }));
  return [hedefler[0], ...karistir([...hedefler.slice(1), ...sasirticilar])];
};

const STIL = '@keyframes ky-cik{from{transform:translateY(130%)}to{transform:translateY(0)}}@keyframes ky-in{from{transform:translateY(0)}to{transform:translateY(130%)}}';

const Cali: React.FC<{ c?: Cikan; onDokun: () => void; sinif: string }> = ({ c, onDokun, sinif }) => {
  const animasyon = !c ? undefined : c.hal === 'cik' ? 'ky-cik .35s ease-out both' : c.hal === 'in' ? 'ky-in .4s ease-in both' : c.hal === 'yakalandi' ? 'ok-zipla .6s ease-in-out 2' : 'none';
  return (
    <button onPointerDown={onDokun} aria-label="Çalı" className={`relative aspect-square overflow-hidden touch-manipulation select-none ${sinif}`}>
      {c && (
        <div key={c.id} className="absolute left-[12%] right-[12%] top-[6%] h-[72%] rounded-2xl overflow-hidden border-4 bg-white shadow-lg"
          style={{ animation: animasyon, opacity: c.soluk ? 0.2 : 1, transition: 'opacity .6s', borderColor: c.hal === 'yakalandi' ? '#34d399' : '#ffffff' }}>
          <img src={resim(c.hayvan)} alt="" draggable={false} className="h-full w-full object-cover pointer-events-none" />
        </div>
      )}
      <svg viewBox="0 0 100 34" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-[30%] w-full pointer-events-none" aria-hidden>
        <ellipse cx="16" cy="24" rx="22" ry="16" fill="#15803d" />
        <ellipse cx="84" cy="24" rx="22" ry="16" fill="#15803d" />
        <ellipse cx="50" cy="20" rx="30" ry="20" fill="#22c55e" />
        <ellipse cx="30" cy="16" rx="14" ry="11" fill="#4ade80" />
        <ellipse cx="68" cy="17" rx="13" ry="10" fill="#4ade80" />
        <rect x="0" y="26" width="100" height="8" fill="#166534" />
      </svg>
    </button>
  );
};

const KediyiYakala: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [kayit, setKayit] = useState<Kayit>(oku);
  const [tur, setTur] = useState(0);
  const [cikanlar, setCikanlar] = useState<Cikan[]>([]);
  const [yakalanan, setYakalanan] = useState(0);
  const [kutlama, setKutlama] = useState(false);
  const [bitti, setBitti] = useState(false);
  const [odak] = useState(odakAcik);
  const asama = ASAMALAR[Math.min(kayit.asama, ASAMALAR.length - 1)];
  const hedef = useMemo(() => (asama.hedefDegisir ? karistir(Object.keys(YAKALA_HEDEFLER))[0] : 'kedi'), [tur, kayit.asama]); // eslint-disable-line react-hooks/exhaustive-deps
  const cikanRef = useRef<Cikan[]>([]);
  const yakalandiRef = useRef(false);
  const sesRef = useRef<Promise<void>>(Promise.resolve());
  const sayacRef = useRef({ yakalanan: 0, yanlis: 0, acik: true });
  const guncelle = (l: Cikan[]) => { cikanRef.current = l; setCikanlar(l); };

  useEffect(() => { etkinlikSay('Kediyi Yakala', 'acildi'); }, []);

  useEffect(() => {
    let iptal = false;
    const sayac = { yakalanan: 0, yanlis: 0, acik: true };
    sayacRef.current = sayac;
    setYakalanan(0); guncelle([]);
    const olaylar = olaylarKur(asama, hedef);
    let no = 0;
    void (async () => {
      await bekle(500); if (iptal) return;
      await konus(yakalaCumle(hedef));
      for (const o of olaylar) {
        await bekle(800 + Math.random() * 1000); if (iptal) return;
        yakalandiRef.current = false;
        guncelle(o.hayvanlar.map((h, j) => ({ id: ++no, delik: o.delikler[j], hayvan: h, hal: 'cik' as Hal })));
        const t0 = Date.now();
        while (!iptal && !yakalandiRef.current && Date.now() - t0 < asama.kalma) await bekle(50);
        if (iptal) return;
        if (yakalandiRef.current) { await Promise.all([sesRef.current, bekle(900)]); if (iptal) return; }
        guncelle(cikanRef.current.map((c) => ({ ...c, hal: 'in' as Hal })));
        await bekle(450); if (iptal) return;
        guncelle([]);
      }
      sayac.acik = false;
      const gecti = sayac.yakalanan >= GECME && sayac.yanlis <= YANLIS_SINIR;
      etkinlikSay('Kediyi Yakala', 'bitti'); basariSay('Kediyi Yakala', sayac.yakalanan, HEDEF_SAYI);
      const k = oku();
      let yeni: Kayit;
      if (gecti) { const a = Math.min(ASAMALAR.length - 1, k.asama + 1); yeni = { asama: a, enUst: Math.max(k.enUst, a), seri: 0 }; }
      else if (k.seri + 1 >= 2 && k.asama > 0) yeni = { ...k, asama: k.asama - 1, seri: 0 };
      else yeni = { ...k, seri: k.seri + 1 };
      yaz(yeni); setKayit(yeni);
      if (gecti) setKutlama(true); else setBitti(true);
    })();
    return () => { iptal = true; };
  }, [tur]); // eslint-disable-line react-hooks/exhaustive-deps

  const dokun = (delik: number) => {
    if (!sayacRef.current.acik) return;
    const l = cikanRef.current;
    const c = l.find((x) => x.delik === delik && x.hal === 'cik');
    if (!c) return;
    if (c.hayvan === hedef) {
      if (yakalandiRef.current) return;
      sayacRef.current.yakalanan++; setYakalanan(sayacRef.current.yakalanan);
      sesRef.current = gercekSesCal(YAKALA_HEDEFLER[hedef].ses);
      yakalandiRef.current = true;
      guncelle(l.map((x) => (x.id === c.id ? { ...x, hal: 'yakalandi' as Hal } : x)));
    } else {
      sayacRef.current.yanlis++;
      guncelle(l.map((x) => (x.id === c.id ? { ...x, hal: 'soldu' as Hal, soluk: true } : x)));
    }
  };

  const asamaSec = (i: number) => {
    const k = { ...kayit, asama: i, seri: 0 };
    yaz(k); setKayit(k); setBitti(false); setKutlama(false); setTur((t) => t + 1);
  };

  const tek = asama.delik === 1;
  return (
    <OyunCercevesi baslik="Kediyi Yakala" emoji="🐾" onBack={onBack} adim={yakalanan} toplamAdim={HEDEF_SAYI} yonerge={yakalaCumle(hedef)}>
      <style>{STIL}</style>
      <div className="absolute inset-0 px-3 pb-3">
        <div className="relative z-20 mx-auto flex h-full w-full max-w-2xl flex-col rounded-3xl bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-200"
          style={odak ? { boxShadow: `0 0 0 100vmax ${ODAK_KARANLIK}` } : undefined}>
          <div className="flex flex-wrap justify-center gap-1.5 px-2 pt-2 shrink-0">
            {ASAMALAR.map((a, i) => (
              <button key={a.ad} disabled={i > kayit.enUst} onClick={() => asamaSec(i)}
                className={`rounded-full px-2.5 py-1 text-xs font-black shadow-sm active:scale-95 disabled:opacity-40 ${i === kayit.asama ? 'bg-sky-600 text-white' : 'bg-white/80 text-sky-800'}`}>
                {i > kayit.enUst ? '🔒 ' : ''}{i + 1}. {a.ad}
              </button>
            ))}
          </div>
          <div className="flex flex-1 min-h-0 flex-wrap content-center items-center justify-center gap-3 p-3">
            {Array.from({ length: asama.delik }, (_, d) => (
              <Cali key={`${tur}-${d}`} c={cikanlar.find((x) => x.delik === d)} onDokun={() => dokun(d)}
                sinif={tek ? 'w-[min(72%,44vh)]' : 'w-[44%] max-w-[26vh] landscape:w-[30%] landscape:max-w-[42vh]'} />
            ))}
          </div>
        </div>
      </div>
      <Kutlama acik={kutlama} onBitti={() => { setKutlama(false); setBitti(true); }} />
      {bitti && <OyunSonu onTekrar={() => { setBitti(false); setTur((t) => t + 1); }} onBack={onBack} />}
    </OyunCercevesi>
  );
};

export default KediyiYakala;
