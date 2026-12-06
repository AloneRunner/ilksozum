import React, { useEffect, useRef, useState } from 'react';
import { speak } from '../../services/speechService.ts';
import { molaCani } from '../../services/sakinSes.ts';
import { MOLA } from '../../data/hocaIcerik2.ts';
import { MOLA_SURELERI, molaBaslat, molaBitir, molaDoldu, molaSuresiz, molaUzat, useMola } from '../../utils/molaSayaci.ts';

// Mola sayacı (Gökhan Hoca 2026-12-05): sağ üstte kalan süre azalarak görünür; son dakikada ve bitince sesli uyarı.

const ikiHane = (n: number) => String(n).padStart(2, '0');
const sureYazi = (sn: number) => `${Math.floor(sn / 60)}:${ikiHane(sn % 60)}`;

/** Her ekranın üstünde (App kökünde): mola sürerken sağ üstte kalan süre; bitince uyarı penceresi. */
export const MolaRozeti: React.FC = () => {
  const mola = useMola();
  const [simdi, setSimdi] = useState(Date.now());
  const [acik, setAcik] = useState(false);
  const birDkDendi = useRef(false);

  useEffect(() => {
    if (!mola.bitis) return;
    birDkDendi.current = mola.bitis - Date.now() <= 61_000; // kısa molada ya da yeniden açılışta "bir dakika" denmez
    const z = setInterval(() => setSimdi(Date.now()), 500);
    return () => clearInterval(z);
  }, [mola.bitis]);

  const kalan = mola.bitis ? Math.max(0, Math.ceil((mola.bitis - simdi) / 1000)) : 0;
  useEffect(() => {
    if (!mola.bitis) return;
    if (kalan <= 60 && kalan > 0 && !birDkDendi.current && mola.toplam > 90) { birDkDendi.current = true; void speak(MOLA.birDakika); }
    if (kalan === 0) { molaDoldu(); setAcik(false); molaCani(); setTimeout(() => void speak(MOLA.bitti), 1400); }
  }, [kalan, mola.bitis, mola.toplam]);

  if (mola.bitti) {
    return (
      <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/40 p-4" role="alertdialog" aria-label="Mola bitti">
        <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-3xl bg-white p-6 text-center shadow-2xl">
          <span className="text-7xl" aria-hidden>🔔</span>
          <span className="text-3xl font-black text-slate-800">Mola bitti</span>
          <span className="text-lg font-bold text-slate-500">Şimdi çalışma zamanı.</span>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <button onClick={() => void speak(MOLA.bitti)} className="rounded-full bg-slate-100 px-4 py-2 text-base font-black text-slate-600 active:scale-95">🔊 Dinle</button>
            <button onClick={() => molaBaslat(1)} className="rounded-full bg-slate-100 px-4 py-2 text-base font-black text-slate-600 active:scale-95">+1 dk</button>
            <button onClick={molaBitir} className="rounded-full bg-emerald-500 px-6 py-2 text-lg font-black text-white shadow active:scale-95">Tamam</button>
          </div>
        </div>
      </div>
    );
  }
  if (!mola.bitis) return null;
  const oran = mola.toplam ? kalan / mola.toplam : 0;
  return (
    <div className="fixed right-2 top-[max(0.4rem,env(safe-area-inset-top))] z-[80] flex flex-col items-end gap-1 print:hidden">
      <button onClick={() => setAcik((a) => !a)} aria-label={`Mola: ${sureYazi(kalan)} kaldı`}
        className={`flex items-center gap-1.5 rounded-full py-1 pl-1 pr-3 shadow-lg ring-2 active:scale-95 ${kalan <= 60 ? 'bg-amber-100 ring-amber-400' : 'bg-white/95 ring-fuchsia-300'}`}>
        <svg viewBox="0 0 36 36" className="h-8 w-8 -rotate-90" aria-hidden>
          <circle cx="18" cy="18" r="15" fill="none" stroke="#f1f5f9" strokeWidth="6" />
          <circle cx="18" cy="18" r="15" fill="none" stroke={kalan <= 60 ? '#f59e0b' : '#c026d3'} strokeWidth="6"
            strokeDasharray={`${oran * 94.25} 94.25`} />
        </svg>
        <span className="text-[11px] font-black leading-none text-fuchsia-700">MOLA</span>
        <span className="font-mono text-lg font-black tabular-nums leading-none text-slate-800">{sureYazi(kalan)}</span>
      </button>
      {acik && (
        <div className="flex gap-1 rounded-2xl bg-white p-1.5 shadow-xl">
          <button onClick={() => molaUzat(1)} className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-black text-slate-700 active:scale-95">+1 dk</button>
          <button onClick={() => molaUzat(5)} className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-black text-slate-700 active:scale-95">+5 dk</button>
          <button onClick={() => { molaBitir(); setAcik(false); }} className="rounded-xl bg-rose-100 px-3 py-1.5 text-sm font-black text-rose-700 active:scale-95">Bitir</button>
        </div>
      )}
    </div>
  );
};

/** Mola Köşesi menüsünün başında: süre seçilmemişse "Mola ne kadar sürsün?" */
export const MolaSureKarti: React.FC<{ koyu?: boolean }> = ({ koyu }) => {
  const mola = useMola();
  const [degistir, setDegistir] = useState(false);
  if ((mola.bitis || mola.suresiz) && !degistir) {
    return mola.suresiz ? (
      <div className="col-span-full flex justify-end">
        <button onClick={() => setDegistir(true)} className={`rounded-full px-3 py-1 text-sm font-black shadow-sm active:scale-95 ${koyu ? 'bg-white/15 text-white' : 'bg-white text-fuchsia-700'}`}>⏱️ Mola süresi koy</button>
      </div>
    ) : null;
  }
  return (
    <div className={`col-span-full rounded-3xl p-3 shadow-md ${koyu ? 'bg-white/10 text-white' : 'bg-white text-slate-800'}`}>
      <div className="mb-2 flex items-center gap-2 text-lg font-black"><span aria-hidden>⏱️</span> Mola ne kadar sürsün?</div>
      <div className="flex flex-wrap gap-2">
        {MOLA_SURELERI.map((dk) => (
          <button key={dk} onClick={() => { molaBaslat(dk); setDegistir(false); }}
            className="min-w-[3.5rem] rounded-2xl bg-gradient-to-br from-fuchsia-400 to-purple-500 px-3 py-2 text-lg font-black text-white shadow active:scale-95">
            {dk} dk
          </button>
        ))}
        <button onClick={() => { molaSuresiz(); setDegistir(false); }} className={`rounded-2xl px-3 py-2 text-base font-black active:scale-95 ${koyu ? 'bg-white/20' : 'bg-slate-100 text-slate-600'}`}>Süresiz</button>
      </div>
    </div>
  );
};
