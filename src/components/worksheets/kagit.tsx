import React, { useEffect, useState } from 'react';

// Çalışma kâğıtlarının ortak sayfa kalıbı (2026-12-07): sayfa 194 × 280 mm (A4 eksi 8 mm kenar), ölçüler mm.
// Ekranda görülen neyse kâğıtta o çıkar ve çıktı hep tek sayfadır (eski kâğıtlar px ile dizildiği için
// sayfanın yarısı boş kalıyor ya da ikinci boş sayfa çıkıyordu).

/** Ekranda sayfayı dar ekrana sığdıran ölçek (yazdırırken CSS ile 1'e döner). */
export const useKagitOlcek = () => {
  const [olcek, setOlcek] = useState(1);
  useEffect(() => {
    const olc = () => setOlcek(Math.min(1, (window.innerWidth - 24) / 734));
    olc(); window.addEventListener('resize', olc);
    return () => window.removeEventListener('resize', olc);
  }, []);
  return olcek;
};

/** Yazdırma kuralları: yalnız .kagit-yazdir içindeki sayfa basılır. */
export const KAGIT_CSS = `
  @page { size: A4; margin: 8mm; }
  .kagit-sayfa { width: 194mm; height: 280mm; }
  @media print {
    body * { visibility: hidden !important; }
    .kagit-yazdir, .kagit-yazdir * { visibility: visible !important; }
    .kagit-yazdir { position: absolute; left: 0; top: 0; }
    .kagit-sayfa { box-shadow: none !important; margin: 0 !important; zoom: 1 !important; }
    .kagit-sayfa img { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  }
`;

/** Sayfa başlığı: solda ad ve yönerge, sağda Adı / Tarih. Yükseklik 20 mm. */
export const KagitBasligi: React.FC<{ baslik: string; yonerge: string }> = ({ baslik, yonerge }) => (
  <div className="flex shrink-0 items-start justify-between" style={{ borderBottom: '0.6mm solid #cbd5e1', minHeight: '20mm', paddingBottom: '1.5mm', gap: '4mm' }}>
    <div className="min-w-0">
      <div className="font-black text-slate-800" style={{ fontSize: baslik.length > 26 ? '5.2mm' : '6.2mm', lineHeight: 1.2 }}>{baslik}</div>
      <div className="font-semibold text-slate-500" style={{ fontSize: '3.5mm', marginTop: '1mm', lineHeight: 1.25 }}>{yonerge}</div>
    </div>
    <div className="shrink-0 text-slate-500" style={{ fontSize: '2.8mm', fontWeight: 600, width: '54mm', paddingTop: '1.5mm' }}>
      <div className="flex items-end gap-1 whitespace-nowrap">Adı:<span className="flex-1" style={{ borderBottom: '0.3mm dashed #94a3b8' }} /></div>
      <div className="flex items-end gap-1 whitespace-nowrap" style={{ marginTop: '3mm' }}>Tarih:<span style={{ width: '28mm', borderBottom: '0.3mm dashed #94a3b8' }} /></div>
      <div className="text-right text-slate-400" style={{ fontSize: '2.2mm', marginTop: '1.5mm' }}>İlk Sözüm · ilksozum.ozarik.org</div>
    </div>
  </div>
);

/** Soru sayısı → [sütun, satır]: sayfa hep dolsun */
export const KAGIT_DUZEN: Record<number, [number, number]> = { 4: [2, 2], 6: [2, 3], 8: [2, 4], 9: [3, 3], 12: [3, 4] };
export const kagitDuzeni = (n: number): [number, number] => KAGIT_DUZEN[n] ?? [2, Math.max(1, Math.ceil(n / 2))];

/** Üst çubuk: geri, soru sayısı, karıştır, yazdır */
export const KagitCubugu: React.FC<{ onBack: () => void; sayilar: number[]; sayi: number; onSayi: (n: number) => void; onKaristir: () => void; children?: React.ReactNode }> = ({ onBack, sayilar, sayi, onSayi, onKaristir, children }) => (
  <header className="flex flex-shrink-0 flex-wrap items-center justify-between gap-2 bg-white px-4 py-2.5 shadow-sm print:hidden">
    <button onClick={onBack} className="flex flex-shrink-0 items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-800">← Geri</button>
    <div className="flex flex-wrap items-center justify-center gap-2">
      {sayilar.length > 1 && (
        <div className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-2 py-1.5 text-sm font-semibold text-slate-700">
          <span className="text-xs font-black text-slate-500">Soru</span>
          {sayilar.map((n) => (
            <button key={n} onClick={() => onSayi(n)} className={`h-7 w-8 rounded-md text-xs font-black ${sayi === n ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-indigo-50'}`}>{n}</button>
          ))}
        </div>
      )}
      {children}
      <button onClick={onKaristir} className="rounded-lg bg-slate-200 px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-300">🔀 Yeni Karıştır</button>
    </div>
    <button onClick={() => window.print()} className="flex-shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-black text-white shadow hover:bg-emerald-700">🖨️ Yazdır / PDF</button>
  </header>
);

/** A4 sayfa: başlık + sütun × satır ızgara (çocuklar = soru kartları) + alt yazı */
export const KagitSayfasi: React.FC<{ baslik: string; yonerge: string; altYazi?: string; sutun: number; satir: number; children: React.ReactNode }> = ({ baslik, yonerge, altYazi, sutun, satir, children }) => {
  const olcek = useKagitOlcek();
  return (
    <main className="min-h-0 flex-1 overflow-auto p-3">
      <style>{KAGIT_CSS}</style>
      <div className="kagit-yazdir mx-auto" style={{ width: 'fit-content' }}>
        <div className="kagit-sayfa flex flex-col bg-white shadow-2xl" style={{ padding: '2mm 3mm 0', zoom: olcek }}>
          <KagitBasligi baslik={baslik} yonerge={yonerge} />
          <div className="grid" style={{ flex: '1 1 0', minHeight: 0, marginTop: '3mm', gap: '3mm', gridTemplateColumns: `repeat(${sutun}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${satir}, minmax(0, 1fr))` }}>
            {children}
          </div>
          <div className="shrink-0 text-right text-slate-400" style={{ fontSize: '2.2mm', height: '4mm', lineHeight: '4mm' }}>{altYazi}</div>
        </div>
      </div>
    </main>
  );
};

/** Soru kartı: numara + soru, altında içerik (kalan yükseklik) */
export const SoruKarti: React.FC<{ no: number; soru: string; genis: boolean; children: React.ReactNode }> = ({ no, soru, genis, children }) => (
  <div className="flex flex-col" style={{ minHeight: 0, minWidth: 0, border: '0.4mm solid #cbd5e1', borderRadius: '3mm', padding: genis ? '2.5mm' : '2mm' }}>
    <div className="flex shrink-0 items-center" style={{ gap: '2mm', marginBottom: '1.5mm' }}>
      <span className="flex shrink-0 items-center justify-center rounded-full bg-slate-800 font-black text-white" style={{ width: genis ? '6.5mm' : '5.5mm', height: genis ? '6.5mm' : '5.5mm', fontSize: genis ? '3.6mm' : '3mm' }}>{no}</span>
      <span className="min-w-0 flex-1 font-black text-slate-800" style={{ fontSize: genis ? '4.6mm' : '3.7mm', lineHeight: 1.2 }}>{soru}</span>
    </div>
    <div className="flex flex-col" style={{ flex: '1 1 0', minHeight: 0 }}>{children}</div>
  </div>
);

/** İşaretleme dairesi + etiket */
export const Isaret: React.FC<{ etiket?: string; genis: boolean }> = ({ etiket, genis }) => (
  <div className="flex shrink-0 items-center justify-center" style={{ gap: '1.2mm', minHeight: genis ? '5.5mm' : '4.5mm' }}>
    <span className="shrink-0 rounded-full" style={{ width: genis ? '5.5mm' : '4.5mm', height: genis ? '5.5mm' : '4.5mm', border: '0.45mm solid #475569' }} />
    {etiket && <span className="text-center font-bold text-slate-600" style={{ fontSize: genis ? '3.7mm' : '3.1mm', lineHeight: 1.1 }}>{etiket}</span>}
  </div>
);

/** Kare resim kutusu: hücreye sığar, resim ortada */
export const KareResim: React.FC<{ src: string; alt: string; cerceve?: boolean; style?: React.CSSProperties }> = ({ src, alt, cerceve, style }) => (
  <div className="relative mx-auto" style={{ aspectRatio: '1', maxHeight: '100%', maxWidth: '100%', minHeight: 0, flex: '0 1 auto', width: '100%', ...(cerceve ? { border: '0.3mm solid #cbd5e1', borderRadius: '2mm', background: '#fff' } : {}), ...style }}>
    <img src={src} alt={alt} draggable={false} className="absolute" style={{ inset: '4%', width: '92%', height: '92%', objectFit: 'contain' }} />
  </div>
);

export const buyukBas = (s: string) => (s ? s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1) : s);
export const karistir = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
