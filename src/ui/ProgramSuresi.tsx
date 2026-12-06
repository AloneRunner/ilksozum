import React, { useEffect, useRef, useState } from 'react';
import { ETKINLIK_ACILDI, ETKINLIK_KAPANDI, acikEtkinlik } from '../utils/raporKayit.ts';
import { bugununProgrami } from '../utils/ogretmenProgrami.ts';
import { speak } from '../services/speechService.ts';
import { PROGRAM_SURE } from '../data/hocaIcerik2.ts';

// Öğretmen programındaki etkinliğin süresi (5/10/15 dk; Gökhan Hoca 2026-12-05). Program öğesi açılınca sayılır;
// dolunca etkinlik kapanmaz, üstte yumuşak bir şerit ve bir kez "Süre doldu." Etkinlik kapanınca sayaç durur.
export const ProgramSuresi: React.FC = () => {
  const [doldu, setDoldu] = useState(false);
  const zaman = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => {
    const acildi = () => {
      clearTimeout(zaman.current); setDoldu(false);
      const a = acikEtkinlik();
      if (!a?.programOge) return;
      const sure = bugununProgrami(a.profil).find((o) => o.id === a.programOge)?.sure;
      if (!sure) return;
      zaman.current = setTimeout(() => { setDoldu(true); void speak(PROGRAM_SURE.doldu); }, sure * 60_000);
    };
    const kapandi = () => { clearTimeout(zaman.current); setDoldu(false); };
    window.addEventListener(ETKINLIK_ACILDI, acildi);
    window.addEventListener(ETKINLIK_KAPANDI, kapandi);
    return () => { clearTimeout(zaman.current); window.removeEventListener(ETKINLIK_ACILDI, acildi); window.removeEventListener(ETKINLIK_KAPANDI, kapandi); };
  }, []);
  if (!doldu) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 z-[60] flex justify-center px-3" role="status">
      <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-amber-100 py-1.5 pl-4 pr-1.5 shadow-lg ring-2 ring-amber-300">
        <span className="text-base font-black text-amber-900">⏱ Süre doldu</span>
        <button onClick={() => setDoldu(false)} className="rounded-full bg-white px-3 py-1 text-sm font-black text-amber-800 shadow active:scale-95">Tamam</button>
      </div>
    </div>
  );
};

export default ProgramSuresi;
