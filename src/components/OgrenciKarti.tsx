import React from 'react';
import { useAppContext } from '../contexts/AppContext.ts';
import { getAvatar } from './ProfileSelectionScreen.tsx';
import { sonCalismaOku, neZaman } from '../utils/sonCalisma.ts';
import { ALL_SUB_ACHIEVEMENTS } from '../constants.ts';
import { ayarOku, bugun, oturumKur } from '../program/motor.ts';

// Bugünün planı (Hoca'nın "Ali'nin bugünü" tasarımı): Program Modu'nun beceri kulvarlı sürümü seçiliyse,
// o günün oturumu (güne ve öğrenciye göre sabit) kartın altında görünür; "ile başla" Program Modu'nu açar.
const ADLAR = new Map(ALL_SUB_ACHIEVEMENTS.map((s) => [String(s.id), s.name]));
const ROL: Record<string, string> = { isinma: 'Tekrar', yeni: 'Yeni', pekistirme: 'Pekiştirme', yerlestirme: 'Tanıma' };
const yeniProgramMi = () => { try { return localStorage.getItem('programSurumu') === 'yeni'; } catch { return false; } };

// Ana menünün başında öğrenci kartı (Gökhan Hoca, 2026-11-14): bir öğretmenin birçok öğrencisi var;
// adı, yaşı, seviyesi ve kaldığı yer görünür, öbür öğrencilere tek dokunuşla geçilir.
const OgrenciKarti: React.FC<{ onOgrenciler: () => void; onProgram?: () => void }> = ({ onOgrenciler, onProgram }) => {
  const { profile } = useAppContext();
  const aktif = profile.activeProfile;
  if (!aktif) return null;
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
          <button onClick={onOgrenciler} className="flex flex-col items-center w-12 active:scale-95" aria-label="Öğrencileri yönet">
            <span className="w-10 h-10 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center text-xl text-slate-400">+</span>
            <span className="text-[10px] font-bold text-slate-500">Öğrenci</span>
          </button>
        </div>
      </div>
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
