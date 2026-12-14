import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { GercekSesAyari, gercekSesAcik, gercekSesCalDurdurulur, gercekSesDur } from './gercekSes.tsx';
import { DINLE_GERCEK } from '../../data/gercekSesler.ts';
import { GERCEK_HAZIR } from '../../data/gercekHazir.ts';
import { OyunCercevesi } from '../oyunKiti/OyunKiti.tsx';
import { speak } from '../../services/speechService.ts';
import { DUYGULAR, DURUMLAR, ZAMIR_GRUPLARI, zamirSoru, MEVSIMLER, EYLEMLER, DINLE_SESLER, dinleSoru, type Duygu } from './ozelVeri.ts';
import { SecimOyunu, Sekmeler, karistir, sikKur, konus, type Tur } from './ozelOrtak.tsx';
import { soundImitationImages } from '../../services/database/soundImitationImages.ts';
import { nesneUrl } from '../../services/nesneGorsel.ts';

// Özel eğitim etkinlikleri (Kaan, 2026-10-29). Menüden "ekran" adıyla açılır (beceriMenu.ts → AppRouter).
const SosyalOyku = lazy(() => import('./SosyalOyku.tsx'));
const OzBakim = lazy(() => import('./OzBakim.tsx'));
const KediyiBul = lazy(() => import('./KediyiBul.tsx'));
const KediyiYakala = lazy(() => import('./KediyiYakala.tsx'));
const SesinYeri = lazy(() => import('./SesinYeri.tsx'));
const IslevselOkuma = lazy(() => import('./IslevselOkuma.tsx'));
const OkumaYontemiEkrani = lazy(() => import('../okuma/OkumaYontemiEkrani.tsx')); // ELAKİN / ANETİL (Gökhan Hoca 2026-12-07)
const YonergeTakibi = lazy(() => import('./YonergeTakibi.tsx'));
const Toplama = lazy(() => import('./Toplama.tsx'));
const GunlerAylar = lazy(() => import('./GunlerAylar.tsx'));
const Paralar = lazy(() => import('./Paralar.tsx'));
const Cikarma = lazy(() => import('./Matematik.tsx').then(m => ({ default: m.Cikarma })));
const SayiNesne = lazy(() => import('./Matematik.tsx').then(m => ({ default: m.SayiNesne })));
const HangisiBuyuk = lazy(() => import('./Matematik.tsx').then(m => ({ default: m.HangisiBuyuk })));
const DokunSay = lazy(() => import('./DokunSay.tsx').then(m => ({ default: m.DokunSay }))); // Gökhan Hoca 2026-12-07
const RakamEslestirme = lazy(() => import('./Matematik.tsx').then(m => ({ default: m.RakamEslestirme })));
const Oruntu = lazy(() => import('./Oruntu.tsx'));
const SerbestCizim = lazy(() => import('./SerbestCizim.tsx'));
const Bilgilerim = lazy(() => import('./Bilgilerim.tsx'));
const BeniTaklitEt = lazy(() => import('./Taklit.tsx'));
const KimdenYardim = lazy(() => import('./KimdenYardim.tsx'));
const BuTehlikeliMi = lazy(() => import('./Guvenlik.tsx').then((m) => ({ default: m.BuTehlikeliMi })));
const SepetYakala = lazy(() => import('./ElGoz.tsx').then((m) => ({ default: m.SepetYakala })));
const YoldanTasi = lazy(() => import('./ElGoz.tsx').then((m) => ({ default: m.YoldanTasi })));
const CumleOku = lazy(() => import('./OkumaAnlama.tsx').then((m) => ({ default: m.CumleOku })));
const OkuduguAnla = lazy(() => import('./OkumaAnlama.tsx').then((m) => ({ default: m.OkuduguAnla })));
const CalgilariTani = lazy(() => import('./Calgilar.tsx').then((m) => ({ default: m.CalgilariTani })));
const CalgiCal = lazy(() => import('./Calgilar.tsx').then((m) => ({ default: m.CalgiCal })));
const SayiEslestirme = lazy(() => import('./Matematik.tsx').then(m => ({ default: m.SayiEslestirme })));
const RitimTaklit = lazy(() => import('./Duygusal.tsx').then(m => ({ default: m.RitimTaklit })));
const NefesAl = lazy(() => import('./Duygusal.tsx').then(m => ({ default: m.NefesAl })));
const BugunNasilim = lazy(() => import('./Duygusal.tsx').then(m => ({ default: m.BugunNasilim })));
const ZihinKurami = lazy(() => import('./ZihinKurami.tsx'));
const SoruSetiEkrani = lazy(() => import('./SoruSetiEkrani.tsx'));
const SoyleBakalim = lazy(() => import('./SoyleBakalim.tsx'));
const KesYapistir = lazy(() => import('../worksheets/KesYapistir.tsx'));
const SakinSesler = lazy(() => import('./Mola.tsx').then(m => ({ default: m.SakinSesler })));
const DuygumaGoreMola = lazy(() => import('./Mola.tsx').then(m => ({ default: m.DuygumaGoreMola })));

export type OzelEkranId = 'sosyalOyku' | 'ozBakim' | 'nasilHisseder' | 'benSenO' | 'mevsimler' | 'kediyiBul' | 'sesinYeri' | 'islevselOkuma' | 'okumaElakin' | 'okumaAnetil'
  | 'neYapiyor' | 'yonerge' | 'dinleBul' | 'toplama' | 'gunlerAylar' | 'paralar' | 'kediyiYakala' | 'cikarma' | 'sayiNesne' | 'hangisiBuyuk' | 'rakamEslestirme' | 'sayiEslestirme' | 'oruntu' | 'sepetYakala' | 'serbestCizim' | 'bilgilerim' | 'tehlikeli' | 'taklit' | 'kimdenYardim' | 'yoldanTasi' | 'cumleOku' | 'okuduguAnla' | 'calgiTani' | 'calgiCal' | 'ritim' | 'nefes' | 'nasilim' | 'sakinSesler' | 'molaDuygu' | 'kesYapistir' | 'zihinKurami' | 'soyleBakalim' | 'dokunSay' | `soru:${string}` | `oyku:${string}`; // soru:<set> Şenda Hoca soru setleri; oyku:<id> tek öyküyü açar (Sosyal Beceriler)

// --- Ne yapıyor? Eylem fotoğrafları: Tanı (dokun, dinle) + Soru ("Kim uyuyor?") ---
const NeYapiyor: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [sekme, setSekme] = useState<'tani' | 'soru'>('tani');
  const ust = <Sekmeler secili={sekme} sekmeler={[['tani', '👀 Tanı'], ['soru', '❓ Soru']]} onSec={setSekme} />;
  if (sekme === 'soru') return (
    <SecimOyunu oyunId="neYapiyor" sayacAdi="Ne Yapıyor?" baslik="Ne Yapıyor?" emoji="🏃" onBack={onBack} ust={ust}
      secenekSayilari={[2, 3, 4]}
      turlariKur={(n) => karistir(EYLEMLER).slice(0, 10).map((e): Tur => ({
        soru: e.soru, dogruId: e.id, dogruSoz: e.dogru,
        secenekler: sikKur(e, EYLEMLER, n).map(x => ({ id: x.id, url: x.url })),
      }))} />
  );
  return (
    <OyunCercevesi baslik="Ne Yapıyor?" emoji="🏃" onBack={onBack} yonerge="Resme dokun, dinle.">
      <div className="absolute inset-0 flex flex-col gap-3 px-3 pb-3 overflow-y-auto">
        {ust}
        <div className="grid grid-cols-2 sm:grid-cols-3 landscape:grid-cols-4 gap-3 w-full max-w-4xl mx-auto">
          {EYLEMLER.map(e => (
            <button key={e.id} onClick={() => speak(e.soz)} className="rounded-3xl bg-white shadow-lg overflow-hidden active:scale-95">
              <img src={e.url} alt="" draggable={false} className="w-full aspect-square object-cover" />
              <span className="block py-1.5 px-1 text-lg font-black text-slate-800 leading-tight">{e.soz.replace(/\.$/, '')}</span>
            </button>
          ))}
        </div>
      </div>
    </OyunCercevesi>
  );
};

// --- Dinle, bul: Gökçe sesi taklit eder ("Hav hav. Bu ses kimin?"), çocuk resmi bulur ---
// Gerçek ses (Gökhan Hoca 2026-12-05): dosyası olan seste Gökçe "hav hav" demez, gerçek ses çalar; ayardan kapatılınca eski hâl.
const GercekDinleSahne: React.FC<{ dosya: string }> = ({ dosya }) => {
  const [caliyor, setCaliyor] = useState(false);
  const cal = async () => { setCaliyor(true); await gercekSesCalDurdurulur(dosya); setCaliyor(false); };
  useEffect(() => {
    const z = setTimeout(() => void cal(), 1700);
    const kes = (e: PointerEvent) => { if (!(e.target as Element).closest?.('[aria-label="Dinle"]')) { clearTimeout(z); gercekSesDur(); } };
    document.addEventListener('pointerdown', kes, true);
    return () => { clearTimeout(z); gercekSesDur(); document.removeEventListener('pointerdown', kes, true); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <button onClick={() => void cal()} aria-label="Dinle"
      className={`flex h-28 w-28 sm-landscape:h-24 sm-landscape:w-24 items-center justify-center rounded-full bg-white text-6xl shadow-xl active:scale-95 ${caliyor ? 'ring-8 ring-sky-300 animate-pulse' : ''}`}>🔊</button>
  );
};
const GERCEK_DOSYA = new Map(DINLE_GERCEK.filter(([d]) => GERCEK_HAZIR.includes(d)).map(([d, k]) => [k, d]));
const DinleBul: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const sesler = useMemo(() => DINLE_SESLER.map(s => {
    const g = soundImitationImages.find(i => i.word === s.kelime);
    return g ? { ...s, url: nesneUrl(g.imageUrl) } : null;
  }).filter((s): s is NonNullable<typeof s> => !!s), []);
  const [ayarNo, setAyarNo] = useState(0); // ayar değişince sorular yeniden kurulur
  const gercek = GERCEK_DOSYA.size > 0 && gercekSesAcik();
  const ust = GERCEK_DOSYA.size > 0 ? <div onClick={() => setTimeout(() => setAyarNo((x) => x + 1), 50)}><GercekSesAyari /></div> : undefined;
  return (
    <SecimOyunu key={ayarNo} oyunId="dinleBul" sayacAdi="Dinle, Bul" baslik="Dinle, Bul" emoji="👂" onBack={onBack} ust={ust}
      secenekSayilari={[2, 3, 4]}
      turlariKur={(n) => karistir(sesler).slice(0, 10).map((s): Tur => {
        const dosya = gercek ? GERCEK_DOSYA.get(s.kelime) : undefined;
        return {
          soru: dosya ? (s.hayvan ? 'Bu ses kimin?' : 'Bu ses neyin?') : dinleSoru(s), dogruId: s.kelime, dogruSoz: `Evet, bu ${s.kelime}.`,
          ...(dosya ? { sahne: <GercekDinleSahne dosya={dosya} />, yanYana: true } : {}),
          secenekler: sikKur(s, sesler, n, (a, b) => a.kelime === b.kelime || a.ses === b.ses).map(x => ({ id: x.kelime, url: x.url })),
        };
      })} />
  );
};

// --- Nasıl hisseder? Durum resmi + duygu yüzleri (2 → 3 → 4 şık) ---
const NasilHisseder: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <SecimOyunu oyunId="nasilHisseder" sayacAdi="Nasıl Hisseder?" baslik="Nasıl Hisseder?" emoji="😊" onBack={onBack}
    secenekSayilari={[2, 3, 4]}
    turlariKur={(n) => karistir(DURUMLAR).map((d): Tur => ({
      soru: `${d.durum} Nasıl hisseder?`, gorsel: d.url, dogruId: d.duygu, dogruSoz: d.dogru,
      secenekler: sikKur<Duygu>(d.duygu, Object.keys(DUYGULAR) as Duygu[], n).map(id => ({ id, emoji: DUYGULAR[id].emoji, yazi: DUYGULAR[id].ad })),
    }))} />
);

// --- Ben, sen, o ---
const BenSenO: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [sekme, setSekme] = useState<'tani' | 'soru'>('tani');
  const ust = <Sekmeler secili={sekme} sekmeler={[['tani', '👀 Tanı'], ['soru', '❓ Soru']]} onSec={setSekme} />;
  if (sekme === 'soru') return (
    <SecimOyunu oyunId="benSenO" sayacAdi="Ben, Sen, O" baslik="Ben, Sen, O" emoji="👉" onBack={onBack} ust={ust}
      secenekSayilari={[2, 3]}
      turlariKur={(n) => karistir(ZAMIR_GRUPLARI.flatMap(grup => grup.map(z => ({ z, grup })))).map(({ z, grup }): Tur => ({
        soru: zamirSoru(z), dogruId: z.id, dogruSoz: `Evet! ${z.soz}`,
        secenekler: sikKur(z, grup, n).map(x => ({ id: x.id, url: x.url })),
      }))} />
  );
  return (
    <OyunCercevesi baslik="Ben, Sen, O" emoji="👉" onBack={onBack} yonerge="Resme dokun, dinle.">
      <div className="absolute inset-0 flex flex-col gap-3 px-3 pb-3 overflow-y-auto">
        {ust}
        {ZAMIR_GRUPLARI.map((grup, gi) => (
          <div key={gi} className="grid grid-cols-3 gap-3 w-full max-w-2xl mx-auto">
            {grup.map(z => (
              <button key={z.id} onClick={() => speak(z.soz)} className="rounded-3xl bg-white shadow-lg overflow-hidden active:scale-95">
                <img src={z.url} alt="" draggable={false} className="w-full aspect-square object-cover" />
                <span className="block py-1.5 text-2xl font-black text-slate-800">{z.ad}</span>
              </button>
            ))}
          </div>
        ))}
        <p className="text-xs text-slate-500 text-center max-w-md mx-auto">Gerçek hayatta da gösterin: kendinizi gösterip "ben", çocuğu gösterip "sen" deyin. Zamirler çocuğun bakış açısına göre değişir; bol tekrar gerekir.</p>
      </div>
    </OyunCercevesi>
  );
};

// --- Mevsimler ---
const Mevsimler: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [sekme, setSekme] = useState<'tani' | 'soru'>('tani');
  const ust = <Sekmeler secili={sekme} sekmeler={[['tani', '👀 Tanı'], ['soru', '❓ Soru']]} onSec={setSekme} />;
  if (sekme === 'soru') return (
    <SecimOyunu oyunId="mevsimler" sayacAdi="Mevsimler" baslik="Mevsimler" emoji="🍂" onBack={onBack} ust={ust}
      secenekSayilari={[2, 3, 4]}
      turlariKur={(n) => karistir(MEVSIMLER.flatMap(m => (['agac', 'cocuk'] as const).map(tur => ({ m, tur })))).map(({ m, tur }): Tur => ({
        soru: `Hangisi ${m.ad.toLocaleLowerCase('tr-TR')}?`, dogruId: m.id, dogruSoz: `Evet! ${tur === 'agac' ? m.agacSoz : m.cocukSoz}`,
        secenekler: sikKur(m, MEVSIMLER, n).map(x => ({ id: x.id, url: x[tur] })),
      }))} />
  );
  return (
    <OyunCercevesi baslik="Mevsimler" emoji="🍂" onBack={onBack} yonerge="Resme dokun, dinle.">
      <div className="absolute inset-0 flex flex-col gap-3 px-3 pb-3 overflow-y-auto">
        {ust}
        <div className="grid grid-cols-1 sm:grid-cols-2 landscape:grid-cols-2 gap-3 w-full max-w-4xl mx-auto">
          {MEVSIMLER.map(m => (
            <div key={m.id} className="rounded-3xl bg-white shadow-lg p-2">
              <div className="text-2xl font-black text-slate-800 px-1 pb-1">{m.emoji} {m.ad}</div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => speak(m.agacSoz)} className="active:scale-95"><img src={m.agac} alt="" draggable={false} className="w-full aspect-square object-cover rounded-2xl" /></button>
                <button onClick={() => speak(m.cocukSoz)} className="active:scale-95"><img src={m.cocuk} alt="" draggable={false} className="w-full aspect-square object-cover rounded-2xl" /></button>
              </div>
            </div>
          ))}
        </div>
        <button onClick={async () => { for (const m of MEVSIMLER) await konus(m.ad); }} className="self-center px-5 py-3 rounded-full bg-white shadow font-black text-slate-700 active:scale-95">🔊 İlkbahar, yaz, sonbahar, kış</button>
      </div>
    </OyunCercevesi>
  );
};

// onAc: başka bir menü öğesini açar (Duyguma Göre Mola'dan Baloncuk, Koyun… oyunları)
const OzelEkran: React.FC<{ ekran: OzelEkranId; onBack: () => void; onAc?: (anahtar: string) => void }> = ({ ekran, onBack, onAc }) => (
  <Suspense fallback={null}>
    {ekran === 'sosyalOyku' && <SosyalOyku onBack={onBack} />}
    {ekran.startsWith('oyku:') && <SosyalOyku onBack={onBack} basla={ekran.slice(5)} />}
    {ekran === 'ozBakim' && <OzBakim onBack={onBack} />}
    {ekran === 'kediyiBul' && <KediyiBul onBack={onBack} />}
    {ekran === 'kediyiYakala' && <KediyiYakala onBack={onBack} />}
    {ekran === 'nasilHisseder' && <NasilHisseder onBack={onBack} />}
    {ekran === 'benSenO' && <BenSenO onBack={onBack} />}
    {ekran === 'mevsimler' && <Mevsimler onBack={onBack} />}
    {ekran === 'sesinYeri' && <SesinYeri onBack={onBack} />}
    {ekran === 'islevselOkuma' && <IslevselOkuma onBack={onBack} />}
    {ekran === 'okumaElakin' && <OkumaYontemiEkrani yontemId="elakin" onBack={onBack} />}
    {ekran === 'okumaAnetil' && <OkumaYontemiEkrani yontemId="anetil" onBack={onBack} />}
    {ekran === 'cumleOku' && <CumleOku onBack={onBack} />}
    {ekran === 'okuduguAnla' && <OkuduguAnla onBack={onBack} />}
    {ekran === 'calgiTani' && <CalgilariTani onBack={onBack} />}
    {ekran === 'calgiCal' && <CalgiCal onBack={onBack} />}
    {ekran === 'neYapiyor' && <NeYapiyor onBack={onBack} />}
    {ekran === 'yonerge' && <YonergeTakibi onBack={onBack} />}
    {ekran === 'dinleBul' && <DinleBul onBack={onBack} />}
    {ekran === 'toplama' && <Toplama onBack={onBack} />}
    {ekran === 'gunlerAylar' && <GunlerAylar onBack={onBack} />}
    {ekran === 'paralar' && <Paralar onBack={onBack} />}
    {ekran === 'cikarma' && <Cikarma onBack={onBack} />}
    {ekran === 'sayiNesne' && <SayiNesne onBack={onBack} />}
    {ekran === 'hangisiBuyuk' && <HangisiBuyuk onBack={onBack} />}
    {ekran === 'rakamEslestirme' && <RakamEslestirme onBack={onBack} />}
    {ekran === 'dokunSay' && <DokunSay onBack={onBack} />}
    {ekran === 'sayiEslestirme' && <SayiEslestirme onBack={onBack} />}
    {ekran === 'oruntu' && <Oruntu onBack={onBack} />}
    {ekran === 'sepetYakala' && <SepetYakala onBack={onBack} />}
    {ekran === 'serbestCizim' && <SerbestCizim onBack={onBack} />}
    {ekran === 'bilgilerim' && <Bilgilerim onBack={onBack} />}
    {ekran === 'tehlikeli' && <BuTehlikeliMi onBack={onBack} />}
    {ekran === 'taklit' && <BeniTaklitEt onBack={onBack} />}
    {ekran === 'kimdenYardim' && <KimdenYardim onBack={onBack} />}
    {ekran === 'yoldanTasi' && <YoldanTasi onBack={onBack} />}
    {ekran === 'ritim' && <RitimTaklit onBack={onBack} />}
    {ekran === 'nefes' && <NefesAl onBack={onBack} />}
    {ekran === 'nasilim' && <BugunNasilim onBack={onBack} />}
    {ekran === 'sakinSesler' && <SakinSesler onBack={onBack} />}
    {ekran === 'kesYapistir' && <KesYapistir onBack={onBack} />}
    {ekran === 'zihinKurami' && <ZihinKurami onBack={onBack} />}
    {ekran === 'soyleBakalim' && <SoyleBakalim onBack={onBack} />}
    {ekran.startsWith('soru:') && <SoruSetiEkrani setId={ekran.slice(5)} onBack={onBack} />}
    {ekran === 'molaDuygu' && <DuygumaGoreMola onBack={onBack} onAc={onAc} />}
  </Suspense>
);

export default OzelEkran;
