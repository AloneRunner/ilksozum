import React, { useEffect, useState } from 'react';
import { lazyGuvenli as lazy } from '../utils/lazyGuvenli.ts';
import { odulOku } from '../utils/oduller.ts';
import { etkinHedefler } from '../utils/hedefler.ts';
import { bugununProgrami, bitenleriOku } from '../utils/ogretmenProgrami.ts';
const OdulPanosu = lazy(() => import('./ogrenci/OdulPanosu.tsx'));
import { useAppContext } from '../contexts/AppContext.ts';
import { getAvatar } from './ProfileSelectionScreen.tsx';
import { sonCalismaOku, neZaman } from '../utils/sonCalisma.ts';
import { ALL_SUB_ACHIEVEMENTS } from '../constants.ts';
import { ayarOku, bugun, oturumKur } from '../program/motor.ts';
import { ogeBul } from '../data/beceriMenu.ts';

// Bugünün planı (Hoca'nın "Ali'nin bugünü" tasarımı): Program Modu'nun beceri kulvarlı sürümü seçiliyse,
// o günün oturumu (güne ve öğrenciye göre sabit) kartın altında görünür; "ile başla" Program Modu'nu açar.
const ADLAR = new Map(ALL_SUB_ACHIEVEMENTS.map((s) => [String(s.id), s.name]));
const ROL: Record<string, string> = { isinma: 'Tekrar', yeni: 'Yeni', pekistirme: 'Pekiştirme', yerlestirme: 'Tanıma' };
const yeniProgramMi = () => { try { return localStorage.getItem('programSurumu') === 'yeni'; } catch { return false; } };

// Ana menünün başında öğrenci kartı (Gökhan Hoca, 2026-11-14): bir öğretmenin birçok öğrencisi var;
// adı, yaşı, seviyesi ve kaldığı yer görünür, öbür öğrencilere tek dokunuşla geçilir.
const OgrenciKarti: React.FC<{ onOgrenciler: () => void; onProgram?: () => void; onDevam?: (beceri: string, oge: string) => void; onGorselProgram?: () => void }> = ({ onOgrenciler, onProgram, onDevam, onGorselProgram }) => {
  const { profile } = useAppContext();
  const aktif = profile.activeProfile;
  // Ödül panosu (çocuk görünümü, kilitsiz): yıldız ya da ödül listesi varsa kartta ⭐ n
  const [pano, setPano] = useState(false);
  const [odul, setOdul] = useState(() => (aktif ? odulOku(aktif.id) : null));
  useEffect(() => {
    if (!aktif) return;
    setOdul(odulOku(aktif.id));
    const yenile = () => setOdul(odulOku(aktif.id));
    window.addEventListener('odul-degisti', yenile);
    return () => window.removeEventListener('odul-degisti', yenile);
  }, [aktif?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!aktif) return null;
  const hedef = etkinHedefler(aktif.id)[0];
  // Öğretmen programı (Paket C): bugün için hazırlandıysa kartta görünür; Program Modu ayrı kalır (Kaan kullanıyor)
  const ogretmenProg = onGorselProgram ? bugununProgrami(aktif.id) : [];
  const bitenler = ogretmenProg.length ? bitenleriOku(aktif.id) : [];
  const Avatar = getAvatar(aktif.avatar);
  const son = sonCalismaOku(aktif.id);
  const bilgi = [aktif.yas ? `${aktif.yas} yaş` : '', aktif.seviye || ''].filter(Boolean).join(' · ');
  const digerleri = profile.profiles.filter((p) => p.id !== aktif.id).slice(0, 4);
  const plan = (() => {
    if (!onProgram || !yeniProgramMi()) return null;
    try { const ayar = ayarOku(aktif.id); return { bitti: ayar.sonOturum === bugun(), ogeler: oturumKur(profile.activityStats, ayar, aktif.id).slice(0, 4) }; } catch { return null; }
  })();
  return (
    <div className="w-full rounded-3xl bg-white/90 border border-white p-3 shadow-[0_6px_16px_rgba(15,23,42,0.10)]">
      <div className="flex items-center gap-3">
        <button onClick={onOgrenciler} className="shrink-0 w-16 h-16 rounded-full bg-sky-100 flex items-center justify-center active:scale-95" aria-label="Öğrenciler">
          <Avatar className="w-14 h-14 text-sky-600" />
        </button>
        <div className="flex-1 min-w-0 text-left">
          <div className="text-lg font-black text-slate-800 truncate">{aktif.name}</div>
          {bilgi && <div className="text-xs font-bold text-slate-500 truncate">{bilgi}</div>}
          <div className="text-xs text-slate-600 line-clamp-2 leading-snug">
            {son ? <>📍 Kaldığı yer: <b>{son.ad}</b> · {neZaman(son.t)}</> : 'Henüz çalışma yok'}
          </div>
          {hedef && <div className="truncate text-xs font-bold text-slate-600">🎯 Hedef: {hedef.metin}</div>}
          <div className="mt-1 flex flex-wrap gap-1.5">
            {son && son.oge && son.beceri && onDevam && ogeBul(son.oge, son.beceri) && (
              <button onClick={() => onDevam(son.beceri!, son.oge!)} className="rounded-full bg-sky-500 px-3 py-1 text-xs font-black text-white shadow active:scale-95" aria-label={`${son.ad} ile devam et`}>▶ Devam et</button>
            )}
            {odul && (odul.yildiz > 0 || odul.liste.length > 0) && (
              <button onClick={() => setPano(true)} className="rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-amber-950 shadow active:scale-95" aria-label={`${odul.yildiz} yıldız, ödül panosu`}>⭐ {odul.yildiz}</button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {digerleri.map((p) => {
            const A = getAvatar(p.avatar);
            return (
              <button key={p.id} onClick={() => profile.handleSelectProfile(p)} className="flex flex-col items-center w-12 active:scale-95" aria-label={`${p.name} öğrencisine geç`}>
                <span className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center"><A className="w-8 h-8 text-slate-500" /></span>
                <span className="text-[10px] font-bold text-slate-500 truncate w-full text-center">{p.name}</span>
              </button>
            );
          })}
          <button onClick={onOgrenciler} className="flex flex-col items-center w-14 active:scale-95" aria-label="Öğrenci profili">
            <span className="w-10 h-10 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center text-lg text-slate-400">👤</span>
            <span className="text-[10px] font-bold text-slate-500 leading-tight text-center">Öğrenci Profili</span>
          </button>
        </div>
      </div>
      {pano && <React.Suspense fallback={null}><OdulPanosu ogr={aktif} onKapat={() => setPano(false)} /></React.Suspense>}
      {ogretmenProg.length > 0 && (
        <div className="mt-2 border-t border-slate-100 pt-2">
          <div className="text-[11px] font-black text-slate-500 mb-1">🗓️ Bugünün Programı · {bitenler.filter((b) => ogretmenProg.some((o) => o.id === b)).length}/{ogretmenProg.length}</div>
          <div className="flex flex-wrap gap-1.5">
            {ogretmenProg.slice(0, 6).map((o) => (
              <span key={o.id} className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${bitenler.includes(o.id) ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{bitenler.includes(o.id) ? '✓' : o.emoji} {o.ad}</span>
            ))}
            {ogretmenProg.length > 6 && <span className="px-1 text-[11px] font-bold text-slate-400">+{ogretmenProg.length - 6}</span>}
          </div>
          <button onClick={onGorselProgram} className="mt-2 w-full rounded-2xl bg-sky-500 py-2 text-sm font-black text-white shadow active:scale-95">▶ Bugünün Programı</button>
        </div>
      )}
      {plan && plan.ogeler.length > 0 && (
        <div className="mt-2 border-t border-slate-100 pt-2">
          <div className="text-[11px] font-black text-slate-500 mb-1">{plan.bitti ? "✅ Bugünkü oturum bitti. İsterseniz bir daha çalışın:" : `📅 ${aktif.name} için bugün`}</div>
          <div className="flex flex-wrap gap-1.5">
            {plan.ogeler.map((o, i) => (
              <span key={String(o.id)} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">{i + 1}. {ADLAR.get(String(o.id)) || String(o.id)} <span className="text-slate-400">· {ROL[o.rol] || o.rol}</span></span>
            ))}
          </div>
          <button onClick={onProgram} className="mt-2 w-full rounded-2xl bg-emerald-500 py-2 text-sm font-black text-white shadow active:scale-95">▶ {aktif.name} ile başla</button>
        </div>
      )}
    </div>
  );
};

export default OgrenciKarti;
