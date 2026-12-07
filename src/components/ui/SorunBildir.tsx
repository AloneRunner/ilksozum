import React, { useEffect, useRef, useState } from 'react';
import { kayitDinle } from '../../services/speechService.ts';
import { sonBaglam, SAYAC_DB, sayacPlatform } from '../../services/sayac.ts';
import { SURUM } from '../YenilikPenceresi.tsx';

// Sorun bildir (Kaan, 2026-12-07): öğretmenler yanlış resim / ses / soru görünce tek dokunuşla Kaan'a bildirir.
// Ekranda o an görünen soru yazısı, resim dosyaları, son çalan ses, etkinlik adı ve sürüm sayaç veritabanına gider
// (ozarik-sayac /geribildirim/ilksozum); Kaan sayaç panelinde görür. Kişisel bilgi gönderilmez: öğrenci adları yazıdan silinir,
// serbest yazı alanı yok. Çocuk yanlışlıkla basmasın diye düğme küçük ve yarı saydam; gönderim iki adımlı ve sınırlı (dakikada 1, günde 20).

const UYGULAMA = 'ilksozum';
const TURLER: [string, string, string][] = [['resim', '🖼️', 'Resim yanlış'], ['ses', '🔊', 'Ses yanlış'], ['soru', '❓', 'Soru ya da cevap yanlış'], ['diger', '⚠️', 'Başka bir sorun']];

/** Ayarlar › Sorun bildir düğmesi (varsayılan açık) */
export const sorunDugmesiAcik = () => { try { return localStorage.getItem('sorunDugmesi_v1') !== 'false'; } catch { return true; } };

let sonSes = '';
kayitDinle((k) => { if (k) sonSes = k.dosya; });

const profilAdlari = (): string[] => { try { return (JSON.parse(localStorage.getItem('profiles_v1') || '[]') as { name?: string }[]).map((p) => p.name || '').filter((a) => a.length >= 2); } catch { return []; } };
const kisalt = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Ekranın o anki hâli (pencere açılmadan önce okunur): görünen yazı (öğrenci adları silinmiş), görünen resimler */
const ekranOku = () => {
  let metin = ((document.getElementById('root') || document.body).innerText || '').replace(/⚠️/g, '').replace(/\s+/g, ' ').trim();
  for (const ad of profilAdlari()) metin = metin.split(ad).join('[ad]');
  const resimler = [...new Set([...document.images]
    .filter((i) => { const r = i.getBoundingClientRect(); return r.width > 40 && r.height > 40 && r.bottom > 0 && r.top < innerHeight; })
    .map((i) => { try { return new URL(i.currentSrc || i.src, location.href).pathname; } catch { return ''; } })
    .filter((s) => s && !s.startsWith('data:')))].slice(0, 12);
  return { metin: kisalt(metin, 400), resimler: kisalt(resimler.join(' '), 600) };
};

const gonderilebilir = () => {
  const simdi = Date.now(), gun = new Date().toISOString().slice(0, 10);
  const son = Number(localStorage.getItem('sorun_son') || 0);
  const [g, n] = (localStorage.getItem('sorun_gun') || '').split('|');
  if (simdi - son < 60_000) return 'Az önce bildirdiniz. Bir dakika sonra yeniden deneyin.';
  if (g === gun && Number(n) >= 20) return 'Bugün için bildirim sınırı doldu. Teşekkürler!';
  return '';
};
const gonderildi = () => {
  const gun = new Date().toISOString().slice(0, 10);
  const [g, n] = (localStorage.getItem('sorun_gun') || '').split('|');
  localStorage.setItem('sorun_son', String(Date.now()));
  localStorage.setItem('sorun_gun', `${gun}|${g === gun ? Number(n) + 1 : 1}`);
};

export const SorunBildir: React.FC<{ ekranAdi: string }> = ({ ekranAdi }) => {
  const [acik, setAcik] = useState(false);
  const [tur, setTur] = useState('');
  const [durum, setDurum] = useState<'' | 'gidiyor' | 'tamam' | 'hata'>('');
  const [uyari, setUyari] = useState('');
  const anlik = useRef<{ metin: string; resimler: string; ses: string } | null>(null);

  useEffect(() => { if (!acik) { setTur(''); setDurum(''); setUyari(''); } }, [acik]);
  if (!SAYAC_DB) return null;

  const ac = () => {
    // pencere açılmadan önceki ekran (pencere yazısı karışmasın)
    anlik.current = { ...ekranOku(), ses: sonSes };
    setUyari(gonderilebilir()); setAcik(true);
  };
  const gonder = async () => {
    if (!tur || !anlik.current) return;
    const engel = gonderilebilir(); if (engel) { setUyari(engel); return; }
    setDurum('gidiyor');
    const b = sonBaglam();
    const govde = {
      t: { '.sv': 'timestamp' }, tur, surum: SURUM, platform: sayacPlatform(),
      ekran: kisalt(ekranAdi, 60), etkinlik: kisalt(b.etkinlik || b.ekran || '', 80),
      metin: anlik.current.metin, resimler: anlik.current.resimler, ses: kisalt(anlik.current.ses, 60),
    };
    try {
      const r = await fetch(`${SAYAC_DB}/geribildirim/${UYGULAMA}.json`, { method: 'POST', body: JSON.stringify(govde) });
      if (!r.ok) throw new Error(String(r.status));
      gonderildi(); setDurum('tamam');
      setTimeout(() => setAcik(false), 1600);
    } catch { setDurum('hata'); }
  };

  return (
    <div data-sorun-bildir>
      <button onClick={ac} aria-label="Sorun bildir" title="Sorun bildir"
        className="fixed bottom-2 left-2 z-40 flex h-9 w-9 items-center justify-center rounded-full bg-white/70 text-base opacity-60 shadow active:scale-95 hover:opacity-100">⚠️</button>
      {acik && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4" onClick={() => setAcik(false)}>
          <div className="flex w-full max-w-sm flex-col gap-3 rounded-3xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-black text-slate-800">⚠️ Sorun bildir</h2>
            {durum === 'tamam' ? (
              <p className="rounded-2xl bg-emerald-50 p-3 font-bold text-emerald-800">✓ Gönderildi. Teşekkürler, düzelteceğiz!</p>
            ) : (
              <>
                <p className="text-sm font-semibold text-slate-600">Bu ekranda ne yanlış? Ekrandaki soru ve resimler bize otomatik gelir; adınız ya da öğrencinin bilgileri gönderilmez.</p>
                <div className="grid grid-cols-2 gap-2">
                  {TURLER.map(([id, emoji, ad]) => (
                    <button key={id} onClick={() => setTur(id)} className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-3 text-sm font-black ${tur === id ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-200 text-slate-600'}`}>
                      <span className="text-2xl">{emoji}</span>{ad}
                    </button>
                  ))}
                </div>
                {uyari && <p className="text-sm font-bold text-amber-700">{uyari}</p>}
                {durum === 'hata' && <p className="text-sm font-bold text-rose-600">Gönderilemedi. İnternet bağlantısını kontrol edip yeniden deneyin.</p>}
                <button disabled={!tur || durum === 'gidiyor' || !!uyari} onClick={() => void gonder()} className="rounded-2xl bg-sky-600 py-3 font-black text-white disabled:opacity-40">{durum === 'gidiyor' ? 'Gönderiliyor…' : 'Gönder'}</button>
                <button onClick={() => setAcik(false)} className="rounded-2xl bg-slate-100 py-2.5 font-bold text-slate-600">Vazgeç</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
