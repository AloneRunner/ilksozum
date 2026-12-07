import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OyunCercevesi, Kutlama, OyunSonu, useSeviye } from '../oyunKiti/OyunKiti.tsx';
import { speak, playEffect } from '../../services/speechService.ts';
import { etkinlikSay, basariSay } from '../../services/sayac.ts';
import { oturumYaz } from '../../utils/raporKayit.ts';
import { RUTINLER, type Rutin } from './ozelVeri.ts';
import { SecimKarti, Sekmeler, karistir, konus, bekle } from './ozelOrtak.tsx';
import RutinIzle from './RutinIzle.tsx';
import { basamakEkleOnerisi, cocugunMu, zincirOku, zincirYaz, ZINCIR_ACIKLAMA, type BasamakDurumu, type ZincirKayit, type ZincirModu } from '../../utils/zincirleme.ts';
import { BECERI_RUTINLERI, RUTIN_GRUP_ADLARI, rutinHazir, ozelUrl, type RutinGrup } from '../../data/hocaIcerik2.ts';

// Gökhan Hoca 2026-12-05: ayrıntılı beceri basamakları (hocaIcerik2.ts). Bir rutinin bütün görselleri gelince ayrıntılı
// hâli kullanılır; gelmediyse eski kısa hâli (varsa); ikisi de yoksa rutin görünmez. Rutinler Temizlik / Giyinme / Yemek / Ev İşleri.
const GRUPLU: { grup: RutinGrup; rutinler: Rutin[] }[] = (() => {
  const l: { grup: RutinGrup; rutinler: Rutin[] }[] = [];
  for (const r of BECERI_RUTINLERI) {
    const rutin: Rutin | undefined = rutinHazir(r)
      ? { id: r.id, emoji: r.emoji, ad: r.ad, adimlar: r.adimlar.map((a) => ({ url: ozelUrl(a.gorsel), yazi: a.yazi, soz: a.soz })) }
      : RUTINLER.find((x) => x.id === r.id);
    if (!rutin) continue;
    let g = l.find((x) => x.grup === r.grup); if (!g) l.push(g = { grup: r.grup, rutinler: [] });
    g.rutinler.push(rutin);
  }
  return l;
})();

// Sırala en çok 6 kartla oynanır: uzun rutin eşit bölümlere ayrılır, her oyunda sıradaki bölüm
const SIRALA_EN_COK = 6;
const bolumler = <T,>(l: T[]): T[][] => {
  const n = Math.ceil(l.length / SIRALA_EN_COK), boy = Math.ceil(l.length / n);
  return Array.from({ length: n }, (_, i) => l.slice(i * boy, (i + 1) * boy));
};

// Kendine bakım: el yıkama, diş fırçalama, dışarı çıkmaya hazırlanma.
// "Adım Adım": görsel çizelge, gerçek işi yaparken kart kart ilerlenir (Tuvalet Zamanı gibi).
// "Sırala": kartları sıraya koy; hatasız (yanlış kart sallanır, 2 yanlıştan sonra doğru kart parlar).
// Kolay seviyede ilk adımlar yerinde gelir, son 3 kart dizilir; iki kez hatasız olunca hepsi dizilir.
type Sekme = 'izle' | 'adim' | 'sirala';
// ▶ İzle (RutinIzle.tsx) 2026-12-07 denendi; Gökhan Hoca beklediği gibi bulmadı, "sonra yapalım" → şimdilik kapalı
const IZLE_ACIK = false;

// Görev analizi ve zincirleme (Gökhan Hoca 2026-12-07): tüm görev / ileri / geri. Çocuğun basamağında öğretmen nasıl yaptığını
// işaretler (Yaptım = bağımsız, Yardımla, Yapamadı); öğretmenin basamağında yalnız Devam. Basamak tablosu zamanla yeşile döner.
const DURUM = [
  { ad: 'Bağımsız', renk: 'bg-emerald-500' }, { ad: 'Yardımla', renk: 'bg-amber-400' }, { ad: 'Yapamadı', renk: 'bg-rose-400' },
] as const;

const BasamakTablosu: React.FC<{ rutin: Rutin; z: ZincirKayit }> = ({ rutin, z }) => {
  const son = z.gecmis.slice(-6);
  if (!son.length) return <p className="text-xs text-slate-400 text-center">Tablo, ilk çalışma bitince dolar.</p>;
  return (
    <div className="w-full overflow-x-auto rounded-2xl bg-white/90 p-2 shadow">
      <table className="w-full text-xs">
        <thead><tr className="text-slate-400"><th className="text-left font-bold">Basamak</th>{son.map((g, j) => <th key={j} className="px-0.5 font-bold">{new Date(g.t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'numeric' })}</th>)}</tr></thead>
        <tbody>
          {rutin.adimlar.map((a, i) => (
            <tr key={i} className="border-t border-slate-100">
              <td className="py-0.5 pr-1 font-bold text-slate-600 max-w-[9rem] truncate">{i + 1}. {a.yazi}</td>
              {son.map((g, j) => { const d = g.d[i]; return <td key={j} className="px-0.5"><span title={d === null || d === undefined ? 'Öğretmen yaptı' : DURUM[d].ad} className={`mx-auto block h-4 w-4 rounded ${d === null || d === undefined ? 'bg-slate-200' : DURUM[d].renk}`} /></td>; })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-1 flex flex-wrap justify-center gap-2 text-[10px] font-bold text-slate-500">
        {DURUM.map((d) => <span key={d.ad} className="flex items-center gap-1"><span className={`h-2.5 w-2.5 rounded ${d.renk}`} />{d.ad}</span>)}
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-slate-200" />Öğretmen yaptı</span>
      </div>
    </div>
  );
};

const Adimlar: React.FC<{ rutin: Rutin }> = ({ rutin }) => {
  const n = rutin.adimlar.length;
  const [z, setZ] = useState<ZincirKayit>(() => zincirOku(rutin.id));
  const [adim, setAdim] = useState(0);
  const [kutla, setKutla] = useState(false);
  const [tablo, setTablo] = useState(false);
  const durumlar = useRef<BasamakDurumu[]>([]);
  const mesgul = useRef(false); // kutlama sürerken ikinci dokunuş ikinci kayıt yazmasın
  const a = rutin.adimlar[adim], son = adim === n - 1;
  const k = Math.min(z.k, n);
  const cocugun = cocugunMu(adim, n, z.mod, k);
  const bas = useRef(Date.now());
  useEffect(() => { speak(a.soz); }, [adim]); // eslint-disable-line react-hooks/exhaustive-deps
  const ayarla = (x: Partial<ZincirKayit>) => { const y = { ...z, ...x }; setZ(y); zincirYaz(rutin.id, y); setAdim(0); durumlar.current = []; bas.current = Date.now(); };
  const ileri = async (d: BasamakDurumu) => {
    if (mesgul.current) return;
    durumlar.current[adim] = d;
    if (!son) { setAdim(adim + 1); void playEffect('correct', { volume: 0.25 }); return; }
    mesgul.current = true;
    setKutla(true); etkinlikSay(`Kendine Bakım: ${rutin.ad}`, 'bitti');
    // Rapor: çocuğun basamakları; bağımsız = doğru, yardımla = ipucu, yapamadı = yanlış
    const dl = Array.from({ length: n }, (_, i) => (cocugunMu(i, n, z.mod, k) ? (durumlar.current[i] ?? 0) : null));
    const c = dl.filter((x) => x !== null) as (0 | 1 | 2)[];
    const yeni = { ...z, gecmis: [...z.gecmis, { t: Date.now(), mod: z.mod, d: dl }] };
    setZ(yeni); zincirYaz(rutin.id, yeni);
    const yontem = z.mod === 'tum' ? '' : z.mod === 'ileri' ? ' (ileri zincirleme)' : ' (geri zincirleme)';
    oturumYaz({ ad: `Kendine Bakım: ${rutin.ad}${yontem}`, id: `ozBakim:${rutin.id}`, sure: Math.round((Date.now() - bas.current) / 1000),
      dogru: c.filter((x) => x === 0).length, toplam: c.length, ipucu: c.filter((x) => x === 1).length, yanlis: c.filter((x) => x === 2).length,
      hatalar: dl.map((x, i) => (x === 1 || x === 2 ? rutin.adimlar[i].yazi : '')).filter(Boolean) });
    await konus('Aferin! Hepsini yaptın.'); setKutla(false); setAdim(0); durumlar.current = []; bas.current = Date.now(); mesgul.current = false;
  };
  const oneri = basamakEkleOnerisi(z, n);
  return (
    <div className="flex-1 flex flex-col items-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <span className="text-xs font-bold text-slate-500">Öğretim:</span>
        {([['tum', 'Tüm görev'], ['ileri', 'İleri zincirleme'], ['geri', 'Geri zincirleme']] as [ZincirModu, string][]).map(([m, ad]) => (
          <button key={m} onClick={() => ayarla({ mod: m })} className={`rounded-full px-3 py-1 text-xs font-black ${z.mod === m ? 'bg-sky-500 text-white' : 'bg-white text-slate-600 shadow-sm'}`}>{ad}</button>
        ))}
        {z.mod !== 'tum' && (
          <span className="flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-slate-600 shadow-sm">
            Çocuğun basamağı
            <button onClick={() => ayarla({ k: Math.max(1, k - 1) })} className="h-6 w-6 rounded-full bg-slate-100 font-black" aria-label="Bir basamak azalt">−</button>
            <span className="font-black text-slate-800">{k}/{n}</span>
            <button onClick={() => ayarla({ k: Math.min(n, k + 1) })} className="h-6 w-6 rounded-full bg-slate-100 font-black" aria-label="Bir basamak ekle">+</button>
          </span>
        )}
        <button onClick={() => setTablo(!tablo)} className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 shadow-sm">📊 Basamak tablosu</button>
      </div>
      <p className="text-[11px] text-slate-500 text-center max-w-xl">{ZINCIR_ACIKLAMA[z.mod]}</p>
      {oneri && (
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-emerald-50 px-3 py-1.5 ring-1 ring-emerald-200">
          <span className="text-xs font-bold text-emerald-800">Son 2 çalışmada çocuğun basamakları bağımsız. Bir basamak ekleyelim mi?</span>
          <button onClick={() => ayarla({ k: k + 1 })} className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-black text-white">Ekle</button>
        </div>
      )}
      {tablo && <div className="w-full max-w-2xl"><BasamakTablosu rutin={rutin} z={z} /></div>}
      <div className="flex-1 w-full flex flex-col landscape:flex-row items-center justify-center gap-4">
        {/* genişlik kutuda: resimde olursa kutu resmin gerçek boyuna (1024 px) şişer, masaüstünde düğmeler dışarı taşar */}
        <div className="relative shrink-0 w-[min(100%,46vh)] sm-landscape:w-[min(46vw,52vh)]">
          <img key={adim} src={a.url} alt="" draggable={false} className={`w-full aspect-square object-cover rounded-3xl shadow-xl bg-white ${cocugun ? '' : 'opacity-60 grayscale-[40%]'}`} style={{ animation: 'ok-yildiz .35s ease-out both' }} />
          {z.mod !== 'tum' && <span className={`absolute top-2 left-2 rounded-full px-3 py-1 text-sm font-black text-white shadow ${cocugun ? 'bg-emerald-500' : 'bg-slate-500'}`}>{cocugun ? '🧒 Sen yap' : '🧑‍🏫 Birlikte yapalım'}</span>}
        </div>
        <div className="flex flex-col items-center gap-3">
          <div className="flex gap-1.5">{rutin.adimlar.map((_, i) => <span key={i} className={`w-3 h-3 rounded-full ${i <= adim ? 'bg-emerald-400' : 'bg-slate-200'} ${cocugunMu(i, n, z.mod, k) && z.mod !== 'tum' ? 'ring-2 ring-emerald-600 ring-offset-1' : ''}`} />)}</div>
          <button onClick={() => speak(a.soz)} className="text-3xl sm-landscape:text-2xl font-black text-slate-800 text-center active:scale-95"><span className="text-sky-500 mr-2">{adim + 1}.</span>{a.yazi} <span className="text-xl">🔊</span></button>
          <div className="flex gap-3">
            <button onClick={() => setAdim(adim - 1)} disabled={adim === 0} className="px-5 py-4 rounded-3xl bg-white shadow text-2xl font-black disabled:opacity-30 active:scale-95">◀</button>
            {cocugun
              ? <button onClick={() => void ileri(0)} className="px-7 py-4 rounded-3xl bg-emerald-500 text-white shadow-lg text-2xl font-black active:scale-95">{son ? 'Bitti! ⭐' : 'Yaptım ✓'}</button>
              : <button onClick={() => void ileri(null)} className="px-7 py-4 rounded-3xl bg-slate-500 text-white shadow-lg text-2xl font-black active:scale-95">{son ? 'Bitti! ⭐' : 'Devam ▶'}</button>}
          </div>
          {cocugun && (
            <div className="flex gap-2">
              <button onClick={() => void ileri(1)} className="rounded-2xl bg-amber-100 px-3 py-1.5 text-sm font-black text-amber-800 active:scale-95">Yardımla yaptı</button>
              <button onClick={() => void ileri(2)} className="rounded-2xl bg-rose-100 px-3 py-1.5 text-sm font-black text-rose-700 active:scale-95">Yapamadı</button>
            </div>
          )}
          <p className="text-xs text-slate-500 text-center max-w-xs">Çocuğunuzla adım adım birlikte yapın; her adımda resme bakıp söyleyin.</p>
        </div>
      </div>
      <Kutlama acik={kutla} />
    </div>
  );
};

const Sirala: React.FC<{ rutin: Rutin; onBack: () => void }> = ({ rutin, onBack }) => {
  const parcalar = useMemo(() => bolumler(rutin.adimlar.filter(a => a.sirala !== false)), [rutin]);
  const { seviye, basari, zorlandi } = useSeviye('ozBakimSirala', 1);
  const [oyun, setOyun] = useState(0);
  const parca = oyun % parcalar.length, adimlar = parcalar[parca];
  const once = parcalar.slice(0, parca).reduce((t, p) => t + p.length, 0); // kart numarası rutindeki sırayla
  const hazir = seviye === 0 ? Math.max(0, adimlar.length - 3) : 0;
  const [yerlesen, setYerlesen] = useState(hazir);
  const kartlar = useMemo(() => karistir(adimlar.map((_, i) => i).slice(hazir)), [oyun, hazir, adimlar]);
  const [sallanan, setSallanan] = useState<number | null>(null);
  const [hata, setHata] = useState(0);
  const [kutla, setKutla] = useState(false);
  const [bitti, setBitti] = useState(false);
  const hatasiz = useRef(true);
  const kayit = useRef({ bas: Date.now(), yanlis: 0, ipucu: 0, hatalar: [] as string[] });
  const yonerge = 'Kartları sırayla diz. Önce hangisi?';

  useEffect(() => { setYerlesen(hazir); setHata(0); hatasiz.current = true; kayit.current = { bas: Date.now(), yanlis: 0, ipucu: 0, hatalar: [] }; const z = setTimeout(() => speak(yonerge), 350); return () => clearTimeout(z); }, [oyun]); // eslint-disable-line react-hooks/exhaustive-deps

  const dokun = async (k: number) => {
    if (kutla || k < yerlesen) return;
    if (k !== yerlesen) {
      hatasiz.current = false; setHata(h => h + 1);
      // Rapor: yanlış dokunuş; 2. yanlışta doğru kart parlar (ipucu)
      const kk = kayit.current; kk.yanlis++; if (hata + 1 === 2) kk.ipucu++;
      const ad = adimlar[yerlesen]?.yazi; if (ad && !kk.hatalar.includes(ad)) kk.hatalar.push(ad);
      setSallanan(k); void playEffect('softincorrect', { volume: 0.4 }); setTimeout(() => setSallanan(null), 700);
      return;
    }
    const y = yerlesen + 1;
    setYerlesen(y); setHata(0);
    if (y < adimlar.length) { void playEffect('correct', { volume: 0.3 }); return; }
    if (hatasiz.current) basari(); else zorlandi();
    setKutla(true); await bekle(700); await konus('Aferin! Sıraladın.'); setKutla(false);
    etkinlikSay(`Sırala: ${rutin.ad}`, 'bitti'); basariSay(`Sırala: ${rutin.ad}`, hatasiz.current ? 1 : 0, 1);
    const kk = kayit.current, dizilen = adimlar.length - hazir;
    oturumYaz({ ad: `Sırala: ${rutin.ad}`, id: `ozBakimSirala:${rutin.id}`, sure: Math.round((Date.now() - kk.bas) / 1000), dogru: Math.max(0, dizilen - kk.hatalar.length), toplam: dizilen, ipucu: kk.ipucu, yanlis: kk.yanlis, hatalar: kk.hatalar });
    setBitti(true);
  };

  return (
    <div className="flex-1 flex flex-col items-center"><div className="my-auto w-full flex flex-col items-center gap-3 sm-landscape:gap-2">
      <button onClick={() => speak(yonerge)} className="text-lg sm-landscape:text-base font-black text-slate-700">{yonerge} 🔊</button>
      {parcalar.length > 1 && <span className="text-sm font-bold text-slate-500">Bölüm {parca + 1} / {parcalar.length}</span>}
      <div className="grid gap-2 w-full max-w-3xl sm-landscape:max-w-[140vh]" style={{ gridTemplateColumns: `repeat(${adimlar.length}, minmax(0, 1fr))` }}>
        {adimlar.map((a, i) => (
          <div key={i} className={`relative aspect-square rounded-2xl overflow-hidden ${i < yerlesen ? 'bg-white shadow' : 'border-4 border-dashed ' + (i === yerlesen ? 'border-sky-400 animate-pulse bg-sky-50' : 'border-slate-200 bg-white/60')}`}>
            {i < yerlesen && <img src={a.url} alt="" draggable={false} className="w-full h-full object-cover" style={{ animation: 'ok-yildiz .3s ease-out both' }} />}
            <span className="absolute top-1 left-1 w-7 h-7 rounded-full bg-sky-500 text-white text-sm font-black flex items-center justify-center shadow">{once + i + 1}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3 sm-landscape:gap-2 w-full max-w-3xl">
        {kartlar.filter(k => k >= yerlesen).map(k => (
          <button key={k} onClick={() => void dokun(k)} className={`w-[30%] max-w-[12rem] sm-landscape:w-[26vh] rounded-2xl overflow-hidden bg-white shadow-lg active:scale-95 ${sallanan === k ? 'ok-sallan ring-4 ring-rose-300' : ''} ${hata >= 2 && k === yerlesen ? 'ring-8 ring-amber-300 animate-pulse' : ''}`}>
            <img src={adimlar[k].url} alt={adimlar[k].yazi} draggable={false} className="w-full aspect-square object-cover" />
          </button>
        ))}
      </div>
      <Kutlama acik={kutla} />
      {bitti && <OyunSonu onTekrar={() => { setBitti(false); setOyun(o => o + 1); }} onBack={onBack} />}
    </div></div>
  );
};

const OzBakim: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [rutin, setRutin] = useState<Rutin | null>(null);
  const [sekme, setSekme] = useState<Sekme>('adim');
  useEffect(() => { etkinlikSay('Kendine Bakım', 'acildi'); }, []);

  if (!rutin) return (
    <OyunCercevesi baslik="Kendine Bakım" emoji="🧼" onBack={onBack} yonerge="Ne yapalım? Birini seç.">
      <div className="absolute inset-0 overflow-y-auto px-3 pb-4">
        {GRUPLU.map(({ grup, rutinler }) => (
          <section key={grup} className="max-w-4xl mx-auto mb-4">
            {GRUPLU.length > 1 && <h2 className="mb-2 px-1 text-lg font-black text-slate-700">{RUTIN_GRUP_ADLARI[grup]}</h2>}
            <div className="grid grid-cols-2 landscape:grid-cols-3 gap-3">
              {rutinler.map(r => <SecimKarti key={r.id} url={r.adimlar[r.adimlar.length - 1].url} emoji={r.emoji} ad={r.ad} onClick={() => { setSekme('adim'); setRutin(r); }} />)}
            </div>
          </section>
        ))}
      </div>
    </OyunCercevesi>
  );
  return (
    <OyunCercevesi baslik={rutin.ad} emoji={rutin.emoji} onBack={() => setRutin(null)}>
      <div className="absolute inset-0 flex flex-col gap-3 px-3 pb-3 overflow-y-auto">
        <Sekmeler secili={sekme} sekmeler={[...(IZLE_ACIK ? [['izle', '▶ İzle'] as [Sekme, string]] : []), ['adim', '👣 Adım Adım'], ['sirala', '🔢 Sırala']]} onSec={setSekme} />
        {sekme === 'izle' ? <RutinIzle key={rutin.id} rutin={rutin} onSenYap={() => setSekme('adim')} /> : sekme === 'adim' ? <Adimlar key={rutin.id} rutin={rutin} /> : <Sirala key={rutin.id} rutin={rutin} onBack={() => setRutin(null)} />}
      </div>
    </OyunCercevesi>
  );
};

export default OzBakim;
