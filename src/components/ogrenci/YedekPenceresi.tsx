import React, { useEffect, useRef, useState } from 'react';
import type { Profile } from '../../types.ts';
import { yedekHazirla, yedekKaydet, yedekOku, yedekYukle, cihazdaVar, type YedekDosyasi, type YuklemeKipi } from '../../utils/yedek.ts';
import { kendiOykuleriOku } from '../../utils/kendiOykum.ts';

// Başka cihaza aktar / yedekten yükle (utils/yedek.ts). Sunucu yok; dosya kullanıcının elinde.
// kip 'disa': seçili öğrencileri dosyaya yazar ve paylaşır. kip 'ice': dosyayı seçtirir, çakışan öğrenci için ne yapılacağını sorar.

const Kutu: React.FC<{ secili: boolean; onClick: () => void; children: React.ReactNode }> = ({ secili, onClick, children }) => (
  <button type="button" onClick={onClick} className={`flex w-full items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left font-bold ${secili ? 'border-sky-500 bg-sky-50 text-slate-800' : 'border-slate-200 bg-white text-slate-500'}`}>
    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 text-sm ${secili ? 'border-sky-500 bg-sky-500 text-white' : 'border-slate-300'}`}>{secili ? '✓' : ''}</span>
    <span className="min-w-0 flex-1">{children}</span>
  </button>
);

const YedekPenceresi: React.FC<{ kip: 'disa' | 'ice'; profiller: Profile[]; seciliIdler?: string[]; onKapat: () => void }> = ({ kip, profiller, seciliIdler, onKapat }) => {
  const [secili, setSecili] = useState<string[]>(seciliIdler ?? profiller.map((p) => p.id));
  const [oykuSayisi, setOykuSayisi] = useState(0);
  const [oykuDahil, setOykuDahil] = useState(true);
  const [mesgul, setMesgul] = useState(false);
  const [hata, setHata] = useState('');
  const [bitti, setBitti] = useState('');
  const [yedek, setYedek] = useState<YedekDosyasi | null>(null);
  const [kipler, setKipler] = useState<Record<string, YuklemeKipi>>({});
  const dosya = useRef<HTMLInputElement>(null);

  useEffect(() => { if (kip === 'disa') void kendiOykuleriOku().then((l) => setOykuSayisi(l.length)); }, [kip]);

  const disaAktar = async () => {
    setMesgul(true); setHata('');
    try { await yedekKaydet(await yedekHazirla(secili, oykuDahil && oykuSayisi > 0)); setBitti('Yedek hazır. Öbür cihazda Öğrenci Profilleri › Yedekten Yükle ile açın.'); }
    catch { setHata('Yedek oluşturulamadı. Tekrar deneyin.'); }
    setMesgul(false);
  };

  const dosyaSecildi = async (f?: File) => {
    if (!f) return;
    setHata('');
    try {
      const y = await yedekOku(f);
      setYedek(y);
      setKipler(Object.fromEntries(y.ogrenciler.map((o) => [o.profil.id, cihazdaVar(o.profil.id) ? 'yeni' : 'uzerine'])));
    } catch (e) { setHata(e instanceof Error ? e.message : 'Dosya okunamadı.'); }
    if (dosya.current) dosya.current.value = '';
  };

  const yukle = async () => {
    if (!yedek) return;
    setMesgul(true); setHata('');
    try {
      const s = await yedekYukle(yedek, kipler, oykuDahil);
      setBitti(`${s.ogrenci} öğrenci yüklendi.${s.oyku ? ` ${s.oyku} öykü yüklendi.` : ''}`);
    } catch { setHata('Yükleme sırasında sorun çıktı. Dosyayı yeniden deneyin.'); }
    setMesgul(false);
  };

  const kipDugme = (id: string, k: YuklemeKipi, yazi: string) => (
    <button type="button" onClick={() => setKipler({ ...kipler, [id]: k })} className={`rounded-lg px-2 py-1 text-xs font-black ${kipler[id] === k ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{yazi}</button>
  );

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4" onClick={onKapat}>
      <div className="flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-black text-slate-800">{kip === 'disa' ? '📦 Başka cihaza aktar' : '📥 Yedekten yükle'}</h2>

        {bitti ? (
          <>
            <p className="rounded-2xl bg-emerald-50 p-3 font-bold text-emerald-800">✓ {bitti}</p>
            <button onClick={() => (kip === 'ice' ? window.location.reload() : onKapat())} className="rounded-2xl bg-sky-600 py-3 font-black text-white">Tamam</button>
          </>
        ) : kip === 'disa' ? (
          <>
            <p className="text-sm font-semibold text-slate-600">Öğrencinin bütün bilgileri tek dosya olur: gelişim, raporlar, hedefler, ödüller, program, ayarlar. Dosyayı WhatsApp, Drive ya da e-postayla öbür cihaza gönderin. Dosya hiçbir sunucuya gitmez. İçinde öğrencinin bilgileri olduğu için yalnız güvendiğiniz kişiye gönderin.</p>
            <div className="flex flex-col gap-2">
              {profiller.map((p) => (
                <Kutu key={p.id} secili={secili.includes(p.id)} onClick={() => setSecili(secili.includes(p.id) ? secili.filter((x) => x !== p.id) : [...secili, p.id])}>{p.name}</Kutu>
              ))}
              {oykuSayisi > 0 && <Kutu secili={oykuDahil} onClick={() => setOykuDahil(!oykuDahil)}>Kendi Öykülerim ({oykuSayisi} öykü, fotoğraf ve seslerle)</Kutu>}
            </div>
            {hata && <p className="text-sm font-bold text-rose-600">{hata}</p>}
            <button disabled={mesgul || secili.length === 0} onClick={disaAktar} className="rounded-2xl bg-sky-600 py-3 font-black text-white disabled:opacity-40">{mesgul ? 'Hazırlanıyor…' : 'Yedeği oluştur ve gönder'}</button>
            <button onClick={onKapat} className="rounded-2xl bg-slate-100 py-2.5 font-bold text-slate-600">Vazgeç</button>
          </>
        ) : !yedek ? (
          <>
            <p className="text-sm font-semibold text-slate-600">Öbür cihazda oluşturduğunuz yedek dosyasını seçin (IlkSozum-yedek-….json). WhatsApp’tan geldiyse önce telefona kaydedin.</p>
            <input ref={dosya} type="file" accept="application/json,.json,*/*" className="hidden" onChange={(e) => void dosyaSecildi(e.target.files?.[0])} />
            {hata && <p className="text-sm font-bold text-rose-600">{hata}</p>}
            <button onClick={() => dosya.current?.click()} className="rounded-2xl bg-sky-600 py-3 font-black text-white">Dosya seç</button>
            <button onClick={onKapat} className="rounded-2xl bg-slate-100 py-2.5 font-bold text-slate-600">Vazgeç</button>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold text-slate-600">Yedek tarihi: {new Date(yedek.tarih).toLocaleString('tr-TR')}</p>
            <div className="flex flex-col gap-2">
              {yedek.ogrenciler.map(({ profil }) => (
                <div key={profil.id} className="rounded-2xl border-2 border-slate-200 p-3">
                  <div className="font-black text-slate-800">{profil.name}</div>
                  {cihazdaVar(profil.id) ? (
                    <>
                      <div className="mb-1.5 text-xs font-semibold text-amber-700">Bu öğrenci bu cihazda zaten var.</div>
                      <div className="flex flex-wrap gap-1.5">{kipDugme(profil.id, 'uzerine', 'Yedektekiyle değiştir')}{kipDugme(profil.id, 'yeni', 'Ayrı öğrenci olarak ekle')}{kipDugme(profil.id, 'atla', 'Alma')}</div>
                    </>
                  ) : <div className="text-xs font-semibold text-emerald-700">Yeni öğrenci olarak eklenecek.</div>}
                </div>
              ))}
              {yedek.kendiOykuler && yedek.kendiOykuler.length > 0 && <Kutu secili={oykuDahil} onClick={() => setOykuDahil(!oykuDahil)}>Kendi Öykülerim ({yedek.kendiOykuler.length} öykü)</Kutu>}
            </div>
            {hata && <p className="text-sm font-bold text-rose-600">{hata}</p>}
            <button disabled={mesgul} onClick={yukle} className="rounded-2xl bg-sky-600 py-3 font-black text-white disabled:opacity-40">{mesgul ? 'Yükleniyor…' : 'Yükle'}</button>
            <button onClick={onKapat} className="rounded-2xl bg-slate-100 py-2.5 font-bold text-slate-600">Vazgeç</button>
          </>
        )}
      </div>
    </div>
  );
};

export default YedekPenceresi;
