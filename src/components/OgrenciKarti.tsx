import React from 'react';
import { useAppContext } from '../contexts/AppContext.ts';
import { getAvatar } from './ProfileSelectionScreen.tsx';
import { sonCalismaOku, neZaman } from '../utils/sonCalisma.ts';

// Ana menünün başında öğrenci kartı (Gökhan Hoca, 2026-11-14): bir öğretmenin birçok öğrencisi var;
// adı, yaşı, seviyesi ve kaldığı yer görünür, öbür öğrencilere tek dokunuşla geçilir.
const OgrenciKarti: React.FC<{ onOgrenciler: () => void }> = ({ onOgrenciler }) => {
  const { profile } = useAppContext();
  const aktif = profile.activeProfile;
  if (!aktif) return null;
  const Avatar = getAvatar(aktif.avatar);
  const son = sonCalismaOku(aktif.id);
  const bilgi = [aktif.yas ? `${aktif.yas} yaş` : '', aktif.seviye || ''].filter(Boolean).join(' · ');
  const digerleri = profile.profiles.filter((p) => p.id !== aktif.id).slice(0, 4);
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
    </div>
  );
};

export default OgrenciKarti;
