import { kutlamaDuzeyi } from '../../utils/duyusal.ts';
import React, { useEffect, useMemo, useState } from 'react';
import { seviyeKilitAnahtari } from '../../utils/seviyeKilit.ts';
import ArrowLeftIcon from '../icons/ArrowLeftIcon.tsx';
import KonusanAgiz from '../agiz/KonusanAgiz.tsx';
import { speak, playEffect, getMutedState } from '../../services/speechService.ts';
import { sonCalismaYaz } from '../../utils/sonCalisma.ts';
import { acikEtkinlik, etkinlikBitti } from '../../utils/raporKayit.ts';

/** Öğrenci kartındaki "kaldığı yer" için: oyun ya da aşama açılınca adı yazılır (menüden açıldıysa menü öğesi zaten yazıldı) */
const SonKayit: React.FC<{ ad: string }> = ({ ad }) => { useEffect(() => { if (!acikEtkinlik()) sonCalismaYaz(ad); }, [ad]); return null; };

// Ortak oyun kiti (Kaan, 2026-10-08: "mini oyunları baştan, çok daha kaliteli, çocuklara yönelik").
// Kurallar: puan, süre, can yok; başarısızlık ekranı yok; yazı okumadan oynanır (yönerge sesli);
// zorluk menüsü yok, oyun kolay başlar ve çocuk başardıkça kendiliğinden zorlaşır.

export const OYUN_STILI = `
@keyframes ok-konfeti { 0% { transform: translate(0,0) rotate(0); opacity: 1 } 100% { transform: translate(var(--dx), var(--dy)) rotate(var(--r)); opacity: 0 } }
@keyframes ok-yildiz { 0% { transform: scale(0) rotate(-30deg) } 60% { transform: scale(1.25) rotate(8deg) } 100% { transform: scale(1) rotate(0) } }
@keyframes ok-sallan { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-8px) } 75% { transform: translateX(8px) } }
@keyframes ok-zipla { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
.ok-sallan { animation: ok-sallan .35s ease-in-out 2 }
@keyframes ok-yuz { 0%,100% { transform: translateX(-7%) } 50% { transform: translateX(7%) } }
@keyframes ok-sur { 0% { transform: translateX(0) } 15% { transform: translateX(-3%) } 100% { transform: translateX(130%) } }
@keyframes ok-uc { 0% { transform: translateY(0) } 100% { transform: translateY(-140%) } }
@keyframes ok-ruzgar { 0%,100% { transform: rotate(-3deg) } 50% { transform: rotate(3deg) } }
@keyframes ok-don { to { transform: rotate(360deg) } }
@keyframes ok-ucus { 0% { transform: translate(-30%, 0) } 50% { transform: translate(160%, -25%) } 100% { transform: translate(360%, 10%) } }
@keyframes ok-kelebek { 0% { transform: translate(0,0) } 25% { transform: translate(120%,-80%) } 50% { transform: translate(260%,-20%) } 75% { transform: translate(140%,60%) } 100% { transform: translate(0,0) } }
@keyframes ok-kabarcik { 0% { transform: translateY(0); opacity: 0 } 20% { opacity: 1 } 100% { transform: translateY(-260%); opacity: 0 } }
.ok-zipla { animation: ok-zipla .9s ease-in-out infinite }
`;

/** Kısa neşeli müzik (Web Audio; ses dosyası yok). Sessiz ayarına uyar. */
export const neseliMelodi = () => {
  if (getMutedState()) return;
  try {
    const AC = (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
    const ac = new AC();
    const notalar = [523, 659, 784, 1047, 784, 880, 1047, 1319];
    notalar.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.17;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.32);
    });
    setTimeout(() => ac.close(), 2200);
  } catch { /* ses yok */ }
};

/** Bütün oyunlarda aynı çerçeve: geri, başlık, ilerleme noktaları, Gökçe ve yönerge balonu. */
export const OyunCercevesi: React.FC<{
  baslik: string; emoji: string; onBack: () => void;
  adim?: number; toplamAdim?: number;
  yonerge?: string; // Gökçe'nin balonu; yüze dokununca tekrar söylenir
  children: React.ReactNode;
}> = ({ baslik, emoji, onBack, adim, toplamAdim, yonerge, children }) => (
  <div className="relative flex flex-col h-full w-full overflow-hidden bg-gradient-to-b from-sky-100 via-white to-emerald-50">
    <style>{OYUN_STILI}</style>
    <SonKayit ad={baslik} />
    {/* yatay telefonda geri, soru ve noktalar tek satır (2026-12-03: başlık ekranın üçte birini kaplıyor, görseller küçülüyordu) */}
    <div className="shrink-0 flex flex-col sm-landscape:flex-row sm-landscape:items-center sm-landscape:gap-2 sm-landscape:w-full sm-landscape:max-w-4xl sm-landscape:mx-auto sm-landscape:px-3 sm-landscape:py-1">
    <header className="flex items-center gap-2 px-3 pt-3 pb-1 shrink-0 z-10 w-full max-w-3xl mx-auto sm-landscape:contents">
      <button onClick={onBack} className="w-12 h-12 sm-landscape:w-11 sm-landscape:h-11 shrink-0 sm-landscape:order-1 rounded-full bg-white shadow-md flex items-center justify-center active:scale-95" aria-label="Geri dön">
        <ArrowLeftIcon className="w-7 h-7 text-slate-700" />
      </button>
      <h1 className={`flex-1 text-xl font-black text-slate-800 truncate sm-landscape:order-2 ${yonerge ? 'sm-landscape:hidden' : ''}`}>{emoji} {baslik}</h1>
      {toplamAdim ? (
        <div className="flex gap-1.5 sm-landscape:order-3 sm-landscape:shrink-0" aria-label={`${adim} / ${toplamAdim}`}>
          {Array.from({ length: toplamAdim }, (_, i) => (
            <span key={i} className={`w-3 h-3 sm-landscape:w-2.5 sm-landscape:h-2.5 rounded-full ${i < (adim ?? 0) ? 'bg-amber-400' : 'bg-slate-200'}`} />
          ))}
        </div>
      ) : null}
    </header>
    {yonerge && (
      <button onClick={() => speak(yonerge)} className="mx-3 mb-1 flex items-center gap-2 text-left shrink-0 z-10 w-full max-w-3xl self-center px-3 sm-landscape:order-2 sm-landscape:mx-0 sm-landscape:mb-0 sm-landscape:px-0 sm-landscape:w-auto sm-landscape:min-w-0 sm-landscape:flex-1" aria-label="Yönergeyi tekrar dinle">
        <KonusanAgiz className="w-14 h-14 sm-landscape:w-11 sm-landscape:h-11 shrink-0 drop-shadow" />
        <span className="relative bg-white rounded-2xl px-3 py-2 shadow text-base font-bold text-slate-700 leading-snug">{yonerge} <span aria-hidden className="ml-1 opacity-70">🔊</span></span>
      </button>
    )}
    </div>
    {/* geniş ekranda (web, tablet yatay) oyun ortada ve makul genişlikte kalsın */}
    <main className="relative flex-1 min-h-0 w-full max-w-3xl sm-landscape:max-w-4xl mx-auto">{children}</main>
  </div>
);

/** Başarı kutlaması: konfeti + büyük yıldız; süre dolunca onBitti. */
export const Kutlama: React.FC<{ acik: boolean; yazi?: string; onBitti?: () => void; sure?: number; alt?: boolean }> = ({ acik, yazi = 'Aferin!', onBitti, sure = 1700, alt }) => {
  const parcalar = useMemo(() => Array.from({ length: 34 }, (_, i) => ({
    renk: ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'][i % 6],
    dx: `${(Math.random() - 0.5) * 520}px`, dy: `${-120 - Math.random() * 360}px`, r: `${Math.random() * 720 - 360}deg`,
    gecikme: Math.random() * 0.15, boy: 8 + Math.random() * 8,
  })), [acik]); // eslint-disable-line react-hooks/exhaustive-deps
  const duzey = kutlamaDuzeyi(); // Duyusal hassasiyet: sade = konfetisiz, kapalı = görüntü ve ses yok (akış aynı)
  useEffect(() => {
    if (!acik) return;
    if (duzey !== 'kapali') playEffect('correct');
    const z = setTimeout(() => onBitti?.(), duzey === 'kapali' ? Math.min(sure, 700) : sure);
    return () => clearTimeout(z);
  }, [acik]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!acik || duzey === 'kapali') return null;
  return (
    <div className={`absolute inset-0 z-40 flex justify-center pointer-events-none ${alt ? 'items-end pb-[12%]' : 'items-center'}`}>
      <div className="absolute left-1/2 top-1/2">
        {duzey === 'acik' && parcalar.map((p, i) => (
          <span key={i} className="absolute rounded-sm" style={{
            width: p.boy, height: p.boy * 0.6, background: p.renk,
            ['--dx' as string]: p.dx, ['--dy' as string]: p.dy, ['--r' as string]: p.r,
            animation: `ok-konfeti 1.3s ${p.gecikme}s cubic-bezier(.2,.7,.4,1) forwards`,
          } as React.CSSProperties} />
        ))}
      </div>
      <div className="flex flex-col items-center" style={{ animation: 'ok-yildiz .55s ease-out both' }}>
        <span className="text-8xl drop-shadow-lg">⭐</span>
        <span className="mt-1 px-5 py-2 rounded-full bg-white/95 shadow-lg text-3xl font-black text-amber-500">{yazi}</span>
      </div>
    </div>
  );
};

/** Oturum sonu: büyük kutlama + "Tekrar" / "Bitti". */
export const OyunSonu: React.FC<{ onTekrar: () => void; onBack: () => void }> = ({ onTekrar, onBack }) => {
  useEffect(() => { etkinlikBitti(); speak('Tebrikler, oyunu bitirdin!'); }, []);
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 bg-white/80 backdrop-blur-sm">
      <span className="text-8xl ok-zipla">🏆</span>
      <span className="text-3xl font-black text-slate-800">Harika oynadın!</span>
      <div className="flex gap-3">
        <button onClick={onTekrar} className="px-6 py-4 rounded-3xl bg-emerald-500 text-white text-2xl font-black shadow-lg active:scale-95">🔁 Tekrar</button>
        <button onClick={onBack} className="px-6 py-4 rounded-3xl bg-white text-slate-700 text-2xl font-black shadow-lg active:scale-95">🏠 Çık</button>
      </div>
    </div>
  );
};

/**
 * Kendiliğinden ayarlanan zorluk: 2 başarı üst üste → bir seviye zor; zorlanınca (yardım gerekince) bir seviye kolay.
 * Profil başına saklanır; çocuk ertesi gün kaldığı yerden başlar.
 */
export const useSeviye = (oyun: string, maks: number) => {
  const profil = (() => { try { return JSON.parse(localStorage.getItem('activeProfileId_v1') || 'null') || 'misafir'; } catch { return 'misafir'; } })();
  const anahtar = `oyun_seviye_${oyun}_${profil}`;
  // Öğretmen Öğrenci Profili'nden sabitleyebilir (Hoca D5): kilit = seviye + 1, yoksa otomatik
  const kilit = (() => { try { return Number(localStorage.getItem(seviyeKilitAnahtari(oyun, profil))) || 0; } catch { return 0; } })();
  const [seviye, setSeviye] = useState<number>(() => {
    try { localStorage.setItem(`oyun_seviyeMaks_${oyun}`, String(maks)); } catch { /* yok say */ }
    if (kilit) return Math.min(maks, kilit - 1);
    try { return Math.min(maks, Number(localStorage.getItem(anahtar)) || 0); } catch { return 0; }
  });
  const [seri, setSeri] = useState(0);
  const kaydet = (s: number) => { setSeviye(s); try { localStorage.setItem(anahtar, String(s)); } catch { /* yok say */ } };
  const basari = () => { if (kilit) return; const y = seri + 1; if (y >= 2 && seviye < maks) { kaydet(seviye + 1); setSeri(0); } else setSeri(y); };
  const zorlandi = () => { if (kilit) return; setSeri(0); if (seviye > 0) kaydet(seviye - 1); };
  return { seviye, basari, zorlandi };
};
