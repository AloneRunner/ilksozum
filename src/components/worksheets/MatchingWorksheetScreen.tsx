import React, { useEffect, useMemo, useState } from 'react';
import ArrowLeftIcon from '../icons/ArrowLeftIcon.tsx';
import { imageData } from '../../services/database/imageData.ts';
import { GOLGE_KESIMLERI } from '../../data/golgeListesi.ts';
import { pdfAdiAyarla } from '../../services/sayac.ts';
import { useKagitOlcek, KAGIT_CSS, KagitBasligi } from './kagit.tsx';

// Eşleştirme kâğıtları: Gölge, Parça-Bütün, Yavrusu (baştan yazıldı 2026-12-07).
// Eski hâli emojiyleydi: gölgeler text-shadow ile yapıldığı için kâğıda hiç basılmıyordu (sağ sütun boş çıkıyordu),
// "yavrular" hayvan yüzü emojisiydi (kuzu yerine koç), çıktı 2 sayfaydı ve her çizimde sıra yeniden karışıyordu.
// Şimdi: uygulamadaki gerçek görseller. Gölge ve parça-bütün saydam kesimlerden (/images/golge), yavrular gerçek fotoğraflardan.
// Sayfa 194 × 280 mm (A4 eksi 8 mm kenar) → hep tek sayfa.

type Kip = 'golge' | 'yarim' | 'yavru';
type Oge = { url: string; ad: string; id?: number };

const buyukBas = (s: string) => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);
const karistir = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Gölge oyunuyla aynı liste: saydam kesimi olan nesneler (aynı ada sahip ikinci görsel alınmaz)
const NESNELER = [...GOLGE_KESIMLERI].map((id) => {
  const i = imageData.find((x) => x.id === id);
  return i ? { id, ad: buyukBas(i.word), url: `/images/golge/${id}.webp` } : null;
}).filter((x): x is Oge & { id: number } => !!x).filter((x, i, a) => a.findIndex((y) => y.ad === x.ad) === i);

// Kesimlerin biçimine göre seçim (Python ile ölçüldü 2026-12-07; alfa kutusu en/boy oranı ve doluluk):
// gölgede düz dikdörtgenler (kâğıt, kitap…) ve çok ince nesneler tanınmaz; parça-bütünde ince/uzun nesnenin yarısı anlaşılmaz.
const GOLGE_DISI = new Set([39, 57, 76, 116, 121, 125, 149, 262, 328, 600, 642]);
const YARIM_UYGUN = new Set([5, 13, 16, 29, 32, 34, 36, 43, 54, 55, 72, 73, 75, 88, 92, 101, 103, 110, 111, 114, 115, 118, 128, 129, 130, 134, 135, 137, 153, 156, 170, 171, 180, 206, 208, 227, 255, 268, 276, 278, 281, 295, 311, 329, 333, 356, 383, 429, 916]);
// Parça-bütünde aynı renk grubundan tek nesne (iki sarı yuvarlak meyvenin yarısı karışıyordu)
const RENK_GRUBU: Record<number, string> = { 5: 'turuncu', 13: 'mavi', 16: 'notr', 29: 'notr', 32: 'turuncu', 34: 'mavi', 36: 'kirmizi', 43: 'kirmizi', 54: 'notr', 55: 'sari', 72: 'turuncu', 73: 'turuncu', 75: 'turuncu', 88: 'sari', 92: 'kirmizi', 101: 'turuncu', 103: 'turuncu', 110: 'notr', 111: 'turuncu', 114: 'sari', 115: 'turuncu', 118: 'beyaz', 128: 'kirmizi', 129: 'yesil', 130: 'kirmizi', 134: 'turuncu', 135: 'turuncu', 137: 'sari', 153: 'mavi', 156: 'kirmizi', 170: 'yesil', 171: 'kirmizi', 180: 'turuncu', 206: 'mavi', 208: 'turuncu', 227: 'kirmizi', 255: 'mavi', 268: 'mor', 276: 'turuncu', 278: 'kirmizi', 281: 'notr', 295: 'sari', 311: 'yesil', 329: 'turuncu', 333: 'turuncu', 356: 'kirmizi', 383: 'notr', 429: 'turuncu', 916: 'turuncu' };
const nesneler = (kip: Kip) => NESNELER.filter((o) => (kip === 'yarim' ? YARIM_UYGUN.has(o.id) : !GOLGE_DISI.has(o.id)));

// Yetişkin → yavru (halKavramlar YAVRU_YETISKIN fotoğrafları). "Anne" denmez: aslan fotoğrafı erkek.
const YAVRULAR: { buyuk: Oge; yavru: Oge }[] = ([
  ['Kedi', 4414, 'Yavru kedi', 4413], ['Köpek', 4416, 'Yavru köpek', 4415], ['Aslan', 4404, 'Yavru aslan', 4403],
  ['At', 4406, 'Tay', 4405], ['İnek', 4410, 'Buzağı', 4409], ['Koyun', 4418, 'Kuzu', 4417],
] as const).map(([a, ai, y, yi]) => ({ buyuk: { ad: a, url: `/images/${ai}.webp` }, yavru: { ad: y, url: `/images/${yi}.webp` } }));

const KIPLER: Record<Kip, { dugme: string; baslik: string; yonerge: string }> = {
  golge: { dugme: '👤 Gölge', baslik: 'Gölge Eşleştirme', yonerge: 'Her resmi gölgesiyle eşleştir. Noktadan noktaya çizgi çek.' },
  yarim: { dugme: '🌗 Parça-Bütün', baslik: 'Parça - Bütün', yonerge: 'Resmin öbür yarısını bul. Noktadan noktaya çizgi çek.' },
  yavru: { dugme: '🐑 Yavrusu', baslik: 'Yavrusunu Bul', yonerge: 'Her hayvanı yavrusuyla eşleştir. Noktadan noktaya çizgi çek.' },
};

const Dugme: React.FC<{ aktif: boolean; onClick: () => void; children: React.ReactNode }> = ({ aktif, onClick, children }) => (
  <button onClick={onClick} className={`rounded-xl px-3 py-1.5 text-sm font-black ${aktif ? 'bg-indigo-600 text-white shadow' : 'border border-slate-200 bg-white text-slate-600'}`}>{children}</button>
);

const MatchingWorksheetScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [kip, setKip] = useState<Kip>('golge');
  const [adet, setAdet] = useState(5);
  const [yazi, setYazi] = useState(true);
  const [tohum, setTohum] = useState(0);

  const { sol, sag } = useMemo(() => {
    // çiftler bir kez seçilir; sağ sütun, hiçbir çift karşı karşıya gelmeyecek biçimde karışır (dümdüz çizgi olmasın)
    const ciftler = kip === 'yavru'
      ? karistir(YAVRULAR).slice(0, adet).map((c, i) => ({ k: i, sol: c.buyuk, sag: c.yavru }))
      : karistir(nesneler(kip)).filter((o, i, a) => kip !== 'yarim' || a.findIndex((x) => RENK_GRUBU[x.id] === RENK_GRUBU[o.id]) === i || RENK_GRUBU[o.id] === 'notr')
          .slice(0, adet).map((o, i) => ({ k: i, sol: o, sag: o }));
    let s = karistir(ciftler);
    for (let d = 0; d < 20 && s.some((c, i) => c.k === i); d++) s = karistir(ciftler);
    return { sol: ciftler, sag: s };
  }, [kip, adet, tohum]); // eslint-disable-line react-hooks/exhaustive-deps

  const olcek = useKagitOlcek();
  const { baslik, yonerge } = KIPLER[kip];
  useEffect(() => { pdfAdiAyarla(`Eşleştirme · ${baslik}`); }, [baslik]);

  const satir = 252 / adet;                        // mm
  const kutu = Math.min(satir - (yazi && kip !== 'yarim' ? 9 : 4), 54);
  const fotograf = kip === 'yavru';

  const kutuCiz = (o: Oge, yan: 'sol' | 'sag', anahtar: string) => {
    const golge = kip === 'golge' && yan === 'sag';
    const kirp = kip === 'yarim' ? (yan === 'sol' ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)') : undefined;
    const etiket = yazi && kip !== 'yarim' && !golge;
    return (
      <div key={anahtar} className="flex items-center" style={{ height: `${satir}mm`, flexDirection: yan === 'sol' ? 'row' : 'row-reverse', gap: '3mm' }}>
        <div className="flex flex-col items-center" style={{ width: `${kutu}mm` }}>
          <div className="relative overflow-hidden bg-white" style={{ width: `${kutu}mm`, height: `${kutu}mm`, border: '0.5mm solid #94a3b8', borderRadius: '4mm' }}>
            <img src={o.url} alt="" draggable={false} className="absolute"
              style={fotograf ? { inset: 0, width: '100%', height: '100%', objectFit: 'cover' }
                : { inset: '7%', width: '86%', height: '86%', objectFit: 'contain', clipPath: kirp, filter: golge ? 'brightness(0)' : undefined }} />
            {kirp && <div className="absolute" style={{ left: '50%', top: '5%', bottom: '5%', borderLeft: '0.4mm dashed #94a3b8' }} />}
          </div>
          {yazi && kip !== 'yarim' && <div className="text-center font-black leading-none text-slate-700" style={{ fontSize: '4.2mm', height: '5mm', marginTop: '1.2mm', color: etiket ? undefined : 'transparent' }}>{o.ad}</div>}
        </div>
        <div className="shrink-0 rounded-full" style={{ width: '4mm', height: '4mm', background: '#334155', marginBottom: yazi && kip !== 'yarim' ? '6.2mm' : 0 }} />
      </div>
    );
  };

  return (
    <div className="flex h-full w-full flex-col bg-slate-100">
      <style>{KAGIT_CSS}</style>

      <div className="shrink-0 space-y-2 bg-white px-3 pb-3 pt-3 shadow print:hidden">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100" aria-label="Geri"><ArrowLeftIcon className="h-6 w-6 text-slate-700" /></button>
          <h1 className="flex-1 text-lg font-black text-slate-800">🔗 Eşleştirme Kâğıtları</h1>
          <button onClick={() => window.print()} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-black text-white shadow">🖨️ Yazdır / PDF</button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(KIPLER) as Kip[]).map((k) => <Dugme key={k} aktif={kip === k} onClick={() => setKip(k)}>{KIPLER[k].dugme}</Dugme>)}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-600">
          {[3, 4, 5, 6].map((n) => <Dugme key={n} aktif={adet === n} onClick={() => setAdet(n)}>{n} çift</Dugme>)}
          {kip !== 'yarim' && <Dugme aktif={yazi} onClick={() => setYazi(!yazi)}>Adı yazsın</Dugme>}
          <button onClick={() => setTohum(tohum + 1)} className="rounded-lg bg-slate-100 px-2 py-1.5">🔀 Başka sayfa</button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-3">
        <div className="kagit-yazdir mx-auto" style={{ width: 'fit-content' }}>
          <div className="kagit-sayfa flex flex-col bg-white shadow-lg" style={{ padding: '2mm 4mm 0', zoom: olcek }}>
            <KagitBasligi baslik={baslik} yonerge={yonerge} />
            <div className="flex flex-1 items-start justify-between" style={{ padding: '3mm 6mm 0' }}>
              <div>{sol.map((c) => kutuCiz(c.sol, 'sol', `s${c.k}`))}</div>
              <div>{sag.map((c) => kutuCiz(c.sag, 'sag', `g${c.k}`))}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchingWorksheetScreen;
