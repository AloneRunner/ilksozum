import React, { useState } from 'react';
import type { Profile } from '../../types.ts';
import { Kart } from './OgrenciProfili.tsx';
import { ORNEK_LISTE, odulOku, odulVerildi, odulYaz, yeniId, yildizVer, type Odul, type OdulVeri } from '../../utils/oduller.ts';
import { OdulResmi } from './odulOrtak.tsx';
import { speak } from '../../services/speechService.ts';
import OdulPanosu from './OdulPanosu.tsx';

// Ödüller (B6), öğretmen görünümü. Hoca: yıldızı yalnız öğretmen elle verir; ödül alınınca yıldızlar düşer.
const NOTLAR = ['Etkinlik', 'Davranış', 'Sıra bekledi', 'Paylaştı', 'Ev ödevi'];
const tarih = (t: number) => new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const OdullerSekmesi: React.FC<{ ogr: Profile }> = ({ ogr }) => {
  const [v, setV] = useState<OdulVeri>(() => odulOku(ogr.id));
  const [not, setNot] = useState<string | undefined>();
  const [yeniAd, setYeniAd] = useState('');
  const [yeniYildiz, setYeniYildiz] = useState(2);
  const [duzenlenen, setDuzenlenen] = useState<string | null>(null);
  const [pano, setPano] = useState(false);
  const [gecmisAcik, setGecmisAcik] = useState(false);
  const listeYaz = (liste: Odul[]) => { const y = { ...v, liste: [...liste].sort((a, b) => a.yildiz - b.yildiz) }; setV(y); odulYaz(ogr.id, y); };
  const ver = (n: number) => { setV(yildizVer(ogr.id, n, not)); if (n > 0) void speak('Bir yıldız kazandın!'); };
  const ornekYukle = () => {
    const var_ = new Set(v.liste.map((o) => o.ad.toLocaleLowerCase('tr-TR')));
    listeYaz([...v.liste, ...ORNEK_LISTE.filter(([, ad]) => !var_.has(ad.toLocaleLowerCase('tr-TR'))).map(([yildiz, ad]) => ({ id: yeniId(), yildiz, ad }))]);
  };
  const ekle = () => { if (!yeniAd.trim()) return; listeYaz([...v.liste, { id: yeniId(), ad: yeniAd.trim(), yildiz: yeniYildiz }]); setYeniAd(''); };

  return (
    <>
      <Kart baslik={`${ogr.name} için yıldızlar`} sag={<button onClick={() => setPano(true)} className="rounded-full bg-amber-400 px-3 py-1.5 text-sm font-black text-amber-950 shadow active:scale-95">👀 Ödül Panosu</button>}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-5xl font-black text-amber-500 sm-landscape:text-4xl" aria-live="polite">⭐ {v.yildiz}</div>
          <div className="flex gap-2">
            <button onClick={() => ver(1)} className="rounded-2xl bg-emerald-500 px-5 py-3 text-xl font-black text-white shadow active:scale-95" aria-label="Bir yıldız ver">+1 ⭐</button>
            <button onClick={() => ver(-1)} disabled={!v.yildiz} className="rounded-2xl bg-white px-4 py-3 text-xl font-black text-slate-600 shadow ring-1 ring-slate-300 active:scale-95 disabled:opacity-40" aria-label="Bir yıldızı geri al">−1</button>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-slate-500">Neden (isteğe bağlı):</span>
          {NOTLAR.map((n) => (
            <button key={n} onClick={() => setNot(not === n ? undefined : n)} aria-pressed={not === n}
              className={`rounded-full border px-2 py-0.5 text-xs font-bold ${not === n ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-200 text-slate-600'}`}>{n}</button>
          ))}
        </div>
        <p className="mt-2 text-[11px] font-semibold text-slate-400">Yıldızlar otomatik verilmez; siz verirsiniz. Ödül verilince yıldızlar düşer.</p>
      </Kart>

      <Kart baslik="Ödül listesi" sag={<button onClick={ornekYukle} className="text-xs font-black text-sky-600">＋ Örnek listeyi yükle</button>}>
        {v.liste.length === 0 && <p className="mb-2 text-sm font-semibold text-slate-500">Liste boş. Kendi ödüllerinizi yazın ya da örnek listeyi yükleyin (Ayran, Simit, Dondurma, Top, Sinema…).</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          {v.liste.map((o) => (
            <div key={o.id} className="flex items-center gap-2 rounded-xl border border-slate-200 p-1.5">
              <OdulResmi odul={o} className="h-12 w-12 shrink-0 rounded-lg" />
              {duzenlenen === o.id ? (
                <div className="flex flex-1 flex-wrap items-center gap-1">
                  <input defaultValue={o.ad} onBlur={(e) => listeYaz(v.liste.map((x) => (x.id === o.id ? { ...x, ad: e.target.value.trim() || x.ad } : x)))} className="w-28 flex-1 rounded border border-slate-300 px-1.5 py-1 text-sm font-bold" />
                  <select defaultValue={o.yildiz} onChange={(e) => listeYaz(v.liste.map((x) => (x.id === o.id ? { ...x, yildiz: Number(e.target.value) } : x)))} className="rounded border border-slate-300 py-1 text-sm font-bold">
                    {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} ⭐</option>)}
                  </select>
                  <button onClick={() => setDuzenlenen(null)} className="text-xs font-black text-emerald-600">Tamam</button>
                  <button onClick={() => { listeYaz(v.liste.filter((x) => x.id !== o.id)); setDuzenlenen(null); }} className="text-xs font-black text-rose-500">Sil</button>
                </div>
              ) : (
                <>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-black">{o.ad}</div>
                    <div className="text-xs font-bold text-amber-600">{o.yildiz} ⭐</div>
                  </div>
                  <button onClick={() => setDuzenlenen(o.id)} className="px-1 text-sm" aria-label={`${o.ad} düzenle`}>✏️</button>
                  <button disabled={v.yildiz < o.yildiz} onClick={() => { const y = odulVerildi(ogr.id, o); if (y) setV(y); }}
                    className="rounded-full bg-emerald-500 px-2.5 py-1 text-xs font-black text-white shadow active:scale-95 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none">Verildi</button>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <input value={yeniAd} onChange={(e) => setYeniAd(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ekle()} placeholder="Yeni ödül (ör. Parkta oyun)" maxLength={30}
            className="min-w-40 flex-1 rounded-xl border-2 border-slate-300 px-2 py-2 text-sm font-semibold outline-none focus:border-sky-500" />
          <select value={yeniYildiz} onChange={(e) => setYeniYildiz(Number(e.target.value))} className="rounded-xl border-2 border-slate-300 px-1 py-2 text-sm font-bold" aria-label="Kaç yıldız">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} ⭐</option>)}
          </select>
          <button onClick={ekle} disabled={!yeniAd.trim()} className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-black text-white shadow active:scale-95 disabled:bg-slate-300">Ekle</button>
        </div>
      </Kart>

      <Kart baslik="Yıldız geçmişi" sag={v.gecmis.length > 0 && <button onClick={() => setGecmisAcik((x) => !x)} className="text-sm font-black text-sky-600">{gecmisAcik ? 'Gizle' : `Göster (${v.gecmis.length})`}</button>}>
        {v.gecmis.length === 0 ? <p className="text-sm font-semibold text-slate-500">Henüz yıldız verilmedi.</p> : (() => {
          const hafta = Date.now() - 7 * 86400000;
          const son = v.gecmis.filter((h) => h.t >= hafta);
          const kaz = son.filter((h) => h.tur === 'ver').reduce((s, h) => s + h.n, 0), har = son.filter((h) => h.tur === 'harca').reduce((s, h) => s + h.n, 0);
          return <p className="text-sm font-bold text-slate-600">Son 7 gün: {kaz} yıldız verildi, {har} yıldızlık ödül alındı.</p>;
        })()}
        {gecmisAcik && (
          <ul className="mt-2 max-h-72 overflow-y-auto text-sm">
            {[...v.gecmis].reverse().map((h, i) => (
              <li key={i} className="flex gap-2 border-b border-slate-100 py-1 last:border-0">
                <span className="w-28 shrink-0 text-xs font-semibold text-slate-400">{tarih(h.t)}</span>
                <span className={`w-14 shrink-0 font-black ${h.tur === 'ver' ? 'text-emerald-600' : h.tur === 'harca' ? 'text-amber-600' : 'text-slate-500'}`}>{h.tur === 'ver' ? '+' : '−'}{h.n} ⭐</span>
                <span className="font-semibold text-slate-700">{h.tur === 'harca' ? `🎁 ${h.not}` : h.tur === 'geri' ? 'Geri alındı' : h.not || 'Yıldız'}</span>
              </li>
            ))}
          </ul>
        )}
      </Kart>
      {pano && <OdulPanosu ogr={ogr} onKapat={() => { setPano(false); setV(odulOku(ogr.id)); }} />}
    </>
  );
};

export default OdullerSekmesi;
