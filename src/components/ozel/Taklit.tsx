import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OyunCercevesi, Kutlama, OyunSonu } from '../oyunKiti/OyunKiti.tsx';
import { speak } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { oturumYaz } from '../../utils/raporKayit.ts';
import { TAKLIT, TAKLIT_HAREKETLER, ozelUrl, taklitHazir } from '../../data/hocaIcerik2.ts';
import { Sekmeler, karistir, konus, bekle } from './ozelOrtak.tsx';

// Beni Taklit Et (Gökhan Hoca 2026-12-05, Konuşma ve Anlama'nın ilk öğesi). Kamera yok:
// resim + "Beni taklit et. Alkışla!" → yetişkin "Yaptı ✓" ya da önce "Birlikte yapalım 🤝" (ipucu sayılır), "Geç" puansız.
// Düzey 1 tek hareket, 2 nesneyle hareket, 3 iki hareket art arda (düzey 1'in iki resmi yan yana, 1 → 2).
// Yalnız görseli gelmiş hareketler çıkar; bir düzeyde hiç yoksa o sekme görünmez.
type Duzey = '1' | '2' | '3';
const TUR = 8;
const ADLAR: Record<Duzey, string> = { '1': '🙌 Hareket', '2': '🥤 Nesneyle', '3': '✌️ İki hareket' };

const Oyun: React.FC<{ duzey: Duzey; onBack: () => void; ust: React.ReactNode }> = ({ duzey, onBack, ust }) => {
  const [oyun, setOyun] = useState(0);
  const liste = useMemo(() => karistir(TAKLIT_HAREKETLER.filter((t) => String(t.duzey) === duzey && taklitHazir(t))).slice(0, TUR), [duzey, oyun]);
  const [i, setI] = useState(0);
  const [yardimli, setYardimli] = useState(false);
  const [kutla, setKutla] = useState(false);
  const [bitti, setBitti] = useState(false);
  const kayit = useRef({ bas: Date.now(), yapti: 0, ipucu: 0, gecti: [] as string[] });
  const t = liste[i];

  const soyle = () => { if (t) void (async () => { await konus(TAKLIT.giris); await speak(t.soz); })(); };
  useEffect(() => { setYardimli(false); const z = setTimeout(soyle, 400); return () => clearTimeout(z); }, [i, oyun]); // eslint-disable-line react-hooks/exhaustive-deps

  const sonraki = () => {
    if (i + 1 < liste.length) { setI(i + 1); return; }
    const k = kayit.current;
    etkinlikSay('Beni Taklit Et', 'bitti');
    oturumYaz({ ad: 'Beni Taklit Et', id: 'taklit', sure: Math.round((Date.now() - k.bas) / 1000), dogru: k.yapti, toplam: liste.length, ipucu: k.ipucu, yanlis: k.gecti.length, hatalar: k.gecti });
    setBitti(true);
  };
  const yapti = async () => {
    if (kutla) return;
    if (!yardimli) kayit.current.yapti++;
    setKutla(true); await konus(TAKLIT.aferin); await bekle(250); setKutla(false); sonraki();
  };
  const birlikte = () => { if (!yardimli) { kayit.current.ipucu++; setYardimli(true); } void speak(TAKLIT.birlikte).then(() => t && speak(t.soz)); };
  const gec = () => { if (t) kayit.current.gecti.push(t.soz); sonraki(); };
  const tekrar = () => { kayit.current = { bas: Date.now(), yapti: 0, ipucu: 0, gecti: [] }; setBitti(false); setI(0); setOyun((o) => o + 1); };

  if (!t) return null;
  const resim = (g: string, n?: number) => (
    <div className="relative">
      <img key={g} src={ozelUrl(g)} alt="" draggable={false} className="w-[min(80vw,40vh)] sm-landscape:w-[min(30vw,52vh)] aspect-square object-cover rounded-3xl shadow-xl bg-white" style={{ animation: 'ok-yildiz .35s ease-out both' }} />
      {n && <span className="absolute -top-2 -left-2 flex h-9 w-9 items-center justify-center rounded-full bg-sky-500 text-lg font-black text-white shadow">{n}</span>}
    </div>
  );
  return (
    <OyunCercevesi baslik="Beni Taklit Et" emoji="🙌" onBack={onBack} adim={i} toplamAdim={liste.length} yonerge={t.soz}>
      <div className="absolute inset-0 flex flex-col gap-3 px-3 pb-3 overflow-y-auto">
        {ust}
        <div className="my-auto flex flex-col sm-landscape:flex-row items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            {resim(t.gorsel, t.ikinci ? 1 : undefined)}
            {t.ikinci && <><span className="text-3xl font-black text-sky-500">→</span>{resim(t.ikinci, 2)}</>}
          </div>
          <div className="flex flex-col items-center gap-3">
            <button onClick={soyle} className="text-3xl sm-landscape:text-2xl font-black text-slate-800 text-center active:scale-95">{t.soz} <span className="text-xl">🔊</span></button>
            <div className="flex flex-wrap justify-center gap-2">
              <button onClick={() => void yapti()} className="px-6 py-4 rounded-3xl bg-emerald-500 text-white shadow-lg text-2xl font-black active:scale-95">Yaptı ✓</button>
              <button onClick={birlikte} className={`px-5 py-4 rounded-3xl shadow text-xl font-black active:scale-95 ${yardimli ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-300' : 'bg-white text-slate-700'}`}>Birlikte 🤝</button>
              <button onClick={gec} className="px-4 py-4 rounded-3xl bg-white/70 text-slate-500 shadow text-lg font-black active:scale-95">Geç ↷</button>
            </div>
            <p className="text-xs text-slate-500 text-center max-w-xs">Önce siz yapın, çocuk taklit etsin. Yapamazsa "Birlikte"ye basıp elinden tutarak yapın.</p>
          </div>
        </div>
      </div>
      <Kutlama acik={kutla} />
      {bitti && <OyunSonu onTekrar={tekrar} onBack={onBack} />}
    </OyunCercevesi>
  );
};

const BeniTaklitEt: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const duzeyler = useMemo(() => (['1', '2', '3'] as Duzey[]).filter((d) => TAKLIT_HAREKETLER.some((t) => String(t.duzey) === d && taklitHazir(t))), []);
  const [duzey, setDuzey] = useState<Duzey>(duzeyler[0] ?? '1');
  useEffect(() => { etkinlikSay('Beni Taklit Et', 'acildi'); }, []);
  const ust = duzeyler.length > 1 ? <Sekmeler secili={duzey} sekmeler={duzeyler.map((d) => [d, ADLAR[d]] as [Duzey, string])} onSec={setDuzey} /> : null;
  return <Oyun key={duzey} duzey={duzey} onBack={onBack} ust={ust} />;
};

export default BeniTaklitEt;
