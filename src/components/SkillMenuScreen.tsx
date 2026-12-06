import React from 'react';
import ArrowLeftIcon from './icons/ArrowLeftIcon.tsx';
import { ActivityStats } from '../types.ts';
import { getCurrentLanguage, t } from '../i18n/index.ts';
import { ogeAnahtari, type Beceri, type BeceriOge } from '../data/beceriMenu.ts';
import { ogeDurumlari } from '../utils/raporKayit.ts';
import { sonCalismaOku } from '../utils/sonCalisma.ts';
import { hedefliOgeler } from '../utils/hedefler.ts';
import { useAppContext } from '../contexts/AppContext.ts';
import { tasarimAl } from './ui/tasarim.ts';
import { MolaSureKarti } from './ui/MolaSayaci.tsx';
import { ogeDuzeyi, DUZEY_ADLARI, type Duzey } from '../data/duzeyler.ts';

interface SkillMenuScreenProps {
  beceri: Beceri;
  onBack: () => void;
  onSelect: (oge: BeceriOge) => void;
  activityStats: Record<string, ActivityStats>;
  enabledActivities: Set<string>;
  theme: string;
}

// Düzey süzgeci menüler arasında aynı kalır (öğretmen bir kez "Başlangıç" seçer); uygulama kapanınca sıfırlanır
const SUZGEC_ANAHTAR = 'beceriDuzeySuzgec';
const suzgecOku = (): Duzey | 0 => { try { const n = Number(sessionStorage.getItem(SUZGEC_ANAHTAR)); return n === 1 || n === 2 || n === 3 ? n : 0; } catch { return 0; } };

const DuzeyNoktalari: React.FC<{ d: Duzey; koyu: boolean }> = ({ d, koyu }) => (
  <span className="absolute bottom-1.5 right-2 flex gap-0.5" aria-label={`Düzey: ${DUZEY_ADLARI[d]}`} title={DUZEY_ADLARI[d]}>
    {[1, 2, 3].map((k) => <span key={k} className={`h-1.5 w-1.5 rounded-full ${k <= d ? (koyu ? 'bg-white/80' : 'bg-slate-500') : (koyu ? 'bg-white/20' : 'bg-slate-200')}`} />)}
  </span>
);

const KOYU_TEMALAR = new Set(['koyu', 'dark', 'deneme', 'deneme2', 'ay', 'ay2', 'geceorman', 'yagmur', 'gunbatimi', 'tilki2']);

// Beceri menüsü: etkinlik, mini oyun ve alt menüler tek listede, büyük emojili kartlar.
const SkillMenuScreen: React.FC<SkillMenuScreenProps> = ({ beceri, onBack, onSelect, activityStats, enabledActivities, theme }) => {
  const koyu = KOYU_TEMALAR.has(theme);
  const { settings, profile } = useAppContext();
  const tas = tasarimAl(settings.sahne);
  // Durum rozetleri (Hoca 2026-12-05: "kaldığı yer, tamamlanan etkinlik"): ◐ başladı · ✓ tamamladı · 📍 son çalışılan
  const profilId = profile.activeProfile?.id || 'misafir';
  const durumlar = React.useMemo(() => ogeDurumlari(profilId), [profilId]);
  const sonOge = React.useMemo(() => sonCalismaOku(profilId)?.oge, [profilId]);
  const hedefli = React.useMemo(() => hedefliOgeler(profilId), [profilId]);
  const isTr = getCurrentLanguage() === 'tr';
  const tumu = beceri.ogeler.filter((g) => !g.sadeceTr || isTr);
  // Zorluk düzeyi (Hoca D5): Mola Köşesi'nde gösterilmez; süzgeç yalnız menüde birden çok düzey varsa
  const duzeyli = beceri.id !== 'oyunOdasi';
  const varOlan = duzeyli ? new Set(tumu.map(ogeDuzeyi).filter(Boolean)) : new Set();
  const [suzgec, setSuzgecS] = React.useState<Duzey | 0>(suzgecOku);
  const setSuzgec = (d: Duzey | 0) => { setSuzgecS(d); try { sessionStorage.setItem(SUZGEC_ANAHTAR, String(d)); } catch { /* yok say */ } };
  const suzgecAcik = varOlan.size > 1;
  const etkinSuzgec = suzgecAcik ? suzgec : 0;
  const ogeler = etkinSuzgec ? tumu.filter((g) => ogeDuzeyi(g) === etkinSuzgec) : tumu;
  // Bölüm numarası süzgeçten bağımsız (okumanın 6. aşaması süzülünce de 6. kalır)
  const bolumNolari = new Map<string, number>();
  for (const g of tumu) if (g.bolum && !bolumNolari.has(g.bolum)) bolumNolari.set(g.bolum, bolumNolari.size + 1);

  return (
    <div className={`relative w-full h-full flex flex-col overflow-hidden ${tas ? '' : koyu ? 'bg-slate-900' : 'bg-gradient-to-b from-slate-50 via-white to-slate-100'}`}>
      <div className={`relative px-3 pt-3 pb-5 shadow-md rounded-b-[28px] ${tas ? tas.serit(beceri.renk) : `bg-gradient-to-r ${beceri.renk}`}`}>
        <div className="flex items-center gap-2 max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className={`p-2 rounded-full shadow active:scale-95 transition ${tas ? tas.geriDugme : 'bg-white/90 hover:bg-white'}`}
            aria-label={t('app.back', 'Geri')}
          >
            <ArrowLeftIcon className={`w-6 h-6 ${tas ? '' : 'text-slate-700'}`} />
          </button>
          <span className="text-4xl drop-shadow-sm" aria-hidden="true">{beceri.emoji}</span>
          <div className="min-w-0">
            <h1 className={`text-2xl sm-landscape:text-xl font-black leading-tight ${tas ? tas.seritYazi : 'text-white drop-shadow'}`}>{beceri.baslik}</h1>
            <p className={`text-sm sm-landscape:text-xs font-semibold truncate opacity-90 ${tas ? tas.seritYazi : 'text-white/90'}`}>{beceri.alt}</p>
          </div>
        </div>
        {suzgecAcik && (
          <div className="mt-2 sm-landscape:mt-1 flex flex-wrap items-center justify-center gap-1.5 max-w-4xl mx-auto" role="group" aria-label="Zorluk düzeyi">
            {([0, 1, 2, 3] as const).filter((d) => d === 0 || varOlan.has(d)).map((d) => (
              <button key={d} onClick={() => setSuzgec(d)} aria-pressed={etkinSuzgec === d}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 sm-landscape:py-0.5 text-[13px] font-black shadow-sm active:scale-95 ${etkinSuzgec === d ? 'bg-white text-slate-800' : tas ? `bg-white/50 ${tas.seritYazi}` : 'bg-white/30 text-white'}`}>
                {d > 0 && <span className="flex gap-0.5" aria-hidden="true">{[1, 2, 3].map((k) => <span key={k} className={`h-1.5 w-1.5 rounded-full ${k <= d ? 'bg-current' : 'bg-current opacity-25'}`} />)}</span>}
                {d === 0 ? 'Hepsi' : DUZEY_ADLARI[d]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 pt-4 pb-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-3 landscape:grid-cols-4 gap-3">
          {beceri.id === 'oyunOdasi' && <MolaSureKarti koyu={koyu && !tas} />}
          {ogeler.map((oge, i) => {
            // Bölüm başlığı (okuma aşamaları gibi): bölüm değişince satırı kaplayan numaralı başlık
            const yeniBolum = oge.bolum && oge.bolum !== ogeler[i - 1]?.bolum;
            const bolumNo = yeniBolum ? bolumNolari.get(oge.bolum!) : 0;
            const baslik = yeniBolum && (
              <div key={`b-${oge.bolum}`} className={`col-span-full flex items-center gap-2 ${i ? 'mt-2' : ''}`}>
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${beceri.renk} text-sm font-black text-white shadow`}>{bolumNo}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-base sm-landscape:text-sm font-black ${koyu && !tas ? 'text-white' : 'bg-white/85 text-slate-800'}`}>{oge.bolum}</span>
                <span className="h-px flex-1 bg-current opacity-20" />
              </div>
            );
            const kapali = (oge.tur === 'etkinlik' || oge.tur === 'harf') && !enabledActivities.has(String(oge.tip));
            const st = oge.tur === 'etkinlik' || oge.tur === 'harf' ? activityStats[String(oge.tip)] : undefined;
            const anahtar = ogeAnahtari(oge), d = durumlar.get(anahtar);
            const tamam = (st?.completions || 0) > 0 || !!d?.bitti, basladi = tamam || (st?.attempts || 0) > 0 || !!d;
            const son = sonOge === anahtar;
            return (
              <React.Fragment key={`${oge.tur}-${i}`}>
              {baslik}
              <button
                onClick={() => !kapali && onSelect(oge)}
                disabled={kapali}
                className={`relative flex flex-col items-center text-center p-3 pt-4 min-h-[148px] transition-all duration-200 ${
                  tas ? tas.kart(i, beceri.renk)
                  : koyu
                    ? 'rounded-3xl bg-white/10 border border-white/15 hover:bg-white/15'
                    : 'rounded-3xl bg-white border border-slate-200 shadow-[0_6px_16px_rgba(15,23,42,0.08)] hover:shadow-[0_10px_24px_rgba(15,23,42,0.14)]'
                } ${kapali ? 'opacity-40 cursor-not-allowed' : tas ? '' : 'hover:-translate-y-0.5 active:scale-95'}`}
              >
                <span className={`w-16 h-16 flex items-center justify-center text-4xl mb-2 ${tas ? tas.kartIkon(i, beceri.renk) : `rounded-2xl bg-gradient-to-br ${beceri.renk} shadow-inner`}`} aria-hidden="true">
                  {oge.emoji}
                </span>
                <span className={`text-sm font-black leading-tight ${tas ? tas.kartBaslik(i) : koyu ? 'text-white' : 'text-slate-800'}`}>{oge.baslik}</span>
                <span className={`mt-1 text-[11px] leading-snug line-clamp-2 ${tas ? tas.kartAlt(i) : koyu ? 'text-white/70' : 'text-slate-500'}`}>{oge.alt}</span>
                {basladi && (
                  <span className={`absolute top-2 right-2 flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-black shadow ${tamam ? 'bg-emerald-500 text-white' : 'bg-amber-100 text-amber-600'}`}
                    aria-label={tamam ? 'Tamamladı' : 'Başladı'} title={tamam ? 'Tamamladı' : 'Başladı'}>
                    {tamam ? '✓' : '◐'}
                  </span>
                )}
                {son && <span className="absolute top-1.5 left-2 text-lg drop-shadow" aria-label="Son çalışılan" title="Son çalışılan">📍</span>}
                {duzeyli && ogeDuzeyi(oge) && <DuzeyNoktalari d={ogeDuzeyi(oge)!} koyu={koyu && !tas} />}
                {hedefli.has(anahtar) && <span className={`absolute ${son ? 'top-8' : 'top-1.5'} left-2 text-lg drop-shadow`} aria-label="Hedef" title="Öğrencinin hedefi">🎯</span>}
              </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default React.memo(SkillMenuScreen);
