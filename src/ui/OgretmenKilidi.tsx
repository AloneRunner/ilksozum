import React, { useEffect, useRef, useState } from 'react';

// Öğretmen modu / öğrenci modu (Gökhan Hoca, 2026-12-05): "Öğrenci yanlışlıkla raporları, ayarları ve öğrenci
// bilgilerini değiştirmemeli." Yetişkin alanına (Ayarlar, Raporlar, Öğrenciler, Etkinlik Yönetimi...) girerken
// sorulur. Şifre konmamışsa iki basamaklı toplama; konmuşsa 4 haneli şifre. Uygulama içi pencere (window.prompt yok).
// Etkinlikler, İfade Kartları ve öğrenci kartından öğrenci değiştirme kilitsiz kalır (sınıfta çocuklar sırayla oynar).

const ETKIN = 'ogretmenKilidi_v1'; // 'kapali' değilse açık (varsayılan açık)
const SIFRE = 'ogretmenSifre_v1';
const ACIK_SURE = 2 * 60 * 1000; // yetişkin alanından çıktıktan sonra bu süre içinde yeniden girişte sorulmaz
const SON = 'ogretmenKilidi_son';

const oku = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const yaz = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* yok */ } };

export const kilitEtkinMi = () => oku(ETKIN) !== 'kapali';
export const kilitEtkinYap = (acik: boolean) => yaz(ETKIN, acik ? 'acik' : 'kapali');
export const sifreVarMi = () => /^\d{4}$/.test(oku(SIFRE) || '');
export const sifreKoy = (s: string | null) => yaz(SIFRE, s && /^\d{4}$/.test(s) ? s : null);

/** Yetişkin alanında geçen zamanı tazeler (alandan çıkınca ACIK_SURE boyunca yeniden sorulmaz) */
export const kilitTazele = () => { try { sessionStorage.setItem(SON, String(Date.now())); } catch { /* yok */ } };
const yakindaAcildi = () => { try { return Date.now() - Number(sessionStorage.getItem(SON) || 0) < ACIK_SURE; } catch { return false; } };
/** Uygulama arka plana gidince kilit hemen kapanır */
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
  if (document.hidden) { try { sessionStorage.removeItem(SON); } catch { /* yok */ } }
});

type Bekleyen = (ok: boolean) => void;
let dinleyici: ((cozum: Bekleyen) => void) | null = null;

/** Yetişkin onayı ister. Kilit kapalıysa ya da az önce açıldıysa hemen true. */
export const ogretmenIzni = (): Promise<boolean> => {
  if (!kilitEtkinMi() || yakindaAcildi()) { kilitTazele(); return Promise.resolve(true); }
  if (!dinleyici) return Promise.resolve(true); // pencere yüklenmediyse kullanıcıyı kilitleme
  return new Promise((res) => dinleyici!((ok) => { if (ok) kilitTazele(); res(ok); }));
};

const soruUret = () => { const a = 11 + Math.floor(Math.random() * 18); const b = 3 + Math.floor(Math.random() * 7); return { a, b }; };

/** App.tsx'te bir kez yerleştirilir */
export const OgretmenKilidiPenceresi: React.FC = () => {
  const [bekleyen, setBekleyen] = useState<Bekleyen | null>(null);
  const [giris, _setGiris] = useState('');
  const girisRef = useRef(''); // hızlı art arda basışlarda önceki rakam kaybolmasın
  const setGiris = (v: string) => { girisRef.current = v; _setGiris(v); };
  const [soru, setSoru] = useState(soruUret);
  const [hata, setHata] = useState(false);
  const [unuttum, setUnuttum] = useState<number | null>(null); // şifre sıfırlama: bekleme bitişi (ms)
  const [simdi, setSimdi] = useState(Date.now());

  useEffect(() => {
    dinleyici = (c) => { setGiris(''); setSoru(soruUret()); setHata(false); setUnuttum(null); setBekleyen(() => c); };
    return () => { dinleyici = null; };
  }, []);
  useEffect(() => {
    if (unuttum === null) return;
    const t = setInterval(() => setSimdi(Date.now()), 250);
    return () => clearInterval(t);
  }, [unuttum]);

  if (!bekleyen) return null;
  const sifreli = sifreVarMi() && unuttum === null;
  const uzunluk = sifreli ? 4 : String(soru.a + soru.b).length;
  const kalanSn = unuttum === null ? 0 : Math.max(0, Math.ceil((unuttum - simdi) / 1000));

  const bitir = (ok: boolean) => { const c = bekleyen; setBekleyen(null); c(ok); };
  const dene = (deger: string) => {
    const dogru = sifreli ? deger === oku(SIFRE) : Number(deger) === soru.a + soru.b;
    if (dogru && unuttum !== null) {
      if (kalanSn > 0) return; // bekleme sürüyor
      sifreKoy(null); // şifre unutuldu: kaldırılır, Ayarlar'dan yeniden konur
    }
    if (dogru) { bitir(true); return; }
    setHata(true); setGiris(''); if (!sifreli) setSoru(soruUret());
    setTimeout(() => setHata(false), 600);
  };
  const tus = (r: string) => {
    if (unuttum !== null && kalanSn > 0) return; // önce bekleme bitsin
    if (r === '⌫') { setGiris(girisRef.current.slice(0, -1)); return; }
    if (girisRef.current.length >= uzunluk) return;
    const g = girisRef.current + r;
    setGiris(g);
    if (g.length === uzunluk) setTimeout(() => dene(g), 150);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-slate-900/60 flex items-center justify-center p-3" role="dialog" aria-modal="true" aria-label="Öğretmen ve veli alanı">
      <div className={`w-full max-w-sm sm-landscape:max-w-xl bg-white rounded-3xl shadow-2xl p-5 sm-landscape:p-3 flex flex-col sm-landscape:flex-row gap-4 sm-landscape:gap-3 ${hata ? 'animate-[kilitSalla_0.4s]' : ''}`}>
        <div className="flex flex-col items-center text-center gap-2 sm-landscape:w-1/2 sm-landscape:justify-center">
          <div className="text-4xl sm-landscape:text-3xl" aria-hidden="true">🔒</div>
          <h2 className="text-xl font-black text-slate-800">Öğretmen / Veli Alanı</h2>
          <p className="text-sm text-slate-500">Bu bölüm yetişkinler içindir.</p>
          <div className="text-2xl font-black text-slate-800 mt-1">
            {sifreli ? 'Şifreyi girin' : <>{soru.a} + {soru.b} = ?</>}
          </div>
          <div className="flex gap-2 justify-center min-h-[44px]" aria-live="polite">
            {Array.from({ length: uzunluk }, (_, i) => (
              <span key={i} className={`w-10 h-11 rounded-xl border-2 flex items-center justify-center text-2xl font-black ${hata ? 'border-rose-400 bg-rose-50' : 'border-slate-300 bg-slate-50'}`}>
                {giris[i] ? (sifreli ? '●' : giris[i]) : ''}
              </span>
            ))}
          </div>
          {unuttum !== null && kalanSn > 0 && <p className="text-xs font-bold text-amber-600">Şifre {kalanSn} saniye sonra kaldırılabilir.</p>}
          {unuttum !== null && kalanSn === 0 && <p className="text-xs font-bold text-emerald-600">Soruyu cevaplayın; şifre kaldırılacak.</p>}
        </div>
        <div className="flex flex-col gap-2 sm-landscape:w-1/2">
          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((r, i) => r ? (
              <button key={i} onClick={() => tus(r)} className="h-14 sm-landscape:h-11 rounded-2xl bg-slate-100 text-2xl font-black text-slate-700 active:scale-95 active:bg-slate-200" aria-label={r === '⌫' ? 'Sil' : r}>{r}</button>
            ) : <span key={i} />)}
          </div>
          <div className="flex gap-2">
            <button onClick={() => bitir(false)} className="flex-1 h-12 sm-landscape:h-10 rounded-2xl bg-slate-200 font-bold text-slate-700 active:scale-95">Vazgeç</button>
            {sifreli && (
              <button onClick={() => { setUnuttum(Date.now() + 10000); setSimdi(Date.now()); setGiris(''); setSoru(soruUret()); }} className="flex-1 h-12 sm-landscape:h-10 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-slate-500 active:scale-95">Şifremi unuttum</button>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes kilitSalla{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-6px)}40%,60%{transform:translateX(6px)}}`}</style>
    </div>
  );
};

/** Ayarlar > Profil altında: kilidi aç/kapat, 4 haneli şifre koy/kaldır */
export const OgretmenKilidiAyari: React.FC<{ satirSinifi: string; yaziSinifi: string; altYaziSinifi: string }> = ({ satirSinifi, yaziSinifi, altYaziSinifi }) => {
  const [etkin, setEtkin] = useState(kilitEtkinMi);
  const [sifreli, setSifreli] = useState(sifreVarMi);
  const [yeni, setYeni] = useState<string | null>(null);
  const kaydet = () => { if (yeni && /^\d{4}$/.test(yeni)) { sifreKoy(yeni); setSifreli(true); setYeni(null); } };
  return (
    <div className={`p-4 rounded-xl shadow-sm flex flex-col gap-3 ${satirSinifi}`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className={`font-bold text-lg ${yaziSinifi}`}>🔒 Öğretmen kilidi</h3>
          <p className={`text-sm ${altYaziSinifi}`}>Ayarlar, raporlar ve öğrenci bilgileri yetişkin onayıyla açılır. Etkinlikler serbest.</p>
        </div>
        <button
          role="switch" aria-checked={etkin}
          onClick={() => { const v = !etkin; kilitEtkinYap(v); setEtkin(v); }}
          className={`shrink-0 w-14 h-8 rounded-full p-1 transition-colors ${etkin ? 'bg-emerald-500' : 'bg-slate-300'}`}
        >
          <span className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${etkin ? 'translate-x-6' : ''}`} />
        </button>
      </div>
      {etkin && (
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-sm font-bold ${altYaziSinifi}`}>{sifreli ? 'Şifre konmuş (4 hane).' : 'Şifre yok: toplama sorusu sorulur.'}</span>
          {yeni === null ? (
            <>
              <button onClick={() => setYeni('')} className="px-3 py-1.5 rounded-lg bg-sky-500 text-white text-sm font-bold active:scale-95">{sifreli ? 'Şifreyi değiştir' : 'Şifre koy'}</button>
              {sifreli && <button onClick={() => { sifreKoy(null); setSifreli(false); }} className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-sm font-bold active:scale-95">Şifreyi kaldır</button>}
            </>
          ) : (
            <>
              <input
                inputMode="numeric" pattern="\d*" maxLength={4} autoFocus value={yeni}
                onChange={(e) => setYeni(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="4 rakam" aria-label="Yeni şifre"
                className="w-28 px-3 py-1.5 rounded-lg border-2 border-slate-300 text-lg font-black tracking-widest text-slate-800"
              />
              <button onClick={kaydet} disabled={!/^\d{4}$/.test(yeni)} className="px-3 py-1.5 rounded-lg bg-emerald-500 disabled:bg-slate-300 text-white text-sm font-bold active:scale-95">Kaydet</button>
              <button onClick={() => setYeni(null)} className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-sm font-bold active:scale-95">Vazgeç</button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
