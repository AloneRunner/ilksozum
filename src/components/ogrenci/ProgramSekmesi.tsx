import React, { useState } from 'react';
import type { Profile } from '../../types.ts';
import { Kart } from './OgrenciProfili.tsx';
import { useAppContext } from '../../contexts/AppContext.ts';
import { BECERILER, kimliktenOge, ogeAnahtari, ogeBul } from '../../data/beceriMenu.ts';
import { getCurrentLanguage } from '../../i18n/index.ts';
import { hedefliOgeler } from '../../utils/hedefler.ts';
import { yeniId } from '../../utils/oduller.ts';
import { GUN_ADLARI, PROGRAM_YAZDIR, SERBEST_ISLER, bitenleriOku, gunListesi, haftaGunu, programOku, programYaz, type OgretmenProgrami, type ProgOge } from '../../utils/ogretmenProgrami.ts';
import { ayarOku, oturumKur } from '../../program/motor.ts';

// Öğretmen programı hazırlama (Paket C). Öğrenci, ana menüdeki Program Modu düğmesinden "Bugünün Programı"nı görür.
// Sıra yukarı/aşağı oklarla (sürükleme tablette güvenilir değil).
const GUNLER = ['1', '2', '3', '4', '5', '6', '7'];
const EN_COK = 12;

const ProgramSekmesi: React.FC<{ ogr: Profile; onYazdir?: () => void }> = ({ ogr, onYazdir }) => {
  const { profile } = useAppContext();
  const isTr = getCurrentLanguage() === 'tr';
  const [v, setV] = useState<OgretmenProgrami>(() => programOku(ogr.id));
  const [gun, setGun] = useState(haftaGunu());
  const [beceri, setBeceri] = useState<string>(() => (hedefliOgeler(ogr.id).size ? 'hedef' : BECERILER[0].id));
  const [serbestAd, setSerbestAd] = useState('');
  const [kopyaAcik, setKopyaAcik] = useState(false);
  const [bilgi, setBilgi] = useState('');
  const anahtarGun = v.tur === 'herGun' ? 'her' : gun;
  const liste = gunListesi(v, gun);
  const bitenler = bitenleriOku(ogr.id);
  const hedefli = hedefliOgeler(ogr.id);

  const kaydet = (y: OgretmenProgrami) => { setV(y); programYaz(ogr.id, y); };
  const listeYaz = (l: ProgOge[]) => kaydet({ ...v, gunler: { ...v.gunler, [anahtarGun]: l } });
  const ekle = (o: Omit<ProgOge, 'id'>) => { if (liste.length < EN_COK) listeYaz([...liste, { ...o, id: yeniId() }]); };
  const tasi = (i: number, y: number) => { const l = [...liste]; const [x] = l.splice(i, 1); l.splice(i + y, 0, x); listeYaz(l); };
  // Süre: yok → 5 → 10 → 15 → yok (dolunca yalnız uyarı; etkinlik kapanmaz)
  const sureDegistir = (i: number) => { const l = [...liste]; const s = l[i].sure; l[i] = { ...l[i], sure: !s ? 5 : s === 5 ? 10 : s === 10 ? 15 : undefined }; listeYaz(l); };
  const goster = (m: string) => { setBilgi(m); setTimeout(() => setBilgi(''), 2500); };

  const otomatik = () => {
    try {
      const o = oturumKur(profile.activityStats, ayarOku(ogr.id), ogr.id);
      const yeni: ProgOge[] = [];
      for (const x of o) {
        const a = kimliktenOge(String(x.id)); const b = a && ogeBul(a);
        if (b && !yeni.some((y) => y.anahtar === a)) yeni.push({ id: yeniId(), tur: 'oge', anahtar: a, beceri: b.beceri.id, ad: b.oge.baslik, emoji: b.oge.emoji });
      }
      if (!yeni.length) { goster('Öneri bulunamadı.'); return; }
      listeYaz([...liste, ...yeni].slice(0, EN_COK)); goster(`${yeni.length} etkinlik eklendi.`);
    } catch { goster('Öneri bulunamadı.'); }
  };
  const herGuneUygula = () => { kaydet({ ...v, gunler: { ...v.gunler, ...Object.fromEntries(GUNLER.map((g) => [g, liste.map((o) => ({ ...o, id: yeniId() }))])) } }); goster(`${GUN_ADLARI[gun]} bütün haftaya kopyalandı.`); };
  const ogrenciyeKopyala = (id: string, ad: string) => { programYaz(id, { ...v, gunler: JSON.parse(JSON.stringify(v.gunler)) }); setKopyaAcik(false); goster(`Program ${ad} için kopyalandı.`); };

  const sec = beceri === 'hedef' ? null : BECERILER.find((b) => b.id === beceri);
  const secenekler = sec
    ? sec.ogeler.filter((g) => !g.sadeceTr || isTr).filter((g, i, a) => a.findIndex((x) => ogeAnahtari(x) === ogeAnahtari(g)) === i).map((g) => ({ g, b: sec.id }))
    : [...hedefli].map((a) => ogeBul(a)).filter(Boolean).map((x) => ({ g: x!.oge, b: x!.beceri.id }));

  return (
    <>
      <Kart baslik={`${ogr.name} için program`} sag={bilgi && <span className="text-xs font-black text-emerald-600">{bilgi}</span>}>
        <input value={v.ad || ''} onChange={(e) => kaydet({ ...v, ad: e.target.value.slice(0, 40) })} placeholder="Program adı (isteğe bağlı), ör. Pazartesi eğitim programı"
          className="mb-2 w-full rounded-xl border-2 border-slate-200 px-3 py-1.5 text-sm font-bold text-slate-800 placeholder:font-semibold placeholder:text-slate-400" aria-label="Program adı" />
        <div className="mb-2 flex flex-wrap gap-2">
          <div className="flex rounded-full bg-slate-100 p-1" role="radiogroup" aria-label="Program türü">
            {([['herGun', 'Her gün aynı'], ['haftalik', 'Gün gün']] as const).map(([id, ad]) => (
              <button key={id} role="radio" aria-checked={v.tur === id} onClick={() => kaydet({ ...v, tur: id })}
                className={`rounded-full px-3 py-1 text-sm font-black ${v.tur === id ? 'bg-white text-sky-700 shadow' : 'text-slate-500'}`}>{ad}</button>
            ))}
          </div>
          <label className="flex items-center gap-1.5 text-sm font-bold text-slate-600">
            <input type="checkbox" className="h-5 w-5" checked={v.sirayla} onChange={(e) => kaydet({ ...v, sirayla: e.target.checked })} /> Sırayla yapılsın
          </label>
        </div>
        {v.tur === 'haftalik' && (
          <div className="mb-2 flex gap-1 overflow-x-auto">
            {GUNLER.map((g) => (
              <button key={g} onClick={() => setGun(g)} aria-pressed={gun === g}
                className={`shrink-0 rounded-lg border-2 px-2 py-1 text-xs font-black ${gun === g ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-200 text-slate-600'}`}>
                {GUN_ADLARI[g].slice(0, 3)}{g === haftaGunu() ? ' •' : ''} <span className="text-slate-400">{(v.gunler[g] || []).length}</span>
              </button>
            ))}
          </div>
        )}
        {liste.length === 0 && <p className="rounded-xl bg-slate-50 p-3 text-center text-sm font-semibold text-slate-500">Program boş. Aşağıdan etkinlik ya da serbest iş ekleyin{v.tur === 'haftalik' ? ` (${GUN_ADLARI[gun]})` : ''}.</p>}
        <ol className="space-y-1.5">
          {liste.map((o, i) => (
            <li key={o.id} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5">
              <span className="w-5 text-center text-sm font-black text-slate-400">{i + 1}</span>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xl" aria-hidden>{o.emoji}</span>
              <span className="min-w-0 flex-1 text-sm font-black text-slate-800">
                {o.ad} {o.tur === 'serbest' && <span className="text-[10px] font-bold text-slate-400">· uygulama dışı</span>}
                {(v.tur === 'herGun' || gun === haftaGunu()) && bitenler.includes(o.id) && <span className="ml-1 text-xs text-emerald-600">✓ bugün bitti</span>}
              </span>
              {o.tur === 'oge' && <button onClick={() => sureDegistir(i)} className={`h-8 shrink-0 rounded-lg px-1.5 text-xs font-black ${o.sure ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-400'}`} aria-label={`${o.ad} süresi: ${o.sure ? `${o.sure} dakika` : 'yok'}`}>⏱ {o.sure ? `${o.sure} dk` : '–'}</button>}
              <button disabled={i === 0} onClick={() => tasi(i, -1)} className="h-8 w-8 rounded-lg bg-slate-100 font-black text-slate-600 disabled:opacity-30" aria-label={`${o.ad} yukarı`}>↑</button>
              <button disabled={i === liste.length - 1} onClick={() => tasi(i, 1)} className="h-8 w-8 rounded-lg bg-slate-100 font-black text-slate-600 disabled:opacity-30" aria-label={`${o.ad} aşağı`}>↓</button>
              <button onClick={() => listeYaz(liste.filter((x) => x.id !== o.id))} className="h-8 w-8 rounded-lg bg-rose-50 font-black text-rose-500" aria-label={`${o.ad} çıkar`}>✕</button>
            </li>
          ))}
        </ol>
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={otomatik} className="rounded-full bg-sky-50 px-3 py-1.5 text-xs font-black text-sky-700 ring-1 ring-sky-200 active:scale-95">✨ Otomatik doldur</button>
          {v.tur === 'haftalik' && liste.length > 0 && <button onClick={herGuneUygula} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700 active:scale-95">{GUN_ADLARI[gun]}'yi bütün haftaya uygula</button>}
          {onYazdir && liste.length > 0 && <button onClick={() => { try { sessionStorage.setItem(PROGRAM_YAZDIR, JSON.stringify({ ogr: ogr.id, gun: anahtarGun })); } catch { /* yok say */ } onYazdir(); }}
            className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-700 ring-1 ring-emerald-200 active:scale-95">🖨️ Görsel program yazdır</button>}
          {profile.profiles.length > 1 && <button onClick={() => setKopyaAcik((x) => !x)} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700 active:scale-95">👥 Başka öğrenciye kopyala</button>}
          {liste.length > 0 && <button onClick={() => listeYaz([])} className="rounded-full px-3 py-1.5 text-xs font-black text-rose-500 active:scale-95">Listeyi temizle</button>}
        </div>
        {kopyaAcik && (
          <div className="mt-2 flex flex-wrap gap-1.5 rounded-xl bg-slate-50 p-2">
            <span className="text-xs font-bold text-slate-500">Kime? (onun programının yerine geçer)</span>
            {profile.profiles.filter((p) => p.id !== ogr.id).map((p) => (
              <button key={p.id} onClick={() => ogrenciyeKopyala(p.id, p.name)} className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-700 ring-1 ring-slate-300 active:scale-95">{p.name}</button>
            ))}
          </div>
        )}
      </Kart>

      <Kart baslik="Programa ekle" sag={liste.length >= EN_COK && <span className="text-xs font-bold text-amber-600">en çok {EN_COK} öğe</span>}>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {hedefli.size > 0 && <button onClick={() => setBeceri('hedef')} className={`rounded-full border-2 px-2.5 py-1 text-xs font-black ${beceri === 'hedef' ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-200 text-slate-600'}`}>🎯 Hedefler</button>}
          {BECERILER.map((b) => (
            <button key={b.id} onClick={() => setBeceri(b.id)} className={`rounded-full border-2 px-2.5 py-1 text-xs font-black ${beceri === b.id ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-200 text-slate-600'}`}>{b.emoji} {b.baslik}</button>
          ))}
          <button onClick={() => setBeceri('serbest')} className={`rounded-full border-2 px-2.5 py-1 text-xs font-black ${beceri === 'serbest' ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-200 text-slate-600'}`}>🍽️ Uygulama dışı</button>
        </div>
        {beceri === 'serbest' ? (
          <>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {SERBEST_ISLER.map(([ad, emoji]) => (
                <button key={ad} onClick={() => ekle({ tur: 'serbest', ad, emoji })} className="flex items-center gap-1.5 rounded-xl border-2 border-slate-200 px-2 py-1.5 text-left text-xs font-bold text-slate-700 active:scale-95">
                  <span aria-hidden>＋</span><span aria-hidden>{emoji}</span>{ad}
                </button>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input value={serbestAd} onChange={(e) => setSerbestAd(e.target.value)} placeholder="Kendi işiniz (ör. Servis)" maxLength={24} className="min-w-0 flex-1 rounded-xl border-2 border-slate-300 px-2 py-1.5 text-sm font-semibold outline-none focus:border-sky-500" />
              <button disabled={!serbestAd.trim()} onClick={() => { ekle({ tur: 'serbest', ad: serbestAd.trim(), emoji: '📌' }); setSerbestAd(''); }} className="rounded-xl bg-sky-500 px-3 text-sm font-black text-white disabled:bg-slate-300">Ekle</button>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {secenekler.length === 0 && <p className="col-span-full text-sm font-semibold text-slate-500">Hedefe bağlı etkinlik yok.</p>}
            {secenekler.map(({ g, b }) => {
              const a = ogeAnahtari(g), sayi = liste.filter((x) => x.anahtar === a).length;
              return (
                <button key={a} onClick={() => ekle({ tur: 'oge', anahtar: a, beceri: b, ad: g.baslik, emoji: g.emoji })}
                  className={`flex items-center gap-1.5 rounded-xl border-2 px-2 py-1.5 text-left text-xs font-bold active:scale-95 ${sayi ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-700'}`}>
                  <span aria-hidden>{sayi ? '✓' : '＋'}</span><span aria-hidden>{g.emoji}</span><span className="leading-tight">{g.baslik}</span>
                  {hedefli.has(a) && <span className="ml-auto" aria-label="hedef">🎯</span>}
                </button>
              );
            })}
          </div>
        )}
      </Kart>
      <p className="px-1 text-center text-xs font-semibold text-slate-400">Öğrenci programı ana menüdeki öğrenci kartında "▶ Bugünün Programı" düğmesinden görür. Program Modu ayrı kalır.</p>
    </>
  );
};

export default ProgramSekmesi;
