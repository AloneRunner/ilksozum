import React, { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../contexts/AppContext.ts';
import { ETKINLIK_ACILDI, ETKINLIK_KAPANDI, acikEtkinlik, asamaYardimEkle, yardimYaz, type KapanisBilgisi } from '../utils/raporKayit.ts';

// Yardım düzeyi (Gökhan Hoca, 2026-12-05): "Etkinlik sonunda işaretlensin; isteğe bağlı olarak hoca isterse her aşamada
// işaretleyebilir." Öğrenci Profili > Bilgiler > Yardım düzeyi kaydı: kapali (varsayılan) · sonda · herAsama.
// Pencere kısa sürede dokunulmazsa kayıtsız kapanır (çocuk tek başına oynuyorsa takılmasın).
export const YARDIM_DUZEYLERI = [
  { ad: 'Bağımsız', emoji: '⭐', renk: 'bg-emerald-500' },
  { ad: 'Sözel ipucu', emoji: '🗣️', renk: 'bg-sky-500' },
  { ad: 'Görsel ipucu', emoji: '👉', renk: 'bg-indigo-500' },
  { ad: 'Model olma', emoji: '🧑‍🏫', renk: 'bg-amber-500' },
  { ad: 'Fiziksel yardım', emoji: '🤝', renk: 'bg-rose-500' },
];
const BEKLEME = 8000;

export const YardimDuzeyi: React.FC = () => {
  const { profile } = useAppContext();
  const mod = profile.activeProfile?.yardimKaydi || 'kapali';
  const modRef = useRef(mod); modRef.current = mod;
  const [soru, setSoru] = useState<KapanisBilgisi | null>(null);
  const [bekliyor, setBekliyor] = useState(true); // dokununca geri sayım durur
  const [acik, setAcik] = useState(false); // etkinlik açık mı (✋ düğmesi için)
  const [asamaMenu, setAsamaMenu] = useState(false);
  const [asamaSay, setAsamaSay] = useState(0);

  useEffect(() => {
    const kapandi = (e: Event) => {
      setAcik(false); setAsamaMenu(false); setAsamaSay(0);
      const d = (e as CustomEvent<KapanisBilgisi>).detail;
      if (modRef.current === 'kapali' || !d) return;
      setBekliyor(true); setSoru(d);
    };
    const acildi = () => { setAcik(!!acikEtkinlik()); setAsamaSay(0); };
    window.addEventListener(ETKINLIK_KAPANDI, kapandi);
    window.addEventListener(ETKINLIK_ACILDI, acildi);
    return () => { window.removeEventListener(ETKINLIK_KAPANDI, kapandi); window.removeEventListener(ETKINLIK_ACILDI, acildi); };
  }, []);

  useEffect(() => {
    if (!soru || !bekliyor) return;
    const z = setTimeout(() => setSoru(null), BEKLEME);
    return () => clearTimeout(z);
  }, [soru, bekliyor]);

  const oneri = soru ? (soru.asamalar.length ? Math.max(...soru.asamalar) : soru.ipucu === 0 ? 0 : null) : null;
  const sec = (i: number) => { if (soru) yardimYaz(soru.profil, soru.acilis, i, soru.asamalar); setSoru(null); };

  return (
    <>
      {acik && mod === 'herAsama' && !soru && (
        <div className="fixed bottom-3 left-3 z-[55] flex items-end gap-2">
          <button onClick={() => setAsamaMenu((x) => !x)} className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-2xl shadow-lg ring-1 ring-slate-300 active:scale-95" aria-label="Bu aşamadaki yardım düzeyini işaretle">
            ✋{asamaSay > 0 && <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-600 px-1 text-[11px] font-black text-white">{asamaSay}</span>}
          </button>
          {asamaMenu && (
            <div className="flex flex-wrap gap-1.5 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-slate-200" role="group" aria-label="Bu aşamada yardım düzeyi">
              {YARDIM_DUZEYLERI.map((y, i) => (
                <button key={i} onClick={() => { asamaYardimEkle(i); setAsamaSay((n) => n + 1); setAsamaMenu(false); }}
                  className={`rounded-xl px-2.5 py-2 text-xs font-black text-white shadow active:scale-95 ${y.renk}`}>{y.emoji} {y.ad}</button>
              ))}
            </div>
          )}
        </div>
      )}
      {soru && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-900/50 p-3" onPointerDown={() => setBekliyor(false)}>
          <div className="w-full max-w-xl rounded-3xl bg-white p-4 shadow-2xl sm-landscape:p-3" role="dialog" aria-label="Nasıl yaptı?">
            <div className="mb-1 text-center text-xl font-black text-slate-800">Nasıl yaptı?</div>
            <div className="mb-3 text-center text-sm font-bold text-slate-500 sm-landscape:mb-2">{soru.ad}{soru.asamalar.length ? ` · aşamalarda ${soru.asamalar.length} işaret` : ''}</div>
            <div className="grid grid-cols-5 gap-2 sm-landscape:gap-1.5">
              {YARDIM_DUZEYLERI.map((y, i) => (
                <button key={i} onClick={() => sec(i)}
                  className={`flex flex-col items-center gap-1 rounded-2xl p-2 text-white shadow active:scale-95 ${y.renk} ${oneri === i ? 'ring-4 ring-offset-2 ring-slate-800' : ''}`}>
                  <span className="text-3xl sm-landscape:text-2xl" aria-hidden>{y.emoji}</span>
                  <span className="text-xs font-black leading-tight">{y.ad}</span>
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 sm-landscape:mt-2">
              {bekliyor && <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-slate-400" style={{ animation: `yardim-sure ${BEKLEME}ms linear forwards` }} /></div>}
              <button onClick={() => setSoru(null)} className="ml-auto rounded-full px-3 py-1.5 text-sm font-black text-slate-500">Geç</button>
            </div>
            <style>{'@keyframes yardim-sure { from { width: 100% } to { width: 0% } }'}</style>
          </div>
        </div>
      )}
    </>
  );
};

export default YardimDuzeyi;
