import React, { useState } from 'react';
import { AGRI_BOLGELER, type AgriBolge } from '../data/vucutHaritasi.ts';

// Neresi ağrıyor? Çizilmiş çocuk gövdesinde bölgeye dokunulur, "Başım ağrıyor." söylenir ve cümleye eklenir.
// Aynı bölgeler altta düğme olarak da var (küçük bölgelere dokunmak zor olabilir).
const RENK = '#fcd9b8', CIZGI = '#e8b48c', SECILI = '#fca5a5';

const VucutHaritasi: React.FC<{ onSec: (b: AgriBolge) => void }> = ({ onSec }) => {
  const [secili, setSecili] = useState<string | null>(null);
  const bolge = (id: string) => AGRI_BOLGELER.find((b) => b.id === id) as AgriBolge;
  const sec = (id: string) => { setSecili(id); onSec(bolge(id)); };
  const p = (id: string) => ({
    onClick: () => sec(id), style: { cursor: 'pointer' },
    fill: secili === id ? SECILI : RENK, stroke: secili === id ? '#dc2626' : CIZGI, strokeWidth: secili === id ? 3 : 2,
  });
  return (
    <div className="flex flex-col landscape:flex-row items-center gap-3 w-full max-w-3xl mx-auto">
      <svg viewBox="0 0 200 400" className="h-[52vh] landscape:h-[60vh] max-w-full touch-manipulation select-none" role="img" aria-label="Vücut haritası">
        {/* kollar ve eller */}
        <rect x="28" y="118" width="28" height="98" rx="14" {...p('kol')} />
        <rect x="144" y="118" width="28" height="98" rx="14" {...p('kol')} />
        <circle cx="42" cy="230" r="16" {...p('el')} />
        <circle cx="158" cy="230" r="16" {...p('el')} />
        {/* bacaklar, dizler, ayaklar */}
        <rect x="64" y="232" width="32" height="118" rx="14" {...p('bacak')} />
        <rect x="104" y="232" width="32" height="118" rx="14" {...p('bacak')} />
        <circle cx="80" cy="292" r="13" {...p('diz')} />
        <circle cx="120" cy="292" r="13" {...p('diz')} />
        <ellipse cx="74" cy="362" rx="22" ry="12" {...p('ayak')} />
        <ellipse cx="126" cy="362" rx="22" ry="12" {...p('ayak')} />
        {/* gövde: göğüs ve karın */}
        <rect x="60" y="110" width="80" height="62" rx="18" {...p('gogus')} />
        <rect x="60" y="172" width="80" height="66" rx="18" {...p('karin')} />
        <circle cx="100" cy="206" r="2.5" fill={CIZGI} pointerEvents="none" />
        {/* boğaz */}
        <rect x="86" y="88" width="28" height="24" rx="6" {...p('bogaz')} />
        {/* baş, kulaklar */}
        <ellipse cx="60" cy="52" rx="8" ry="12" {...p('kulak')} />
        <ellipse cx="140" cy="52" rx="8" ry="12" {...p('kulak')} />
        <circle cx="100" cy="50" r="40" {...p('bas')} />
        <path d="M62 44 C64 18 84 10 100 10 C118 10 136 18 138 44 C130 32 116 26 100 27 C84 26 70 32 62 44 Z" fill="#7c4a24" pointerEvents="none" />
        {/* gözler, ağız (diş) */}
        <circle cx="86" cy="50" r="7" {...p('goz')} />
        <circle cx="114" cy="50" r="7" {...p('goz')} />
        <circle cx="86" cy="50" r="3" fill="#1f2937" pointerEvents="none" />
        <circle cx="114" cy="50" r="3" fill="#1f2937" pointerEvents="none" />
        <ellipse cx="100" cy="72" rx="13" ry="7" {...p('dis')} />
        <path d="M90 71 H110" stroke="#9a3412" strokeWidth="2" pointerEvents="none" />
      </svg>
      <div className="grid grid-cols-3 landscape:grid-cols-2 gap-2 w-full landscape:w-auto">
        {AGRI_BOLGELER.map((b) => (
          <button key={b.id} onClick={() => sec(b.id)}
            className={`flex items-center gap-1.5 rounded-2xl px-3 py-2 text-sm font-black shadow-sm active:scale-95 ${secili === b.id ? 'bg-rose-500 text-white' : 'bg-white text-slate-700'}`}>
            <span aria-hidden>{b.emoji}</span>{b.ad}
          </button>
        ))}
      </div>
    </div>
  );
};

export default VucutHaritasi;
