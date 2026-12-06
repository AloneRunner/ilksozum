import React, { useState } from 'react';
import ArrowLeftIcon from '../icons/ArrowLeftIcon.tsx';
import { useAppContext } from '../../contexts/AppContext.ts';
import { getAvatar } from '../ProfileSelectionScreen.tsx';
import { lazyGuvenli as lazy } from '../../utils/lazyGuvenli.ts';
import BilgilerSekmesi from './BilgilerSekmesi.tsx';
import { profilSekmesiIste, sekmeOku, type ProfilSekme } from './sekme.ts';

const HedeflerSekmesi = lazy(() => import('./HedeflerSekmesi.tsx'));
const GelisimSekmesi = lazy(() => import('./GelisimSekmesi.tsx'));
const OdullerSekmesi = lazy(() => import('./OdullerSekmesi.tsx'));
const ProgramSekmesi = lazy(() => import('./ProgramSekmesi.tsx'));

// Öğrenci Profili (Gökhan Hoca, 2026-12-05): "raporlar öğrenci profiline", hedef, gelişim takibi, ödül sistemi, program.
// Öğretmen kilidi arkasında (useAppCore YETISKIN_EKRANLARI). Veriler yalnız bu cihazda, öğrenci başına.
const SEKMELER: [ProfilSekme, string, string][] = [
  ['bilgiler', '👤', 'Bilgiler'], ['hedefler', '🎯', 'Hedefler'], ['program', '🗓️', 'Program'], ['gelisim', '📈', 'Gelişim'], ['oduller', '⭐', 'Ödüller'],
];


const OgrenciProfili: React.FC<{
  onBack: () => void; onOgrenciler: () => void; onDuzenle: (id: string) => void; onEskiRapor: () => void; onRozetler?: () => void; onYazdir?: () => void;
}> = ({ onBack, onOgrenciler, onDuzenle, onEskiRapor, onRozetler, onYazdir }) => {
  const { profile } = useAppContext();
  const [sekme, setSekme] = useState<ProfilSekme>(sekmeOku);
  const onSekme = (s: ProfilSekme) => { setSekme(s); profilSekmesiIste(s); };
  const ogr = profile.activeProfile;
  const [yenile, setYenile] = useState(0);
  if (!ogr) return null;
  const Avatar = getAvatar(ogr.avatar);
  const bilgi = [ogr.yas ? `${ogr.yas} yaş` : '', ogr.seviye || ''].filter(Boolean).join(' · ');
  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-slate-50 text-slate-800">
      <header className="shrink-0 bg-white shadow-sm">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-3 pt-3 pb-2 sm-landscape:pt-1.5 sm-landscape:pb-1">
          <button onClick={onBack} className="rounded-full bg-slate-100 p-2 active:scale-95" aria-label="Geri dön"><ArrowLeftIcon className="h-6 w-6 text-slate-700" /></button>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-100 sm-landscape:h-9 sm-landscape:w-9"><Avatar className="h-10 w-10 text-sky-600 sm-landscape:h-8 sm-landscape:w-8" /></span>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-wide text-sky-600 sm-landscape:hidden">Öğrenci Profili</div>
            <div className="truncate text-xl font-black leading-tight sm-landscape:text-lg">{ogr.name}</div>
            {bilgi && <div className="truncate text-xs font-bold text-slate-500 sm-landscape:hidden">{bilgi}</div>}
          </div>
          <button onClick={onOgrenciler} className="shrink-0 rounded-full bg-sky-50 px-3 py-2 text-sm font-black text-sky-700 active:scale-95">👥 Öğrenciler</button>
        </div>
        <nav className="mx-auto flex max-w-4xl px-1" role="tablist">
          {SEKMELER.map(([id, emoji, ad]) => (
            <button key={id} role="tab" aria-selected={sekme === id} onClick={() => onSekme(id)}
              className={`flex min-w-0 flex-1 flex-col items-center whitespace-nowrap border-b-4 px-1 py-1 text-xs font-black sm:flex-row sm:justify-center sm:gap-1 sm:py-2 sm:text-sm sm-landscape:!flex-row sm-landscape:!justify-center sm-landscape:!gap-1 sm-landscape:!py-1 ${sekme === id ? 'border-sky-500 text-sky-700' : 'border-transparent text-slate-500'}`}>
              <span aria-hidden className="text-lg leading-none sm:text-sm sm-landscape:!text-sm">{emoji}</span><span>{ad}</span>
            </button>
          ))}
        </nav>
      </header>
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl p-3 pb-10" key={`${ogr.id}-${sekme}-${yenile}`}>
          <React.Suspense fallback={<div className="p-6 text-center text-slate-400">…</div>}>
            {sekme === 'bilgiler' && <BilgilerSekmesi ogr={ogr} onDuzenle={() => onDuzenle(ogr.id)} onGuncelle={(d) => { profile.handleUpdateProfile(ogr.id, d); setYenile((x) => x + 1); }} />}
            {sekme === 'hedefler' && <HedeflerSekmesi ogr={ogr} />}
            {sekme === 'program' && <ProgramSekmesi ogr={ogr} onYazdir={onYazdir} />}
            {sekme === 'gelisim' && <GelisimSekmesi ogr={ogr} onEskiRapor={onEskiRapor} onRozetler={onRozetler} />}
            {sekme === 'oduller' && <OdullerSekmesi ogr={ogr} />}
          </React.Suspense>
        </div>
      </main>
    </div>
  );
};

export default OgrenciProfili;

/** Sekmelerde ortak kart */
export const Kart: React.FC<{ baslik?: React.ReactNode; sag?: React.ReactNode; children: React.ReactNode; className?: string }> = ({ baslik, sag, children, className = '' }) => (
  <section className={`mb-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm ${className}`}>
    {(baslik || sag) && <div className="mb-2 flex items-center gap-2"><h2 className="flex-1 text-base font-black text-slate-800">{baslik}</h2>{sag}</div>}
    {children}
  </section>
);
