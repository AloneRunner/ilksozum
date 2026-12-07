import React, { useEffect, useState } from 'react';
import { hesapDinle, hesapDurumu, hesapAc, girisYap, sifreSifirla, cikisYap, hesabiSil, esitle, ONAY_METNI } from '../../services/hesap.ts';

// Kurum hesabı penceresi (services/hesap.ts). İsteğe bağlı: hesap açmayan için uygulama aynen çalışır.

export const useHesap = () => {
  const [d, setD] = useState(hesapDurumu());
  useEffect(() => hesapDinle(() => setD(hesapDurumu())), []);
  return d;
};

const zaman = (t: number) => {
  if (!t) return 'henüz eşitlenmedi';
  const dk = Math.round((Date.now() - t) / 60_000);
  if (dk < 1) return 'az önce eşitlendi';
  if (dk < 60) return `${dk} dakika önce eşitlendi`;
  return `${new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} eşitlendi`;
};

const Alan: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { etiket: string }> = ({ etiket, ...p }) => (
  <label className="flex flex-col gap-1 text-sm font-bold text-slate-600">
    {etiket}
    <input {...p} className="rounded-2xl border-2 border-slate-200 px-3 py-2.5 text-base font-semibold text-slate-800 outline-none focus:border-sky-500" />
  </label>
);

const HesapPenceresi: React.FC<{ onKapat: () => void }> = ({ onKapat }) => {
  const d = useHesap();
  const [kip, setKip] = useState<'giris' | 'ac' | 'sil'>('giris');
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [goster, setGoster] = useState(false);
  const [onay, setOnay] = useState(false);
  const [is, setIs] = useState(false);
  const [hata, setHata] = useState('');
  const [bilgi, setBilgi] = useState('');

  const yap = async (f: () => Promise<number | void>) => {
    setIs(true); setHata(''); setBilgi('');
    try {
      const n = await f();
      setSifre('');
      if (typeof n === 'number' && n > 0) { setBilgi('Öğrenciler geldi. Uygulama yenileniyor…'); setTimeout(() => location.reload(), 1200); }
    } catch (e) { setHata(e instanceof Error ? e.message : 'Bir sorun oldu.'); }
    setIs(false);
  };

  const unuttum = () => {
    if (!email.includes('@')) { setHata('Önce e-posta adresinizi yazın.'); return; }
    void yap(async () => { await sifreSifirla(email); setBilgi('Şifre yenileme bağlantısı e-postanıza gönderildi (gereksiz/spam klasörüne de bakın).'); });
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4" onClick={onKapat}>
      <div className="flex max-h-[92dvh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-black text-slate-800">☁️ Kurum hesabı <span className="text-base font-bold text-slate-400">(isteğe bağlı)</span></h2>

        {d.oturum ? (
          kip === 'sil' ? (
            <>
              <p className="rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-800">Hesabınız ve bulutta saklanan bütün öğrenci bilgileri kalıcı olarak silinir; geri alınamaz. Bu cihazdaki öğrenciler silinmez.</p>
              <Alan etiket="Onaylamak için şifreniz" type={goster ? 'text' : 'password'} autoComplete="current-password" value={sifre} onChange={(e) => setSifre(e.target.value)} />
              {hata && <p className="text-sm font-bold text-rose-600">{hata}</p>}
              <button disabled={is || !sifre} onClick={() => void yap(async () => { await hesabiSil(sifre); setKip('giris'); setBilgi('Hesabınız ve buluttaki bilgiler silindi.'); })} className="rounded-2xl bg-rose-600 py-3 font-black text-white disabled:opacity-40">{is ? 'Siliniyor…' : 'Hesabı kalıcı olarak sil'}</button>
              <button onClick={() => { setKip('giris'); setSifre(''); setHata(''); }} className="rounded-2xl bg-slate-100 py-2.5 font-bold text-slate-600">Vazgeç</button>
            </>
          ) : (
            <>
              <div className="rounded-2xl bg-sky-50 p-3">
                <p className="font-black text-sky-900">{d.oturum.email}</p>
                <p className="text-sm font-semibold text-sky-800">{d.mesgul ? 'Eşitleniyor…' : zaman(d.sonEsitleme)}</p>
              </div>
              <p className="text-sm font-semibold text-slate-600">Öğrencileriniz bu hesapta saklanıyor. Başka bir cihazda aynı e-posta ve şifreyle girdiğinizde öğrencileriniz ve kayıtları gelir. Değişiklikler kendiliğinden eşitlenir.</p>
              {d.bekleyen && <p className="rounded-2xl bg-amber-50 p-3 text-sm font-bold text-amber-800">Başka cihazdan gelen değişiklikler var. "Şimdi eşitle"ye dokunun.</p>}
              {(hata || d.hata) && <p className="text-sm font-bold text-rose-600">{hata || d.hata}</p>}
              {bilgi && <p className="text-sm font-bold text-emerald-700">{bilgi}</p>}
              <button disabled={is || d.mesgul} onClick={() => void yap(() => esitle(true))} className="rounded-2xl bg-sky-600 py-3 font-black text-white disabled:opacity-40">🔄 Şimdi eşitle</button>
              <button onClick={() => { cikisYap(); setBilgi('Çıkış yapıldı. Bu cihazdaki öğrenciler duruyor; eşitleme durdu.'); }} className="rounded-2xl bg-slate-100 py-2.5 font-bold text-slate-700">Çıkış yap</button>
              <button onClick={() => { setKip('sil'); setSifre(''); setHata(''); }} className="py-1 text-sm font-bold text-rose-600 underline">Hesabı sil</button>
            </>
          )
        ) : (
          <>
            <p className="text-sm font-semibold text-slate-600">Birden fazla öğrencisi olan kurumlar ve birden çok cihaz kullananlar için: öğrenciler ve kayıtları hesabınızda saklanır, başka cihazda aynı hesapla girince gelir. Hesap açmadan da uygulamanın her bölümü çalışır.</p>
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
              {(['giris', 'ac'] as const).map((k) => (
                <button key={k} onClick={() => { setKip(k); setHata(''); setBilgi(''); }} className={`rounded-xl py-2 font-black ${kip === k ? 'bg-white text-sky-700 shadow' : 'text-slate-500'}`}>{k === 'giris' ? 'Giriş yap' : 'Hesap aç'}</button>
              ))}
            </div>
            <Alan etiket="E-posta" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Alan etiket={kip === 'ac' ? 'Şifre (en az 6 karakter)' : 'Şifre'} type={goster ? 'text' : 'password'} autoComplete={kip === 'ac' ? 'new-password' : 'current-password'} value={sifre} onChange={(e) => setSifre(e.target.value)} />
            <label className="flex items-center gap-2 text-sm font-bold text-slate-500"><input type="checkbox" checked={goster} onChange={(e) => setGoster(e.target.checked)} /> Şifreyi göster</label>
            {kip === 'ac' && (
              <>
                <label className="flex items-start gap-2 rounded-2xl bg-slate-50 p-3 text-xs font-semibold leading-snug text-slate-600">
                  <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0" checked={onay} onChange={(e) => setOnay(e.target.checked)} />
                  <span>{ONAY_METNI} <a href="/gizlilik.html" target="_blank" rel="noreferrer" className="font-bold text-sky-700 underline">Gizlilik politikası</a></span>
                </label>
                <p className="text-xs font-semibold text-slate-500">İpucu: öğrencinin gerçek adı yerine takma ad ya da baş harf kullanabilirsiniz.</p>
              </>
            )}
            {hata && <p className="text-sm font-bold text-rose-600">{hata}</p>}
            {bilgi && <p className="text-sm font-bold text-emerald-700">{bilgi}</p>}
            <button disabled={is || !email || !sifre || (kip === 'ac' && !onay)}
              onClick={() => void yap(() => (kip === 'ac' ? hesapAc(email, sifre) : girisYap(email, sifre)))}
              className="rounded-2xl bg-sky-600 py-3 font-black text-white disabled:opacity-40">{is ? 'Bekleyin…' : kip === 'ac' ? 'Hesap aç' : 'Giriş yap'}</button>
            {kip === 'giris' && <button onClick={unuttum} className="py-1 text-sm font-bold text-sky-700 underline">Şifremi unuttum</button>}
          </>
        )}
        <button onClick={onKapat} className="rounded-2xl bg-slate-100 py-2.5 font-bold text-slate-600">Kapat</button>
      </div>
    </div>
  );
};

export default HesapPenceresi;
