import React, { useState } from 'react';
import { AGRI_BOLGELER, type AgriBolge } from '../data/vucutHaritasi.ts';

// Neresi ağrıyor? Çizilmiş çocuğun vücudunda bölgeye dokunulur, "Başım ağrıyor." söylenir ve cümleye eklenir.
// Gökhan Hoca 2026-11-29: robot gibi değil insana benzesin, kız ve erkek seçilebilsin. Seçim cihazda saklanır.
// Aynı bölgeler altta düğme olarak da var (küçük bölgelere dokunmak zor olabilir).
type Cocuk = 'erkek' | 'kiz';
const TEN = '#f6cfab', TEN_CIZGI = '#d9a47c', SECILI = '#fda4af', SECILI_CIZGI = '#e11d48';
const KIYAFET: Record<Cocuk, { ust: string; alt: string; sac: string; ayakkabi: string }> = {
  erkek: { ust: '#60a5fa', alt: '#1e3a8a', sac: '#6b3f1d', ayakkabi: '#ef4444' },
  kiz: { ust: '#f472b6', alt: '#f472b6', sac: '#4a2511', ayakkabi: '#a855f7' },
};
const oku = (): Cocuk => { try { return localStorage.getItem('vucutCocuk_v1') === 'kiz' ? 'kiz' : 'erkek'; } catch { return 'erkek'; } };

const VucutHaritasi: React.FC<{ onSec: (b: AgriBolge) => void }> = ({ onSec }) => {
  const [secili, setSecili] = useState<string | null>(null);
  const [cocuk, setCocuk] = useState<Cocuk>(oku);
  const k = KIYAFET[cocuk], kiz = cocuk === 'kiz';
  const bolge = (id: string) => AGRI_BOLGELER.find((b) => b.id === id) as AgriBolge;
  const sec = (id: string) => { setSecili(id); onSec(bolge(id)); };
  const cocukSec = (c: Cocuk) => { setCocuk(c); try { localStorage.setItem('vucutCocuk_v1', c); } catch { /* yok say */ } };
  // Dokunulabilir parça: kendi rengi, seçilince pembe ve kırmızı çizgi
  const p = (id: string, renk: string, cizgi = TEN_CIZGI) => ({
    onClick: () => sec(id), style: { cursor: 'pointer' } as React.CSSProperties,
    fill: secili === id ? SECILI : renk, stroke: secili === id ? SECILI_CIZGI : cizgi, strokeWidth: secili === id ? 3 : 1.5,
  });
  const yok = { pointerEvents: 'none' as const };
  return (
    <div className="flex flex-col items-center gap-2 w-full max-w-3xl mx-auto">
      <div className="flex gap-2">
        {(['erkek', 'kiz'] as Cocuk[]).map((c) => (
          <button key={c} onClick={() => cocukSec(c)}
            className={`rounded-full px-4 py-1.5 text-sm font-black shadow-sm active:scale-95 ${cocuk === c ? 'bg-sky-600 text-white' : 'bg-white text-slate-700'}`}>
            {c === 'erkek' ? '👦 Erkek' : '👧 Kız'}
          </button>
        ))}
      </div>
      <div className="flex flex-col landscape:flex-row items-center gap-3 w-full">
        <svg viewBox="0 0 200 420" className="h-[50vh] landscape:h-[58vh] max-w-full touch-manipulation select-none" role="img" aria-label="Vücut haritası">
          {/* uzun saç (kız): başın arkasında */}
          {kiz && <path d="M58 54 C54 20 80 10 100 10 C122 10 146 20 142 54 L150 118 C138 114 132 104 132 92 L68 92 C68 104 62 114 50 118 Z" fill={k.sac} style={yok} />}
          {/* kollar: kısa kollu üst, ten rengi kol */}
          <g transform="rotate(10 46 118)">
            <rect x="34" y="114" width="24" height="104" rx="12" {...p('kol', TEN)} />
            <path d="M34 126 Q34 114 46 114 Q58 114 58 126 L58 146 L34 146 Z" {...p('kol', k.ust, '#00000022')} />
          </g>
          <g transform="rotate(-10 154 118)">
            <rect x="142" y="114" width="24" height="104" rx="12" {...p('kol', TEN)} />
            <path d="M142 126 Q142 114 154 114 Q166 114 166 126 L166 146 L142 146 Z" {...p('kol', k.ust, '#00000022')} />
          </g>
          <circle cx="27" cy="226" r="13" {...p('el', TEN)} />
          <circle cx="173" cy="226" r="13" {...p('el', TEN)} />
          {/* bacaklar, dizler, ayakkabılar */}
          <rect x="70" y={kiz ? 236 : 220} width="26" height={kiz ? 118 : 134} rx="12" {...p('bacak', TEN)} />
          <rect x="104" y={kiz ? 236 : 220} width="26" height={kiz ? 118 : 134} rx="12" {...p('bacak', TEN)} />
          {!kiz && <path d="M64 220 L136 220 L134 262 L102 262 L100 236 L98 262 L66 262 Z" {...p('bacak', k.alt, '#00000033')} />}
          <ellipse cx="83" cy="302" rx="11" ry="9" {...p('diz', TEN)} />
          <ellipse cx="117" cy="302" rx="11" ry="9" {...p('diz', TEN)} />
          <path d="M66 352 Q66 344 76 344 L92 344 Q98 344 98 352 L98 362 Q98 370 90 370 L62 370 Q54 370 56 362 Z" {...p('ayak', k.ayakkabi, '#00000033')} />
          <path d="M134 352 Q134 344 124 344 L108 344 Q102 344 102 352 L102 362 Q102 370 110 370 L138 370 Q146 370 144 362 Z" {...p('ayak', k.ayakkabi, '#00000033')} />
          {/* gövde: üst kısım göğüs, alt kısım karın (kızda elbise etekle aşağı açılır) */}
          <path d="M60 124 Q62 110 80 108 L120 108 Q138 110 140 124 L140 168 L60 168 Z" {...p('gogus', k.ust, '#00000022')} />
          {kiz
            ? <path d="M60 168 L140 168 L154 246 Q100 256 46 246 Z" {...p('karin', k.alt, '#00000022')} />
            : <path d="M60 168 L140 168 L138 222 L62 222 Z" {...p('karin', k.ust, '#00000022')} />}
          {/* boyun (boğaz) */}
          <path d="M90 92 L110 92 L112 110 Q100 116 88 110 Z" {...p('bogaz', TEN)} />
          {/* kulaklar, baş */}
          <ellipse cx="63" cy="60" rx="7" ry="10" {...p('kulak', TEN)} />
          <ellipse cx="137" cy="60" rx="7" ry="10" {...p('kulak', TEN)} />
          <ellipse cx="100" cy="58" rx="36" ry="40" {...p('bas', TEN)} />
          {/* saç üstü */}
          {kiz
            ? <path d="M64 52 C62 22 82 12 100 12 C120 12 138 22 136 52 C126 40 112 30 96 32 C86 34 76 40 64 52 Z" fill={k.sac} style={yok} />
            : <path d="M64 50 C62 22 82 14 100 14 C120 14 138 22 136 50 C130 38 118 30 100 30 C84 30 72 38 64 50 Z" fill={k.sac} style={yok} />}
          {kiz && <path d="M126 22 l14 -8 l-2 16 Z M126 22 l16 10 l-14 6 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="1" style={yok} />}
          {/* yüz: kaşlar, gözler, burun, yanaklar, ağız (diş) */}
          <path d="M79 46 Q86 42 93 46 M107 46 Q114 42 121 46" stroke="#5b3a1e" strokeWidth="2.5" fill="none" strokeLinecap="round" style={yok} />
          <ellipse cx="86" cy="58" rx="7.5" ry="8" {...p('goz', '#ffffff', '#94a3b8')} />
          <ellipse cx="114" cy="58" rx="7.5" ry="8" {...p('goz', '#ffffff', '#94a3b8')} />
          <circle cx="87" cy="59" r="4" fill="#3f2a1d" style={yok} /><circle cx="115" cy="59" r="4" fill="#3f2a1d" style={yok} />
          <circle cx="88.5" cy="57.5" r="1.3" fill="#fff" style={yok} /><circle cx="116.5" cy="57.5" r="1.3" fill="#fff" style={yok} />
          <path d="M100 64 Q97 72 100 74 Q103 74 104 72" stroke={TEN_CIZGI} strokeWidth="2" fill="none" strokeLinecap="round" style={yok} />
          <circle cx="76" cy="74" r="6" fill="#fca5a5" opacity="0.45" style={yok} /><circle cx="124" cy="74" r="6" fill="#fca5a5" opacity="0.45" style={yok} />
          <path d="M88 80 Q100 92 112 80 Q100 86 88 80 Z" {...p('dis', '#ffffff', '#b45309')} />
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
    </div>
  );
};

export default VucutHaritasi;
