
import React, { useEffect, useState } from 'react';
import { Profile } from '../types';
import RobotAvatarIcon from './icons/avatars/RobotAvatarIcon.tsx';
import CatAvatarIcon from './icons/avatars/CatAvatarIcon.tsx';
import DogAvatarIcon from './icons/avatars/DogAvatarIcon.tsx';
import BearIcon from './icons/avatars/BearIcon.tsx';
import BunnyIcon from './icons/avatars/BunnyIcon.tsx';
import CatIcon from './icons/avatars/CatIcon.tsx';
import DogIcon from './icons/avatars/DogIcon.tsx';
import FoxIcon from './icons/avatars/FoxIcon.tsx';
import PandaIcon from './icons/avatars/PandaIcon.tsx';
import ArrowLeftIcon from './icons/ArrowLeftIcon.tsx';
import { useAppContext } from '../contexts/AppContext.ts';
import YedekPenceresi from './ogrenci/YedekPenceresi.tsx';
import HesapPenceresi, { useHesap } from './ogrenci/HesapPenceresi.tsx';
import { hesapAcik } from '../services/hesapAyar.ts';

// Öğrenciler (Gökhan Hoca, 2026-11-14): adın yanında yaş ve seviye; var olan öğrenci de düzenlenir.
export type ProfilEk = Pick<Profile, 'yas' | 'seviye' | 'cizim'>;

interface ProfileSelectionScreenProps {
  profiles: Profile[];
  onSelectProfile: (profile: Profile) => void;
  onCreateProfile: (name: string, avatar: string, ek?: ProfilEk) => void;
  onUpdateProfile?: (id: string, degisen: Partial<Profile>) => void;
  onDeleteProfile?: (id: string) => void;
  onBack: () => void;
  acikForm?: string; // bu öğrencinin düzenleme formuyla aç (Öğrenci Profili > Düzenle)
}

const avatars: { [key: string]: React.FC<any> } = {
  robot: RobotAvatarIcon,
  cat: CatAvatarIcon,
  dog: DogAvatarIcon,
  bear: BearIcon,
  bunny: BunnyIcon,
  kitty: CatIcon,
  doggy: DogIcon,
  fox: FoxIcon,
  panda: PandaIcon,
};

export const getAvatar = (avatarKey: string) => {
    return avatars[avatarKey] || RobotAvatarIcon; // Default to RobotAvatarIcon if not found
};

const SEVIYELER = ['Okul öncesi', 'Başlangıç', 'Orta', 'İleri'];

// Öğrenci silme onayı (Gökhan Hoca, 2026-12-05). Geri alınamaz: düğme 2 saniye basılı tutulunca siler.
const SilmeOnayi: React.FC<{ ad: string; onVazgec: () => void; onSil: () => void }> = ({ ad, onVazgec, onSil }) => {
    const [yuzde, setYuzde] = useState(0);
    const zaman = React.useRef<number | null>(null);
    const birak = () => { if (zaman.current) cancelAnimationFrame(zaman.current); zaman.current = null; setYuzde(0); };
    const bas = () => {
        const t0 = performance.now();
        const adim = (t: number) => {
            const y = Math.min(100, ((t - t0) / 2000) * 100);
            setYuzde(y);
            if (y >= 100) { zaman.current = null; onSil(); return; }
            zaman.current = requestAnimationFrame(adim);
        };
        zaman.current = requestAnimationFrame(adim);
    };
    React.useEffect(() => birak, []);
    return (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-5 flex flex-col gap-3 text-center">
                <div className="text-4xl" aria-hidden="true">🗑️</div>
                <h3 className="text-xl font-black text-slate-800">{ad} silinsin mi?</h3>
                <p className="text-sm text-slate-600">Öğrencinin tüm kayıtları (raporlar, ilerleme, program, ödüller) bu cihazdan silinir. <b>Geri alınamaz.</b></p>
                <button
                    onPointerDown={bas} onPointerUp={birak} onPointerLeave={birak} onPointerCancel={birak}
                    onContextMenu={(e) => e.preventDefault()}
                    className="relative overflow-hidden w-full py-3 rounded-2xl bg-rose-100 text-rose-700 font-black select-none touch-none"
                >
                    <span className="absolute inset-y-0 left-0 bg-rose-500/40" style={{ width: `${yuzde}%` }} />
                    <span className="relative">Silmek için basılı tutun</span>
                </button>
                <button onClick={onVazgec} className="w-full py-3 rounded-2xl bg-slate-200 text-slate-700 font-bold active:scale-95">Vazgeç</button>
            </div>
        </div>
    );
};
const YASLAR = Array.from({ length: 17 }, (_, i) => i + 2);

const ProfileSelectionScreen: React.FC<ProfileSelectionScreenProps> = ({ profiles, onSelectProfile, onCreateProfile, onUpdateProfile, onDeleteProfile, onBack, acikForm }) => {
    const [form, setForm] = useState<null | { id?: string }>(null);
    const [newName, setNewName] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState('robot');
    const [yas, setYas] = useState<number | ''>('');
    const [seviye, setSeviye] = useState('');
    const [cizim, setCizim] = useState<NonNullable<Profile['cizim']>>('normal');
    const [silinecek, setSilinecek] = useState<Profile | null>(null);
    const [yedekKip, setYedekKip] = useState<null | 'disa' | 'ice'>(null);
    const [hesapAcikPencere, setHesapAcikPencere] = useState(false);
    const hesap = useHesap();
    const { settings } = useAppContext();
    const isThemed = settings.theme !== 'simple';

    const ac = (p?: Profile) => {
        setNewName(p?.name || ''); setSelectedAvatar(p?.avatar || 'robot'); setYas(p?.yas ?? ''); setSeviye(p?.seviye || ''); setCizim(p?.cizim || 'normal');
        setForm({ id: p?.id });
    };
    // Öğrenci Profili > Düzenle: form açık başlar; kapanınca (iptal/kaydet) geri dönülür
    useEffect(() => { const p = acikForm && profiles.find((x) => x.id === acikForm); if (p) ac(p); }, []); // eslint-disable-line react-hooks/exhaustive-deps
    const formuKapat = () => { setForm(null); if (acikForm) onBack(); };

    const handleSave = () => {
        if (!newName.trim() || !form) return;
        const ek: ProfilEk = { yas: yas === '' ? undefined : yas, seviye: seviye || undefined, cizim };
        if (form.id && onUpdateProfile) onUpdateProfile(form.id, { name: newName.trim(), avatar: selectedAvatar, ...ek });
        else onCreateProfile(newName.trim(), selectedAvatar, ek);
        formuKapat();
    };

    const ProfileCard: React.FC<{ profile: Profile }> = ({ profile }) => {
        const Avatar = getAvatar(profile.avatar);
        const bilgi = [profile.yas ? `${profile.yas} yaş` : '', profile.seviye || ''].filter(Boolean).join(' · ');
        return (
            <div className="relative">
                <button
                    onClick={() => onSelectProfile(profile)}
                    className="w-full flex flex-col items-center justify-center gap-2 p-4 bg-white/70 backdrop-blur-md rounded-2xl shadow-lg transition-transform transform hover:scale-105"
                >
                    <div className="w-24 h-24 bg-sky-100 rounded-full flex items-center justify-center">
                        <Avatar className="w-20 h-20 text-sky-600"/>
                    </div>
                    <h3 className={`text-xl font-bold ${isThemed ? 'text-white text-shadow-soft' : 'text-slate-700'} truncate max-w-full`}>{profile.name}</h3>
                    {bilgi && <span className="text-xs font-bold text-slate-500">{bilgi}</span>}
                </button>
                {onUpdateProfile && (
                    <button onClick={() => ac(profile)} className="absolute top-2 right-2 w-9 h-9 rounded-full bg-white shadow flex items-center justify-center active:scale-95" aria-label={`${profile.name} düzenle`}>✏️</button>
                )}
            </div>
        )
    };

    if (form) {
        return (
            <div className="flex flex-col items-center justify-center h-full max-w-md mx-auto p-4 animate-fade-in overflow-y-auto">
                <h2 className={`text-3xl font-bold ${isThemed ? 'text-white text-shadow-soft' : 'text-slate-700'} mb-6`}>{form.id ? 'Öğrenciyi Düzenle' : 'Yeni Öğrenci'}</h2>
                <div className="w-full bg-white/80 p-6 rounded-2xl shadow-xl space-y-4">
                    <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Çocuğun adı"
                        maxLength={15}
                        className="w-full p-3 text-lg border-2 border-slate-300 rounded-lg focus:ring-4 focus:ring-sky-300 focus:border-sky-500 outline-none"
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1 text-sm font-bold text-slate-600">Yaş
                            <select value={yas} onChange={(e) => setYas(e.target.value ? Number(e.target.value) : '')} className="p-3 text-lg border-2 border-slate-300 rounded-lg bg-white">
                                <option value="">—</option>
                                {YASLAR.map((y) => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </label>
                        <label className="flex flex-col gap-1 text-sm font-bold text-slate-600">Seviye
                            <select value={seviye} onChange={(e) => setSeviye(e.target.value)} className="p-3 text-lg border-2 border-slate-300 rounded-lg bg-white">
                                <option value="">—</option>
                                {SEVIYELER.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </label>
                    </div>
                    <div className="flex flex-col gap-1 text-sm font-bold text-slate-600">
                        <span>Harf çizerken kabul</span>
                        <div className="grid grid-cols-3 gap-2">
                            {([['kolay', 'Kolay', 'İnce motor güçlüğü'], ['normal', 'Normal', 'Önerilen'], ['titiz', 'Titiz', 'Düzgün çizmeli']] as const).map(([id, ad, alt]) => (
                                <button key={id} type="button" onClick={() => setCizim(id)}
                                    className={`rounded-lg border-2 px-1 py-2 leading-tight ${cizim === id ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-300 bg-white text-slate-600'}`}>
                                    <span className="block text-base font-black">{ad}</span>
                                    <span className="block text-[10px] font-bold opacity-80">{alt}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        {Object.keys(avatars).map(avatarKey => {
                            const AvatarIcon = avatars[avatarKey];
                            return (
                                <button
                                    key={avatarKey}
                                    onClick={() => setSelectedAvatar(avatarKey)}
                                    className={`p-2 rounded-xl transition-all ${selectedAvatar === avatarKey ? 'bg-sky-200 ring-4 ring-sky-400' : 'bg-slate-100 hover:bg-slate-200'}`}
                                >
                                    <AvatarIcon className="w-16 h-16 text-sky-700"/>
                                </button>
                            );
                        })}
                    </div>
                    <div className="flex gap-4 mt-4">
                         <button
                            onClick={formuKapat}
                            className="flex-1 bg-slate-400 text-white font-bold py-3 rounded-lg shadow-md hover:bg-slate-500 transition-colors"
                        >
                            İptal
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!newName.trim()}
                            className="flex-1 bg-green-500 text-white font-bold py-3 rounded-lg shadow-md hover:bg-green-600 disabled:bg-slate-300 transition-colors"
                        >
                            {form.id ? 'Kaydet' : 'Oluştur'}
                        </button>
                    </div>
                    {form.id && onDeleteProfile && (
                        <button
                            onClick={() => setSilinecek(profiles.find(p => p.id === form.id) || null)}
                            className="w-full mt-2 py-2.5 rounded-lg border-2 border-rose-300 text-rose-600 font-bold hover:bg-rose-50 active:scale-95 transition"
                        >
                            🗑️ Öğrenciyi Sil
                        </button>
                    )}
                </div>
                {silinecek && onDeleteProfile && (
                    <SilmeOnayi
                        ad={silinecek.name}
                        onVazgec={() => setSilinecek(null)}
                        onSil={() => { onDeleteProfile(silinecek.id); setSilinecek(null); setForm(null); if (acikForm) onBack(); }}
                    />
                )}
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-start h-full max-w-2xl mx-auto p-4 animate-fade-in">
             <div className="w-full flex items-center mb-8 relative">
                <button
                    onClick={onBack}
                    className="absolute left-0 p-2 rounded-full bg-white/50 hover:bg-white/80 transition-colors"
                    aria-label="Geri dön"
                >
                    <ArrowLeftIcon className="w-8 h-8 text-slate-700" />
                </button>
                <h1 className={`flex-1 text-center text-3xl sm:text-4xl font-black ${isThemed ? 'text-white text-shadow-soft' : 'text-slate-700'}`}>
                    Öğrenci Profilleri
                </h1>
            </div>

            <div className="w-full flex-grow overflow-y-auto">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {profiles.map(p => <ProfileCard key={p.id} profile={p} />)}
                     <button
                        onClick={() => ac()}
                        className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-100/70 border-4 border-dashed border-slate-300 rounded-2xl shadow-inner text-slate-500 hover:bg-white/70 hover:border-sky-400 hover:text-sky-600 transition-colors"
                    >
                        <div className="w-24 h-24 rounded-full flex items-center justify-center">
                           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-16 h-16">
                             <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                           </svg>
                        </div>
                        <h3 className="text-xl font-bold">Öğrenci Ekle</h3>
                    </button>
                </div>
                {/* Başka cihaza aktarma (2026-12-07, öğretmenlerin en çok sorduğu): sunucusuz, dosyayla */}
                <div className="mt-5 flex flex-wrap justify-center gap-2 pb-2">
                    {profiles.length > 0 && <button onClick={() => setYedekKip('disa')} className="rounded-2xl bg-white/90 px-4 py-2.5 font-black text-sky-700 shadow active:scale-95">📦 Başka cihaza aktar / yedekle</button>}
                    <button onClick={() => setYedekKip('ice')} className="rounded-2xl bg-white/90 px-4 py-2.5 font-black text-slate-700 shadow active:scale-95">📥 Yedekten yükle</button>
                    {/* Kurum hesabı (isteğe bağlı, services/hesap.ts); Firebase ayarı girilmeden görünmez */}
                    {hesapAcik() && <button onClick={() => setHesapAcikPencere(true)} className="rounded-2xl bg-white/90 px-4 py-2.5 font-black text-indigo-700 shadow active:scale-95">{hesap.oturum ? `☁️ ${hesap.oturum.email}` : '☁️ Kurum hesabı (isteğe bağlı)'}</button>}
                </div>
            </div>
            {hesapAcikPencere && <HesapPenceresi onKapat={() => setHesapAcikPencere(false)} />}
            {yedekKip && <YedekPenceresi kip={yedekKip} profiller={profiles} onKapat={() => setYedekKip(null)} />}
        </div>
    );
};

export default ProfileSelectionScreen;
