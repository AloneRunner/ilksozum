import React, { useMemo, useState } from 'react';
import type { Profile } from '../../types.ts';
import { Kart } from './OgrenciProfili.tsx';
import { BECERILER, ogeAnahtari, ogeBul } from '../../data/beceriMenu.ts';
import { getCurrentLanguage } from '../../i18n/index.ts';
import { oturumlariOku } from '../../utils/raporKayit.ts';
import { EN_COK_ETKIN, hedefCumlesi, hedefIlerleme, hedefleriOku, hedefleriYaz, type Hedef } from '../../utils/hedefler.ts';
import { yeniId } from '../../utils/oduller.ts';

// Hedefler (B3). Ölçüt varsayılanı: bağlı etkinliklerde art arda 3 oturum %80 ve üstü. Ulaşınca öğretmen onaylar.
const ogeAdi = (a: string) => ogeBul(a)?.oge.baslik || a;
const tarih = (t: number) => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });

const Secici: React.FC<{ secenekler: (number | string)[]; deger: number | string; onSec: (v: never) => void; bicim?: (v: never) => string }> = ({ secenekler, deger, onSec, bicim }) => (
  <div className="flex flex-wrap gap-1.5">
    {secenekler.map((s) => (
      <button key={s} onClick={() => onSec(s as never)} aria-pressed={deger === s}
        className={`min-w-10 rounded-lg border-2 px-2 py-1 text-sm font-black ${deger === s ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-200 bg-white text-slate-600'}`}>
        {bicim ? bicim(s as never) : s}
      </button>
    ))}
  </div>
);

const YeniHedef: React.FC<{ ogr: Profile; onKaydet: (h: Hedef) => void; onVazgec: () => void }> = ({ ogr, onKaydet, onVazgec }) => {
  const isTr = getCurrentLanguage() === 'tr';
  const [beceri, setBeceri] = useState(BECERILER[0].id);
  const [ogeler, setOgeler] = useState<string[]>([]);
  const [yuzde, setYuzde] = useState(80);
  const [oturum, setOturum] = useState(3);
  const [bagimsiz, setBagimsiz] = useState(false);
  const [elleMetin, setElleMetin] = useState<string | null>(null);
  const oneri = hedefCumlesi(ogr.name, ogeler.map(ogeAdi), { yuzde, oturum, bagimsiz });
  const metin = elleMetin ?? oneri;
  const b = BECERILER.find((x) => x.id === beceri)!;
  // Aynı öğe bir becerinin içinde iki kez olabilir (Bekle ve Bas): anahtara göre tekille
  const liste = b.ogeler.filter((g) => !g.sadeceTr || isTr).filter((g, i, a) => a.findIndex((x) => ogeAnahtari(x) === ogeAnahtari(g)) === i);
  const degistir = (a: string) => setOgeler((l) => (l.includes(a) ? l.filter((x) => x !== a) : [...l, a]));
  return (
    <Kart baslik="Yeni hedef">
      <div className="mb-1 text-xs font-black text-slate-500">1. Beceri</div>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {BECERILER.map((x) => (
          <button key={x.id} onClick={() => setBeceri(x.id)} className={`rounded-full border-2 px-2.5 py-1 text-xs font-black ${beceri === x.id ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-200 text-slate-600'}`}>
            {x.emoji} {x.baslik}
          </button>
        ))}
      </div>
      <div className="mb-1 text-xs font-black text-slate-500">2. Etkinlik (birden çok seçilebilir; boş bırakırsanız hedefi elle işaretlersiniz)</div>
      <div className="mb-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {liste.map((g) => {
          const a = ogeAnahtari(g), sec = ogeler.includes(a);
          return (
            <button key={a} onClick={() => degistir(a)} aria-pressed={sec}
              className={`flex items-center gap-1.5 rounded-xl border-2 px-2 py-1.5 text-left text-xs font-bold ${sec ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-700'}`}>
              <span aria-hidden>{sec ? '☑' : '☐'}</span><span aria-hidden>{g.emoji}</span><span className="leading-tight">{g.baslik}</span>
            </button>
          );
        })}
      </div>
      {ogeler.length > 0 && (
        <div className="mb-3 grid gap-2 sm:grid-cols-2">
          <div><div className="mb-1 text-xs font-black text-slate-500">3. Başarı ölçütü</div><Secici secenekler={[60, 70, 80, 90, 100]} deger={yuzde} onSec={setYuzde} bicim={(v: number) => `%${v}`} /></div>
          <div><div className="mb-1 text-xs font-black text-slate-500">Art arda kaç oturum</div><Secici secenekler={[1, 2, 3, 4, 5]} deger={oturum} onSec={setOturum} /></div>
          <label className="flex items-center gap-2 text-sm font-bold text-slate-700 sm:col-span-2">
            <input type="checkbox" checked={bagimsiz} onChange={(e) => setBagimsiz(e.target.checked)} className="h-5 w-5" />
            Yardımsız (bağımsız) yapmalı {ogr.yardimKaydi && ogr.yardimKaydi !== 'kapali' ? '' : <span className="text-xs font-semibold text-amber-600">· Bilgiler'de yardım düzeyi kaydını açın</span>}
          </label>
        </div>
      )}
      <div className="mb-1 text-xs font-black text-slate-500">{ogeler.length ? '4.' : '3.'} Hedef cümlesi (düzeltebilirsiniz)</div>
      <textarea value={metin} onChange={(e) => setElleMetin(e.target.value)} rows={2} placeholder={`${ogr.name}, …`}
        className="mb-3 w-full rounded-xl border-2 border-slate-300 p-2 text-sm font-semibold outline-none focus:border-sky-500" />
      {elleMetin !== null && oneri && <button onClick={() => setElleMetin(null)} className="mb-3 -mt-2 text-xs font-bold text-sky-600">↺ Önerilen cümleye dön</button>}
      <div className="flex gap-2">
        <button onClick={onVazgec} className="flex-1 rounded-xl bg-slate-200 py-2.5 font-black text-slate-700 active:scale-95">Vazgeç</button>
        <button disabled={!metin.trim()} onClick={() => onKaydet({ id: yeniId(), metin: metin.trim(), ogeler, olcut: { yuzde, oturum, bagimsiz: bagimsiz || undefined }, baslangic: Date.now(), durum: 'suruyor' })}
          className="flex-1 rounded-xl bg-emerald-500 py-2.5 font-black text-white shadow active:scale-95 disabled:bg-slate-300">Hedefi Ekle</button>
      </div>
    </Kart>
  );
};

const HedeflerSekmesi: React.FC<{ ogr: Profile }> = ({ ogr }) => {
  const [liste, setListe] = useState<Hedef[]>(() => hedefleriOku(ogr.id));
  const [yeni, setYeni] = useState(false);
  const [eskiAcik, setEskiAcik] = useState(false);
  const oturumlar = useMemo(() => oturumlariOku(ogr.id), [ogr.id]);
  const kaydet = (l: Hedef[]) => { setListe(l); hedefleriYaz(ogr.id, l); };
  const guncelle = (id: string, d: Partial<Hedef>) => kaydet(liste.map((h) => (h.id === id ? { ...h, ...d } : h)));
  const etkin = liste.filter((h) => h.durum === 'suruyor');
  const eski = liste.filter((h) => h.durum !== 'suruyor').sort((a, b) => (b.bitis || 0) - (a.bitis || 0));

  return (
    <>
      {yeni ? <YeniHedef ogr={ogr} onVazgec={() => setYeni(false)} onKaydet={(h) => { kaydet([...liste, h]); setYeni(false); }} />
        : (
          <button disabled={etkin.length >= EN_COK_ETKIN} onClick={() => setYeni(true)}
            className="mb-3 w-full rounded-2xl border-2 border-dashed border-sky-300 bg-white py-3 font-black text-sky-700 active:scale-[.99] disabled:opacity-50">
            ＋ Yeni Hedef {etkin.length >= EN_COK_ETKIN && <span className="text-xs font-bold">(en çok {EN_COK_ETKIN} etkin hedef)</span>}
          </button>
        )}
      {etkin.length === 0 && !yeni && <p className="p-4 text-center text-sm font-semibold text-slate-500">Henüz hedef yok. Hedef ekleyince bağlı etkinlikler menüde 🎯 ile işaretlenir ve ilerleme kendiliğinden izlenir.</p>}
      {etkin.map((h) => {
        const il = hedefIlerleme(ogr.id, h, oturumlar);
        return (
          <Kart key={h.id} baslik={<span className="flex items-start gap-1.5"><span aria-hidden>🎯</span><span>{h.metin}</span></span>}>
            {h.ogeler.length > 0 && <div className="mb-2 flex flex-wrap gap-1">{h.ogeler.map((a) => <span key={a} className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">{ogeAdi(a)}</span>)}</div>}
            {h.ogeler.length > 0 ? (
              <>
                <div className="flex items-center gap-2">
                  <div className="flex gap-1" aria-label={`Art arda ${il.seri} / ${il.gerekli} oturum`}>
                    {Array.from({ length: il.gerekli }, (_, i) => <span key={i} className={`h-4 w-8 rounded ${i < il.seri ? 'bg-emerald-500' : 'bg-slate-200'}`} />)}
                  </div>
                  <span className="text-xs font-bold text-slate-600">Art arda {Math.min(il.seri, il.gerekli)} / {il.gerekli} oturum · ölçüt %{h.olcut.yuzde}{h.olcut.bagimsiz ? ', yardımsız' : ''}</span>
                </div>
                {il.sonOturumlar.length > 0 && (
                  <div className="mt-1.5 text-[11px] font-semibold text-slate-500">
                    Son oturumlar: {il.sonOturumlar.map((o) => (o.toplam ? `%${Math.round((o.dogru / o.toplam) * 100)}` : o.bitti ? 'bitti' : 'yarım')).join(' · ')}
                  </div>
                )}
              </>
            ) : <div className="text-xs font-semibold text-slate-500">Etkinliğe bağlı değil: ulaşınca elle işaretleyin.</div>}
            {il.ulasti && <div className="mt-2 rounded-xl bg-emerald-50 p-2 text-sm font-black text-emerald-800">✅ Ölçüte ulaştı. Onaylarsanız hedef tamamlanır.</div>}
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={() => guncelle(h.id, { durum: 'ulasti', bitis: Date.now() })} className={`rounded-full px-3 py-1.5 text-xs font-black shadow active:scale-95 ${il.ulasti || !h.ogeler.length ? 'bg-emerald-500 text-white' : 'bg-white text-emerald-700 ring-1 ring-emerald-300'}`}>✓ Ulaştı</button>
              <button onClick={() => guncelle(h.id, { durum: 'birakildi', bitis: Date.now() })} className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-slate-600 ring-1 ring-slate-300 active:scale-95">Bırak</button>
              <span className="ml-auto self-center text-[11px] font-semibold text-slate-400">Başlangıç {tarih(h.baslangic)}</span>
            </div>
          </Kart>
        );
      })}
      {eski.length > 0 && (
        <Kart baslik={`Geçmiş hedefler (${eski.length})`} sag={<button onClick={() => setEskiAcik((x) => !x)} className="text-sm font-black text-sky-600">{eskiAcik ? 'Gizle' : 'Göster'}</button>}>
          {eskiAcik && eski.map((h) => (
            <div key={h.id} className="flex items-start gap-2 border-b border-slate-100 py-1.5 text-sm last:border-0">
              <span aria-hidden>{h.durum === 'ulasti' ? '✅' : '⏸️'}</span>
              <span className="flex-1 font-semibold text-slate-700">{h.metin} <span className="text-xs text-slate-400">· {tarih(h.baslangic)} – {h.bitis ? tarih(h.bitis) : ''}</span></span>
              <button onClick={() => guncelle(h.id, { durum: 'suruyor', bitis: undefined })} className="text-xs font-black text-sky-600">Yeniden aç</button>
              <button onClick={() => kaydet(liste.filter((x) => x.id !== h.id))} className="text-xs font-black text-rose-500" aria-label="Hedefi sil">Sil</button>
            </div>
          ))}
        </Kart>
      )}
    </>
  );
};

export default HedeflerSekmesi;
