// Okuma kâğıtları (Gökhan Hoca, 2026-12-07: "detaylı oluştursun, kitaba gerek kalmasın").
// ELAKİN, ANETİL ve Hece Okuma derslerinin her biri için iki sayfa: okuma sayfası ve yazma sayfası.
// "Kitapçık" seçilirse yöntemin bütün dersleri art arda basılır (her ders iki sayfa).
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { KAGIT_CSS, KagitBasligi, useKagitOlcek } from './kagit.tsx';
import { pdfAdiAyarla } from '../../services/sayac.ts';
import { okumaYontemleri, type OkumaDersi } from '../../data/okuma/dersler.ts';
import { getBasaraLessons, type BasaraLesson } from '../../data/basaraLessons.ts';
import { RenkliMetin, YENI_RENK } from '../okuma/RenkliMetin.tsx';
import { buyuk, kucuk } from '../../data/okuma/hece.ts';

type YontemId = 'elakin' | 'anetil' | 'hece' | 'hece2';
const YONTEMLER: { id: YontemId; ad: string }[] = [
  { id: 'elakin', ad: '📘 ELAKİN' }, { id: 'anetil', ad: '📙 ANETİL' }, { id: 'hece', ad: '📖 Hece Okuma' }, { id: 'hece2', ad: '📗 Hece Okuma 2' },
];

/** Sayfaya basılacak ders içeriği (üç yöntem aynı biçime çevrilir) */
interface KagitDersi {
  id: string; ad: string; baslik: string; renk: [string, string]; yeni: string[];
  harfler: string[]; tablo: string[][]; kapali: [string, string][]; kelimeler: string[]; isimler: string[];
  cumleler: string[]; metin: string[]; piramit: string[]; merdiven: string[][]; farkli: string[][];
  say?: { hedef: string; ogeler: string[] }; boya: string[];
}

const okumaDersiniCevir = (yontemAd: string, renk: [string, string], d: OkumaDersi): KagitDersi => {
  const k: KagitDersi = { id: d.id, ad: `${d.no}. ders · ${d.tekrar ? 'Tekrar' : d.baslik}`, baslik: `${yontemAd} · ${d.no}. ders: ${d.tekrar ? `${d.grup}. grup tekrarı` : d.baslik}`, renk, yeni: d.yeni,
    harfler: [], tablo: [], kapali: [], kelimeler: [], isimler: [], cumleler: [], metin: [], piramit: [], merdiven: [], farkli: [], boya: [] };
  for (const a of d.adimlar) {
    if (a.tur === 'tanis') k.harfler = a.harfler;
    if (a.tur === 'tablo') k.tablo = [...k.tablo, ...a.satirlar];
    if (a.tur === 'kapali') k.kapali = a.ornekler;
    if (a.tur === 'kelime') { k.kelimeler = a.kelimeler; k.isimler = a.isimler; }
    if (a.tur === 'cumle') k.cumleler = a.cumleler;
    if (a.tur === 'metin') k.metin = a.satirlar;
    if (a.tur === 'piramit') k.piramit = a.satirlar;
    if (a.tur === 'merdiven') k.merdiven = a.basamaklar;
    if (a.tur === 'farkli') k.farkli = a.setler;
    if (a.tur === 'say') k.say = { hedef: a.hedef, ogeler: a.ogeler };
    if (a.tur === 'boya') k.boya = a.ogeler;
  }
  return k;
};

const HECE_RENK: [string, string] = ['#0f172a', '#dc2626']; // kitaptaki gibi siyah ve kırmızı
const basaraDersiniCevir = (yontemAd: string, l: BasaraLesson): KagitDersi => {
  const tablo: string[][] = [];
  if (l.family.length > 1 || l.tag !== 'sight') tablo.push(l.tag === 'vowel' ? l.family.map(buyuk).concat(l.family) : l.family);
  if (l.closed) tablo.push(l.closed);
  return {
    id: `hece-${l.id}`, ad: `${l.id}. ders · ${l.newUnit}`, baslik: `${yontemAd} · ${l.id}. ders: ${l.title}`, renk: HECE_RENK, yeni: [],
    harfler: [], tablo, kapali: [], kelimeler: l.words, isimler: [], cumleler: l.sentences.map((c) => c.charAt(0).toLocaleUpperCase('tr-TR') + c.slice(1)),
    metin: l.story || [], piramit: [], merdiven: [], farkli: [], boya: [],
  };
};

const dersleriAl = (y: YontemId): KagitDersi[] => {
  if (y === 'hece' || y === 'hece2') {
    const ad = y === 'hece' ? 'Hece Okuma' : 'Hece Okuma 2';
    return getBasaraLessons(y === 'hece' ? 1 : 2).map((l) => basaraDersiniCevir(ad, l));
  }
  const yt = okumaYontemleri()[y];
  return yt.dersler.map((d) => okumaDersiniCevir(yt.ad, yt.renk, d));
};

// ---------------------------------------------------------------- sayfa parçaları (ölçüler mm × sayfa ölçeği --o)
const m = (mm: number) => `calc(${mm}mm * var(--o, 1))`;

const Bolum: React.FC<{ baslik: string; children: React.ReactNode }> = ({ baslik, children }) => (
  <section style={{ marginTop: m(3.5) }}>
    <div className="font-black text-slate-700" style={{ fontSize: m(4), marginBottom: m(1.5) }}>{baslik}</div>
    {children}
  </section>
);

const Kutu: React.FC<{ children: React.ReactNode; genislik?: string; boy?: string; yazi?: string }> = ({ children, genislik, boy = m(11), yazi = m(6.5) }) => (
  <span className="inline-flex items-center justify-center font-black" style={{ minWidth: genislik || m(15), height: boy, padding: '0 2mm', fontSize: yazi, border: '0.4mm solid #cbd5e1', borderRadius: m(2.5) }}>{children}</span>
);

/** El yazısı satırı: üst çizgi, kesikli orta çizgi, kalın taban çizgisi. İçine soluk izleme yazısı konabilir. */
const YazmaSatiri: React.FC<{ iz?: string[]; boy?: number }> = ({ iz, boy = 15 }) => (
  <div className="relative" style={{ height: m(boy), marginBottom: m(1.5) }}>
    <div className="absolute inset-x-0" style={{ top: 0, borderTop: '0.25mm solid #cbd5e1' }} />
    <div className="absolute inset-x-0" style={{ top: '50%', borderTop: '0.25mm dashed #cbd5e1' }} />
    <div className="absolute inset-x-0" style={{ bottom: 0, borderTop: '0.45mm solid #94a3b8' }} />
    {/* sığmayan tekrar alt satıra kayar ve gizlenir: kelime ortadan kesilmez */}
    {iz && (
      <div className="absolute inset-x-0 top-0 flex flex-wrap items-end overflow-hidden font-bold" style={{ height: m(boy * 1.06), fontSize: m(boy * 1.02), lineHeight: 1, color: '#d4d4d8', columnGap: m(boy * 0.6), paddingLeft: m(2) }}>
        {iz.map((x, i) => <span key={i} style={{ height: m(boy * 1.06), display: 'flex', alignItems: 'flex-end' }}>{x}</span>)}
      </div>
    )}
  </div>
);

/** Sayfa: içerik, sayfayı dolduracak kadar büyütülür ya da taşmayacak kadar küçültülür (--o ölçeği, 0.7–1.7) */
const Sayfa: React.FC<{ baslik: string; yonerge: string; children: React.ReactNode }> = ({ baslik, yonerge, children }) => {
  const ic = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ic.current; if (!el) return;
    let o = 1.7;
    el.style.setProperty('--o', String(o));
    while (o > 0.7 && el.scrollHeight > el.clientHeight + 1) { o = Math.round((o - 0.05) * 100) / 100; el.style.setProperty('--o', String(o)); }
  });
  return (
    <div className="kagit-sayfa flex flex-col overflow-hidden bg-white shadow-2xl" style={{ padding: '2mm 3mm 0', marginBottom: '6mm' }}>
      <KagitBasligi baslik={baslik} yonerge={yonerge} />
      <div ref={ic} className="min-h-0 flex-1 overflow-hidden" style={{ paddingBottom: '3mm' }}>{children}</div>
    </div>
  );
};

/** Okuma sayfası: harf, hece tablosu, kapalı heceler, kelimeler, cümleler, metin; sonunda "kaç tane" */
const OkumaSayfasi: React.FC<{ d: KagitDersi }> = ({ d }) => {
  const kelimeler = [...d.kelimeler, ...d.isimler].slice(0, 20);
  const satirFont = d.cumleler.length > 6 ? m(5.2) : m(6);
  return (
    <Sayfa baslik={d.baslik} yonerge="Önce heceleri, sonra kelimeleri ve cümleleri sesli oku.">
      <div className="flex items-start" style={{ gap: m(4), marginTop: m(3) }}>
        {d.harfler.length > 0 && (
          <div className="flex shrink-0 flex-wrap items-center justify-center font-black" style={{ color: YENI_RENK, border: '0.6mm solid #fecaca', borderRadius: m(4), padding: `${m(2)} ${m(4)}`, gap: m(3), maxWidth: m(70), fontSize: d.harfler.length > 2 ? m(9) : m(16), lineHeight: 1.1 }}>
            {d.harfler.map((h) => <span key={h}>{buyuk(h)}{h}</span>)}
          </div>
        )}
        {d.tablo.length > 0 && (
          <div className="min-w-0 flex-1">
            <div className="font-black text-slate-700" style={{ fontSize: m(4), marginBottom: m(1.5) }}>Heceler</div>
            <div className="flex flex-col" style={{ gap: m(1.5) }}>
              {d.tablo.slice(0, 7).map((r, i) => (
                <div key={i} className="flex flex-wrap" style={{ gap: m(1.5) }}>
                  {r.map((h, j) => <Kutu key={j} boy={d.tablo.length > 4 ? m(9) : m(11)} yazi={d.tablo.length > 4 ? m(5.5) : m(6.5)}><RenkliMetin metin={h} renk={[d.renk[0], d.renk[0]]} yeni={d.yeni} /></Kutu>)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {d.kapali.length > 0 && (
        <Bolum baslik="Kapalı heceler">
          <div className="flex flex-wrap" style={{ gap: `${m(2)} ${m(5)}` }}>
            {d.kapali.map(([a, b], i) => (
              <span key={i} className="inline-flex items-center font-black" style={{ fontSize: m(6), gap: m(1.5) }}>
                <RenkliMetin metin={a} renk={[d.renk[0], d.renk[0]]} yeni={d.yeni} /><span className="text-slate-400">+</span><RenkliMetin metin={b} renk={[d.renk[0], d.renk[0]]} yeni={d.yeni} /><span className="text-slate-400">→</span><RenkliMetin metin={a + b} renk={[d.renk[0], d.renk[0]]} yeni={d.yeni} />
              </span>
            ))}
          </div>
        </Bolum>
      )}
      {d.merdiven.length > 0 && (
        <Bolum baslik="Kelime merdiveni">
          <div className="flex" style={{ gap: m(12) }}>
            {d.merdiven.map((basamak, i) => (
              <div key={i}>{basamak.map((k, j) => <div key={k} className="font-black" style={{ fontSize: m(6), marginLeft: m(j * 5), lineHeight: 1.35 }}><RenkliMetin metin={k} renk={d.renk} /></div>)}</div>
            ))}
          </div>
        </Bolum>
      )}
      {d.farkli.length > 0 && (
        <Bolum baslik="Benzer kelimeler: hangi parça değişti?">
          <div className="flex flex-wrap" style={{ gap: `${m(2)} ${m(8)}` }}>
            {d.farkli.map((s, i) => <span key={i} className="font-black" style={{ fontSize: m(6) }}>{s.map((k, j) => <React.Fragment key={k}>{j > 0 && <span className="text-slate-300"> · </span>}<RenkliMetin metin={k} renk={d.renk} /></React.Fragment>)}</span>)}
          </div>
        </Bolum>
      )}
      {kelimeler.length > 0 && (
        <Bolum baslik="Kelimeler">
          <div className="grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: `${m(1.5)} ${m(4)}` }}>
            {kelimeler.map((k) => <span key={k} className="font-black" style={{ fontSize: kelimeler.length > 16 ? m(5.6) : m(6.4), lineHeight: 1.3 }}><RenkliMetin metin={k} renk={d.renk} /></span>)}
          </div>
        </Bolum>
      )}
      {d.cumleler.length > 0 && (
        <Bolum baslik="Cümleler">
          {d.cumleler.slice(0, 10).map((c) => <div key={c} className="font-bold" style={{ fontSize: satirFont, lineHeight: 1.45 }}><RenkliMetin metin={c} renk={d.renk} /></div>)}
        </Bolum>
      )}
      {d.piramit.length > 0 && (
        <Bolum baslik="Cümle piramidi">
          {[...d.piramit, ...d.piramit.slice(0, -1).reverse()].map((c, i) => <div key={i} className="text-center font-bold" style={{ fontSize: m(5.4), lineHeight: 1.35 }}><RenkliMetin metin={c} renk={d.renk} /></div>)}
        </Bolum>
      )}
      {d.metin.length > 0 && (
        <Bolum baslik="Okuma metni">
          <div style={{ border: '0.5mm solid #fde68a', borderRadius: m(3), padding: `${m(2)} ${m(4)}` }}>
            {d.metin.map((c, i) => <div key={i} className="font-semibold" style={{ fontSize: m(5.6), lineHeight: 1.45 }}><RenkliMetin metin={c} renk={d.renk} /></div>)}
          </div>
        </Bolum>
      )}
      {d.say && (
        <Bolum baslik={`Bütün "${d.say.hedef}" hecelerini daire içine al. Kaç tane? ____`}>
          <div className="flex flex-wrap" style={{ gap: m(2) }}>
            {d.say.ogeler.map((h, i) => <Kutu key={i} genislik={m(13)} boy={m(10)} yazi={m(5.8)}>{h}</Kutu>)}
          </div>
        </Bolum>
      )}
    </Sayfa>
  );
};

/** Yazma sayfası: yeni harf ve heceleri izle, kelime ve cümleleri yaz */
const YazmaSayfasi: React.FC<{ d: KagitDersi }> = ({ d }) => {
  const heceler = d.tablo.flat().filter((h) => !d.yeni.length || d.yeni.some((y) => kucuk(h).includes(y))).slice(0, 3);
  const kelimeler = (d.kelimeler.length ? d.kelimeler : d.boya).slice(0, 3);
  const cumleler = (d.cumleler.length ? d.cumleler : d.metin.length ? d.metin : d.piramit).slice(0, 2);
  return (
    <Sayfa baslik={`${d.baslik} · Yazalım`} yonerge="Soluk yazıların üzerinden geç, sonra kendin yaz.">
      {d.harfler.length > 0 && (
        <Bolum baslik="Harf">
          {d.harfler.slice(0, 2).map((h) => <React.Fragment key={h}><YazmaSatiri iz={[buyuk(h), buyuk(h), buyuk(h), h, h, h, h, h, h, h]} /></React.Fragment>)}
          <YazmaSatiri />
        </Bolum>
      )}
      {heceler.length > 0 && (
        <Bolum baslik="Heceler">
          {heceler.map((h) => <YazmaSatiri key={h} iz={Array(8).fill(h)} />)}
        </Bolum>
      )}
      {kelimeler.length > 0 && (
        <Bolum baslik="Kelimeler">
          {kelimeler.map((k) => <YazmaSatiri key={k} iz={Array(6).fill(k)} />)}
        </Bolum>
      )}
      {cumleler.length > 0 && (
        <Bolum baslik="Cümleyi oku, altına yaz">
          {cumleler.map((c) => (
            <div key={c}>
              <div className="font-bold" style={{ fontSize: m(5.6), lineHeight: 1.3 }}><RenkliMetin metin={c} renk={d.renk} /></div>
              <YazmaSatiri />
            </div>
          ))}
        </Bolum>
      )}
    </Sayfa>
  );
};

// ---------------------------------------------------------------- ekran
const OkumaKagidi: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [yontem, setYontem] = useState<YontemId>('elakin');
  const dersler = useMemo(() => dersleriAl(yontem), [yontem]);
  const [dersId, setDersId] = useState<string>('');
  const [tur, setTur] = useState<'ikisi' | 'okuma' | 'yazma'>('ikisi');
  const [kitapcik, setKitapcik] = useState(false);
  const olcek = useKagitOlcek();
  const ders = dersler.find((d) => d.id === dersId) || dersler[0];
  const yontemAd = YONTEMLER.find((y) => y.id === yontem)!.ad.replace(/^\S+\s/, '');
  useEffect(() => { pdfAdiAyarla(`Okuma kâğıdı · ${yontemAd} · ${kitapcik ? 'kitapçık' : ders?.ad}`); }, [yontemAd, kitapcik, ders]);

  const basilacak = kitapcik ? dersler : ders ? [ders] : [];
  const secim = (aktif: boolean) => `rounded-lg px-3 py-1.5 text-sm font-black ${aktif ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-indigo-50'}`;

  return (
    <div className="flex h-full flex-col bg-slate-100">
      <header className="flex flex-shrink-0 flex-wrap items-center justify-between gap-2 bg-white px-4 py-2.5 shadow-sm print:hidden">
        <button onClick={onBack} className="text-sm font-bold text-slate-600 hover:text-slate-800">← Geri</button>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {YONTEMLER.map((y) => <button key={y.id} onClick={() => { setYontem(y.id); setDersId(''); }} className={secim(yontem === y.id)}>{y.ad}</button>)}
          </div>
          {!kitapcik && (
            <select value={ders?.id} onChange={(e) => setDersId(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm font-bold text-slate-700">
              {dersler.map((d) => <option key={d.id} value={d.id}>{d.ad}</option>)}
            </select>
          )}
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
            {([['ikisi', 'Okuma + Yazma'], ['okuma', 'Okuma'], ['yazma', 'Yazma']] as const).map(([k, ad]) => <button key={k} onClick={() => setTur(k)} className={secim(tur === k)}>{ad}</button>)}
          </div>
          <label className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-sm font-bold text-amber-800">
            <input type="checkbox" checked={kitapcik} onChange={(e) => setKitapcik(e.target.checked)} /> Kitapçık (tüm dersler, {dersler.length * (tur === 'ikisi' ? 2 : 1)} sayfa)
          </label>
        </div>
        <button onClick={() => window.print()} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-black text-white shadow hover:bg-emerald-700">🖨️ Yazdır / PDF</button>
      </header>
      <main className="min-h-0 flex-1 overflow-auto p-3">
        <style>{KAGIT_CSS + `@media print { .kagit-sayfa { break-after: page; margin-bottom: 0 !important; } .kagit-sayfa:last-child { break-after: auto; } .kagit-yazdir { zoom: 1 !important; } }`}</style>
        <div className="kagit-yazdir mx-auto" style={{ width: 'fit-content', zoom: olcek }}>
          {basilacak.map((d) => (
            <React.Fragment key={d.id}>
              {tur !== 'yazma' && <OkumaSayfasi d={d} />}
              {tur !== 'okuma' && <YazmaSayfasi d={d} />}
            </React.Fragment>
          ))}
        </div>
      </main>
    </div>
  );
};

export default OkumaKagidi;
