import React, { useEffect, useRef, useState } from 'react';
import ArrowLeftIcon from './icons/ArrowLeftIcon.tsx';
import { t } from '../i18n/index.ts';
import { sayInstruction } from '../utils/gameVoice.ts';
import { useAppContext } from '../contexts/AppContext.ts';
import { HarfIzleme, type HarfIzlemeTutamac, type Hassasiyet } from './yazma/HarfIzleme.tsx';

interface SimpleLetterTracingScreenProps {
  letter: string;
  isUpperCase: boolean;
  onComplete: () => void;
  onBack: () => void;
}

// Denetim ortak bileşende (yazma/HarfIzleme.tsx): Hece Okuma'nın yazma adımı da aynısını kullanır.
const SimpleLetterTracingScreen: React.FC<SimpleLetterTracingScreenProps> = ({
  letter,
  isUpperCase,
  onComplete,
  onBack,
}) => {
  const { settings, profile } = useAppContext();
  const hassasiyet: Hassasiyet = profile.activeProfile?.cizim || 'normal';
  const isCosmic = settings.theme === 'deneme2';

  const COLORS = isCosmic ? {
    bg: 'bg-slate-900',
    text: 'text-cyan-100',
    subtext: 'text-cyan-400',
    stroke: '#22d3ee',
    letter: 'rgba(6,182,212,0.25)',
    letterDone: 'rgba(34,211,238,0.55)',
    buttonBg: 'bg-slate-700 border border-cyan-500/30',
    buttonText: 'text-cyan-400',
    containerBorder: 'border-cyan-500/30 shadow-cyan-500/20'
  } : {
    bg: 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500',
    text: 'text-white',
    subtext: 'text-white/90',
    stroke: '#fbbf24',
    letter: 'rgba(255,255,255,0.4)',
    letterDone: 'rgba(134,239,172,0.9)',
    buttonBg: 'bg-white/20 hover:bg-white/30',
    buttonText: 'text-white',
    containerBorder: 'border-white/30 shadow-xl'
  };
  const [oran, setOran] = useState(0);
  const [uyari, setUyari] = useState('');
  const [isCompleting, setIsCompleting] = useState(false);
  const izleme = useRef<HarfIzlemeTutamac>(null);

  // Türkçe harf dönüşümü (I/ı, İ/i)
  const displayLetter = isUpperCase ? letter.toLocaleUpperCase('tr-TR') : letter.toLocaleLowerCase('tr-TR');

  useEffect(() => {
    sayInstruction(`${displayLetter} harfi. Parmağınla harfin üstünden geç.`, 300);
  }, [displayLetter]);

  const handleClear = () => { setUyari(''); izleme.current?.temizle(); };
  const yuzde = Math.round(oran * 100);

  return (
    <div className={`flex flex-col h-full w-full ${COLORS.bg} overflow-hidden relative`}>
      {isCosmic && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-transparent to-slate-900/80 pointer-events-none" />
        </>
      )}
      <div className={`relative z-10 flex items-center justify-between p-3 backdrop-blur-sm ${isCosmic ? 'bg-slate-800/80 border-b border-cyan-500/20' : 'bg-black/20'}`}>
        <button
          onClick={onBack}
          aria-label={t('app.back', 'Geri')}
          className={`p-2 rounded-full transition-all active:scale-95 ${isCosmic ? 'bg-slate-700 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20' : 'hover:bg-white/30'}`}
        >
          <ArrowLeftIcon className={`w-7 h-7 drop-shadow-lg ${isCosmic ? 'text-cyan-400' : 'text-white'}`} />
        </button>
        <div className={`font-bold text-xl drop-shadow-md ${COLORS.text}`}>
          {t('letterTracing.currentLetter', 'Harf')}: {displayLetter}
        </div>
        <div className="w-16" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 gap-4">
        <div className={`text-center text-lg font-semibold drop-shadow-md ${COLORS.text}`}>
          {isCompleting ? 'Aferin! 🎉' : t('letterTracing.instructionSimple', 'Harfin üzerinden parmağınla geç!')}
        </div>

        <HarfIzleme ref={izleme} metin={displayLetter} hassasiyet={hassasiyet}
          renk={{ harf: COLORS.letter, harfBitti: COLORS.letterDone, cizgi: COLORS.stroke }}
          onDurum={(o, u) => { setOran(o); setUyari(u); if (o >= 1) setIsCompleting(true); }}
          onTamam={onComplete}
          className={`backdrop-blur-sm rounded-3xl border-4 shadow-2xl ${COLORS.containerBorder} ${isCosmic ? 'bg-slate-800/50' : 'bg-white/10 border-white/30'}`}
          style={{ width: '90%', maxWidth: '500px' }} />

        {/* İlerleme: harfin ne kadarı boyandı */}
        <div className="w-full max-w-[500px] px-[5%]">
          <div className={`w-full rounded-full h-3 ${isCosmic ? 'bg-slate-700' : 'bg-white/30'}`}>
            <div className="h-3 rounded-full bg-gradient-to-r from-emerald-400 to-green-500 transition-all duration-300" style={{ width: `${yuzde}%` }} />
          </div>
          <p className={`text-sm text-center mt-1 min-h-[1.25rem] ${COLORS.subtext}`}>{uyari}</p>
        </div>

        <button
          onClick={handleClear}
          className={`px-6 py-3 rounded-xl font-bold transition-all active:scale-95 ${COLORS.buttonBg} ${COLORS.buttonText}`}
        >
          {t('letterTracing.clear', 'Temizle')}
        </button>
      </div>
    </div>
  );
};

export default SimpleLetterTracingScreen;
