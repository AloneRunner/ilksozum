import React from 'react';
import type { Tasarim } from './ui/tasarim.ts';

// Temalı ana menü (Orman, Deniz, Gökkuşağı, Konfeti): Sade temadan tamamen farklı kartlar ve düğmeler.
interface Kart { id: string; emoji: string; title: string; subtitle: string; grad: string }
interface Props {
  tas: Tasarim;
  kartlar: Kart[];
  onKart: (id: string) => void;
  onProgram: () => void;
  onRastgele?: () => void;
  onMola?: () => void; // Mola Köşesi, Program Modu'nun yanında
  ara?: React.ReactNode; // etkinlik arama kutusu (2026-12-14)
  onIfade?: () => void; // İfade Kartları, kartların başında tam genişlikte (Hoca 2026-11-29)
  ebeveyn: Array<{ id: string; emoji: string; label: string; onClick: () => void }>;
  selam: string;
  baslik: string;
  children?: React.ReactNode;
  ogrenci?: React.ReactNode; // üstte öğrenci kartı (Hoca 2026-11-14)
}

const TemaliAnaMenu: React.FC<Props> = ({ tas, kartlar, onKart, onProgram, onRastgele, onMola, onIfade, ara, ebeveyn, selam, baslik, children, ogrenci }) => (
  <div className="relative flex flex-col items-center h-full w-full max-w-lg landscape:max-w-5xl mx-auto px-4 pt-4 pb-6 overflow-y-auto animate-fade-in">
    <div className={`text-center mb-5 ${tas.baslikKutu}`}>
      <p className={tas.baslikUst}>{selam}</p>
      <h1 className={tas.baslikAna}>{baslik}</h1>
    </div>

    {ogrenci && <div className="w-full mb-5">{ogrenci}</div>}

    {onIfade && (
      <button onClick={onIfade} className={`w-full mb-3 flex items-center gap-3 px-4 py-3 text-left transition ${tas.kart(12, 'from-violet-300 to-purple-400')}`}>
        <span className={`w-12 h-12 shrink-0 flex items-center justify-center text-3xl ${tas.kartIkon(12, 'from-violet-300 to-purple-400')}`} aria-hidden="true">💬</span>
        <span className="flex flex-col"><span className={`text-[15px] font-black leading-tight ${tas.kartBaslik(12)}`}>İfade Kartları <span className="ml-1 px-1.5 rounded-md bg-sky-100 text-sky-700 text-[12px] align-middle">AAC</span></span><span className={`text-[11px] ${tas.kartAlt(12)}`}>Kartlara dokun, cümle kur</span></span>
      </button>
    )}
    {ara && <div className="w-full mb-3">{ara}</div>}
    {/* 15 kart (2026-12-14: 5N1K ve Aile Köşesi eklendi); yatayda son satır ortalı */}
    <div className="w-full flex flex-wrap justify-center gap-3">
      {kartlar.map((k, i) => (
        <button key={k.id} onClick={() => onKart(k.id)} className={`w-[calc((100%-1.5rem)/3)] landscape:w-[calc((100%-3.75rem)/6)] flex flex-col items-center text-center p-2 pt-3 min-h-[118px] transition ${tas.kart(i, k.grad)}`}>
          <span className={`w-12 h-12 flex items-center justify-center text-3xl mb-1.5 ${tas.kartIkon(i, k.grad)}`} aria-hidden="true">{k.emoji}</span>
          <span className={`text-[13px] font-black leading-tight ${tas.kartBaslik(i)}`}>{k.title}</span>
          <span className={`mt-0.5 text-[10px] leading-snug line-clamp-2 ${tas.kartAlt(i)}`}>{k.subtitle}</span>
        </button>
      ))}
    </div>

    <div className={`w-full grid gap-4 mt-5 ${[onRastgele, onMola].filter(Boolean).length === 2 ? 'grid-cols-3' : [onRastgele, onMola].some(Boolean) ? 'grid-cols-2' : 'grid-cols-1'}`}>
      {[
        { on: onProgram, cls: tas.programDugme, emoji: '🎓', ad: 'Program Modu', alt: '7 beceri · günlük plan' },
        ...(onMola ? [{ on: onMola, cls: tas.rastgeleDugme, emoji: '🎈', ad: 'Mola Köşesi', alt: 'Mola ve rahatlama oyunları' }] : []),
        ...(onRastgele ? [{ on: onRastgele, cls: tas.rastgeleDugme, emoji: '🎲', ad: 'Rastgele Oyna', alt: 'Karışık etkinlikler' }] : []),
      ].map((d) => (
        <button key={d.ad} onClick={d.on} className={`flex flex-col items-center justify-center gap-1 p-4 transition active:scale-95 ${d.cls}`}>
          <span className="text-4xl" aria-hidden="true">{d.emoji}</span>
          <span className={`text-base font-black leading-tight ${tas.modYazi}`}>{d.ad}</span>
          <span className={`text-[11px] font-semibold ${tas.modAlt}`}>{d.alt}</span>
        </button>
      ))}
    </div>

    <div className="w-full mt-6">
      <p className={`text-sm font-black mb-2 ${tas.bolumBaslik}`}>👨‍👩‍👧 Aile Köşesi</p>
      <div className={`grid ${ebeveyn.length === 4 ? 'grid-cols-4' : 'grid-cols-3'} gap-3`}>
        {ebeveyn.map((e) => (
          <button key={e.id} onClick={e.onClick} className={`flex flex-col items-center justify-center gap-1 py-3 px-1 transition active:scale-95 ${tas.kucukDugme}`}>
            <span className="text-2xl" aria-hidden="true">{e.emoji}</span>
            <span className={`text-[11px] font-bold leading-tight ${tas.kucukYazi}`}>{e.label}</span>
          </button>
        ))}
      </div>
    </div>

    <div className="w-full mt-6">{children}</div>
  </div>
);

export default React.memo(TemaliAnaMenu);
