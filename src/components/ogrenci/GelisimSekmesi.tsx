import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Profile } from '../../types.ts';
import { Kart } from './OgrenciProfili.tsx';
import { BECERILER, kimliktenOge, ogeBul } from '../../data/beceriMenu.ts';
import { duygulariOku, haftaBasi, oturumlariOku, ozetleriOku, siklikOku, siklikYaz, type Oturum, type SiklikVeri } from '../../utils/raporKayit.ts';
import { hedefIlerleme, hedefleriOku } from '../../utils/hedefler.ts';
import { odulOku } from '../../utils/oduller.ts';
import { STRATEJILER } from '../../data/hocaIcerik2.ts';
import { programGecmisi } from '../../utils/ogretmenProgrami.ts';

// Gelişim (B5): öğrencinin oturum kayıtlarından rapor. Grafikler kütüphanesiz SVG (dataviz kuralları: tek seri tek renk,
// ince işaretler, yatay kılavuz çizgileri silik, dokununca/üstüne gelince değer, tablo görünümü "Etkinlikler" listesi).
type Donem = 'hafta' | 'ay' | 'tumu';
const GUN = 86400000;
const MAVI = '#257de0';
// Yardım düzeyi: sıralı (ordinal) mavi basamaklar, açıktan koyuya = az yardımdan çok yardıma
const YARDIM = [
  { ad: 'Bağımsız', renk: '#84b9f3' }, { ad: 'Sözel ipucu', renk: '#519ced' }, { ad: 'Görsel ipucu', renk: '#257de0' },
  { ad: 'Model olma', renk: '#1b64be' }, { ad: 'Fiziksel yardım', renk: '#0f4a96' },
];
const gunBasi = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const dk = (sn: number) => (sn < 60 ? `${sn} sn` : `${Math.round(sn / 60)} dk`);
const yuzde = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const ogeAnah = (o: Oturum) => o.oge || kimliktenOge(o.id) || o.id;
const beceriOf = (o: Oturum) => o.beceri || ogeBul(ogeAnah(o))?.beceri.id;
const kisaTarih = (t: number) => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });

/** Tek serili çubuk grafik: dokununca/üstüne gelince değer balonu */
const Cubuklar: React.FC<{ veri: { etiket: string; uzun: string; deger: number }[]; bicim: (v: number) => string; aria: string }> = ({ veri, bicim, aria }) => {
  const [aktif, setAktif] = useState<number | null>(null);
  // Çizim birimi = ekran pikseli: yazılar her genişlikte aynı boyda kalsın
  const kutu = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(360);
  useEffect(() => {
    const el = kutu.current; if (!el) return;
    const ol = () => setW(Math.max(240, Math.round(el.clientWidth)));
    ol(); const ro = new ResizeObserver(ol); ro.observe(el); return () => ro.disconnect();
  }, []);
  const H = 160, ust = 14, alt = 22, sol = 2;
  const maks = Math.max(1, ...veri.map((d) => d.deger));
  const adim = (W - sol) / veri.length, gen = Math.max(3, Math.min(34, adim - 4));
  const y = (v: number) => ust + (H - ust - alt) * (1 - v / maks);
  const etiketAdim = Math.ceil(veri.length / Math.max(4, Math.floor(W / 44)));
  return (
    <div className="relative" ref={kutu}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block" role="img" aria-label={aria} onMouseLeave={() => setAktif(null)}>
        {[0.5, 1].map((k) => <line key={k} x1={0} x2={W} y1={y(maks * k)} y2={y(maks * k)} stroke="#e2e8f0" strokeWidth={1} />)}
        <line x1={0} x2={W} y1={H - alt} y2={H - alt} stroke="#cbd5e1" strokeWidth={1} />
        {veri.map((d, i) => {
          const x = sol + i * adim + (adim - gen) / 2, h = Math.max(0, H - alt - y(d.deger));
          return (
            <g key={i} onMouseEnter={() => setAktif(i)} onClick={() => setAktif(aktif === i ? null : i)}>
              <rect x={sol + i * adim} y={0} width={adim} height={H} fill="transparent" />
              {d.deger > 0 && <path d={`M${x},${H - alt} v${-Math.max(0, h - 4)} q0,-4 4,-4 h${gen - 8} q4,0 4,4 v${Math.max(0, h - 4)} z`} fill={MAVI} opacity={aktif === null || aktif === i ? 1 : 0.45} />}
              {i % etiketAdim === 0 && <text x={x + gen / 2} y={H - 8} textAnchor="middle" fontSize={12} fill="#64748b" fontWeight={700}>{d.etiket}</text>}
            </g>
          );
        })}
        <text x={W - 2} y={y(maks) - 3} textAnchor="end" fontSize={12} fill="#94a3b8">{bicim(maks)}</text>
      </svg>
      {aktif !== null && (
        <div className="pointer-events-none absolute top-0 rounded-lg bg-slate-800 px-2 py-1 text-xs font-bold text-white shadow"
          style={{ left: `${Math.min(80, Math.max(0, ((aktif + 0.5) / veri.length) * 100 - 10))}%` }}>
          {veri[aktif].uzun}: {bicim(veri[aktif].deger)}
        </div>
      )}
    </div>
  );
};

/** Haftalık doğruluk çizgisi (küçük çoklu grafik: her beceri kendi kutusunda, aynı ölçek 0–100) */
const Cizgi: React.FC<{ noktalar: { t: number; oran: number; n: number }[]; gunluk?: boolean }> = ({ noktalar, gunluk }) => {
  const W = 220, H = 56, p = 6;
  if (noktalar.length < 2) return <div className="flex h-14 items-center text-xs font-semibold text-slate-400">Çizgi için en az iki {gunluk ? 'gün' : 'hafta'} gerekli</div>;
  const x = (i: number) => p + (i * (W - 2 * p)) / (noktalar.length - 1), y = (v: number) => p + (H - 2 * p) * (1 - v / 100);
  const son = noktalar[noktalar.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-14 w-full" role="img" aria-label={`Haftalık doğruluk, son hafta yüzde ${Math.round(son.oran)}`}>
      <line x1={p} x2={W - p} y1={y(50)} y2={y(50)} stroke="#e2e8f0" strokeWidth={1} />
      <polyline points={noktalar.map((d, i) => `${x(i)},${y(d.oran)}`).join(' ')} fill="none" stroke={MAVI} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {noktalar.map((d, i) => (
        <circle key={i} cx={x(i)} cy={y(d.oran)} r={i === noktalar.length - 1 ? 4 : 2.5} fill={MAVI} stroke="#fff" strokeWidth={1.5}>
          <title>{`${kisaTarih(d.t)}${gunluk ? '' : ' haftası'}: %${Math.round(d.oran)} (${d.n} oturum)`}</title>
        </circle>
      ))}
    </svg>
  );
};

// Bağımsızlık: ilk denemede doğru / ikinci denemede (ipucusuz) / ipucuyla (yanlış şıklar solduktan sonra). Sıralı yeşil→amber
const BAGIMSIZ = [
  { ad: 'İlk denemede doğru', renk: '#16a34a' }, { ad: 'İkinci denemede', renk: '#84cc16' }, { ad: 'İpucuyla', renk: '#f59e0b' },
];
const konumAdi = (i: number, n: number) => (n === 2 ? ['soldaki', 'sağdaki'][i] : n === 3 ? ['soldaki', 'ortadaki', 'sağdaki'][i] : `${i + 1}.`) ?? `${i + 1}.`;

/** Sıklık kaydı: öğretmen davranışı adlandırır, + ile sayar; son 7 gün gün gün görünür (Hoca 2026-12-07, veri türleri) */
const SiklikKarti: React.FC<{ ogrId: string; ad: string }> = ({ ogrId, ad }) => {
  const [v, setV] = useState<SiklikVeri>(() => siklikOku(ogrId));
  const [duzenle, setDuzenle] = useState(false);
  const [yeni, setYeni] = useState('');
  const kaydet = (x: SiklikVeri) => { setV(x); siklikYaz(ogrId, x); };
  const bugun = gunBasi(Date.now());
  const gunler = Array.from({ length: 7 }, (_, i) => bugun - (6 - i) * GUN);
  const say = (d: string, g: number) => v.kayit.filter((k) => k.d === d && k.t >= g && k.t < g + GUN).length;
  const eksi = (d: string) => {
    const i = v.kayit.map((k, j) => (k.d === d && k.t >= bugun ? j : -1)).filter((j) => j >= 0).pop();
    if (i !== undefined) kaydet({ ...v, kayit: v.kayit.filter((_, j) => j !== i) });
  };
  return (
    <Kart baslik="Sıklık kaydı" sag={<button onClick={() => setDuzenle(!duzenle)} className="text-xs font-black text-sky-600 print:hidden">{duzenle ? 'Bitti' : '✏️ Düzenle'}</button>}>
      <p className="mb-2 text-[11px] font-semibold text-slate-400">Bir davranış olduğunda + ile sayın ({ad} için). Son 7 gün gün gün görünür; en sağdaki bugün.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-[11px] text-slate-400">
            <th className="py-1 text-left font-bold">Davranış</th>
            {gunler.map((g) => <th key={g} className="px-1 font-bold">{new Date(g).toLocaleDateString('tr-TR', { weekday: 'short' })}</th>)}
            <th className="print:hidden" />
          </tr></thead>
          <tbody>
            {v.davranislar.map((d) => (
              <tr key={d} className="border-t border-slate-100">
                <td className="py-1 pr-2 font-bold text-slate-700">{d}{duzenle && <button onClick={() => kaydet({ ...v, davranislar: v.davranislar.filter((x) => x !== d) })} className="ml-1 text-rose-500" aria-label={`${d} sil`}>✕</button>}</td>
                {gunler.map((g) => { const n = say(d, g); return <td key={g} className={`px-1 text-center font-black ${n ? 'text-slate-800' : 'text-slate-300'}`}>{n}</td>; })}
                <td className="whitespace-nowrap pl-1 text-right print:hidden">
                  <button onClick={() => eksi(d)} className="mr-1 h-8 w-8 rounded-full bg-slate-100 font-black text-slate-600 active:scale-90" aria-label={`${d} bir azalt`}>−</button>
                  <button onClick={() => kaydet({ ...v, kayit: [...v.kayit, { d, t: Date.now() }] })} className="h-8 w-8 rounded-full bg-sky-500 font-black text-white active:scale-90" aria-label={`${d} bir ekle`}>+</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {duzenle && (
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const t = yeni.trim(); if (t && !v.davranislar.includes(t)) kaydet({ ...v, davranislar: [...v.davranislar, t] }); setYeni(''); }}>
          <input value={yeni} onChange={(e) => setYeni(e.target.value)} maxLength={40} placeholder="Yeni davranış (ör. Sırasını bekledi)" className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-sm" />
          <button className="rounded-xl bg-sky-500 px-3 text-sm font-black text-white">Ekle</button>
        </form>
      )}
    </Kart>
  );
};

const Tile: React.FC<{ ad: string; deger: string; alt?: string }> = ({ ad, deger, alt }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
    <div className="text-xs font-bold text-slate-500">{ad}</div>
    <div className="text-2xl font-black text-slate-800">{deger}</div>
    {alt && <div className="text-[11px] font-semibold text-slate-400">{alt}</div>}
  </div>
);

const GelisimSekmesi: React.FC<{ ogr: Profile; onEskiRapor: () => void; onRozetler?: () => void }> = ({ ogr, onEskiRapor, onRozetler }) => {
  const [donem, setDonem] = useState<Donem>('hafta');
  const tum = useMemo(() => oturumlariOku(ogr.id), [ogr.id]);
  const ozet = useMemo(() => ozetleriOku(ogr.id), [ogr.id]);
  const simdi = Date.now();
  const bas = donem === 'hafta' ? gunBasi(simdi) - 6 * GUN : donem === 'ay' ? gunBasi(simdi) - 29 * GUN : 0;
  const l = tum.filter((o) => o.t >= bas);
  const ozetL = donem === 'tumu' ? ozet : [];

  const sayili = l.filter((o) => !o.sayisiz && o.toplam > 0);
  const toplamSure = l.reduce((s, o) => s + o.sure, 0) + ozetL.reduce((s, o) => s + o.sure, 0);
  const oturumSay = l.length + ozetL.reduce((s, o) => s + o.n, 0);
  const tamam = l.filter((o) => o.bitti !== false).length + ozetL.reduce((s, o) => s + o.bitti, 0);
  const dogru = sayili.reduce((s, o) => s + o.dogru, 0) + ozetL.reduce((s, o) => s + o.dogru, 0);
  const soru = sayili.reduce((s, o) => s + o.toplam, 0) + ozetL.reduce((s, o) => s + o.toplam, 0);
  const ipucu = sayili.reduce((s, o) => s + o.ipucu, 0);

  // Süre grafiği: hafta/ay gün gün, tümü hafta hafta
  const sureVeri = useMemo(() => {
    if (donem !== 'tumu') {
      const n = donem === 'hafta' ? 7 : 30;
      return Array.from({ length: n }, (_, i) => {
        const g = gunBasi(simdi) - (n - 1 - i) * GUN;
        const d = new Date(g);
        return { etiket: donem === 'hafta' ? d.toLocaleDateString('tr-TR', { weekday: 'short' }) : String(d.getDate()), uzun: d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }), deger: l.filter((o) => o.t >= g && o.t < g + GUN).reduce((s, o) => s + o.sure, 0) };
      });
    }
    const haftalar = new Map<number, number>();
    for (const o of ozet) haftalar.set(o.hafta, (haftalar.get(o.hafta) || 0) + o.sure);
    for (const o of tum) haftalar.set(haftaBasi(o.t), (haftalar.get(haftaBasi(o.t)) || 0) + o.sure);
    const sirali = [...haftalar.entries()].sort((a, b) => a[0] - b[0]).slice(-26);
    return sirali.map(([h, s]) => ({ etiket: kisaTarih(h), uzun: `${kisaTarih(h)} haftası`, deger: s }));
  }, [donem, tum, ozet]); // eslint-disable-line react-hooks/exhaustive-deps

  // Beceri bazlı haftalık doğruluk (seçili dönem; "tümü"nde özetler de)
  const beceriler = useMemo(() => {
    const m = new Map<string, Map<number, { d: number; t: number; n: number }>>();
    const ekle = (b: string | undefined, hafta: number, d: number, t: number, n: number) => {
      if (!b || !t) return;
      const h = m.get(b) || new Map(); const x = h.get(hafta) || { d: 0, t: 0, n: 0 };
      h.set(hafta, { d: x.d + d, t: x.t + t, n: x.n + n }); m.set(b, h);
    };
    for (const o of ozetL) ekle(o.beceri || ogeBul(o.oge)?.beceri.id, o.hafta, o.dogru, o.toplam, o.n);
    // Hafta görünümünde gün gün, ay ve tümünde hafta hafta
    for (const o of sayili) ekle(beceriOf(o), donem === 'hafta' ? gunBasi(o.t) : haftaBasi(o.t), o.dogru, o.toplam, 1);
    return BECERILER.filter((b) => m.has(b.id)).map((b) => {
      const h = [...m.get(b.id)!.entries()].sort((a, c) => a[0] - c[0]);
      const d = h.reduce((s, [, x]) => s + x.d, 0), t = h.reduce((s, [, x]) => s + x.t, 0);
      return { b, oran: yuzde(d, t), n: h.reduce((s, [, x]) => s + x.n, 0), noktalar: h.map(([w, x]) => ({ t: w, oran: (x.d / x.t) * 100, n: x.n })) };
    });
  }, [donem, tum]); // eslint-disable-line react-hooks/exhaustive-deps

  const yardimlar = l.filter((o) => o.yardim !== undefined);
  const yardimSay = YARDIM.map((_, i) => new Set(yardimlar.filter((o) => o.yardim === i).map((o) => o.acilis ?? o.t)).size);
  const yardimToplam = yardimSay.reduce((a, b) => a + b, 0);

  // Bağımsızlık (yeni kayıtlarda "ikinci" var; eskilerde toplam − doğru − ipucu)
  const bagimsiz = [dogru - ozetL.reduce((s, o) => s + o.dogru, 0), sayili.reduce((s, o) => s + (o.ikinci ?? Math.max(0, o.toplam - o.dogru - o.ipucu)), 0), ipucu];
  const bagimsizToplam = bagimsiz.reduce((a, b) => a + b, 0);
  // Yanıt süresi: ilk dokunuşa kadar ortalama (soru okunurken geçen süre dahil)
  const gecikmeli = l.filter((o) => o.gecikme !== undefined);
  const ortGecikme = gecikmeli.length ? gecikmeli.reduce((s, o) => s + o.gecikme! * o.toplam, 0) / Math.max(1, gecikmeli.reduce((s, o) => s + o.toplam, 0)) : null;
  // Hata örüntüsü: en çok karıştırılan çiftler (yönsüz)
  const karisanlar = useMemo(() => {
    const m = new Map<string, { a: string; b: string; n: number; ad: string }>();
    for (const o of l) for (const [a, b] of o.karisan || []) {
      const [x, y] = [a, b].sort((p, q) => p.localeCompare(q, 'tr')); const k = `${x}|${y}`;
      const z = m.get(k) || { a: x, b: y, n: 0, ad: o.ad }; z.n++; m.set(k, z);
    }
    return [...m.values()].filter((z) => z.n >= 2).sort((p, q) => q.n - p.n).slice(0, 8);
  }, [donem, tum]); // eslint-disable-line react-hooks/exhaustive-deps
  // Konum alışkanlığı: aynı şık sayılı sorularda ilk dokunuşların %70'i aynı yere ve en az 12 dokunuş
  const konumUyari = useMemo(() => {
    const m = new Map<number, number[]>();
    for (const o of l) if (o.konum?.length && o.sikSay && o.sikSay > 1) { const a = m.get(o.sikSay) || Array(o.sikSay).fill(0); for (const i of o.konum) if (i >= 0 && i < a.length) a[i]++; m.set(o.sikSay, a); }
    for (const [n, a] of m) { const top = a.reduce((x, y) => x + y, 0), en = Math.max(...a); if (top >= 12 && en / top >= 0.7) return { n, i: a.indexOf(en), oran: Math.round((en / top) * 100), top }; }
    return null;
  }, [donem, tum]); // eslint-disable-line react-hooks/exhaustive-deps

  const zorlar = useMemo(() => {
    const m = new Map<string, { soru: string; ad: string; n: number }>();
    for (const o of l) for (const s of o.hatalar || []) { const k = `${o.ad}|${s}`; const x = m.get(k) || { soru: s, ad: o.ad, n: 0 }; x.n++; m.set(k, x); }
    return [...m.values()].sort((a, b) => b.n - a.n).slice(0, 10);
  }, [donem, tum]); // eslint-disable-line react-hooks/exhaustive-deps

  const etkinlikler = useMemo(() => {
    const m = new Map<string, { ad: string; n: number; sure: number; d: number; t: number; bitti: number; son: number; yardim?: number; gs: number; gn: number }>();
    for (const o of l) {
      const k = ogeAnah(o), x = m.get(k) || { ad: ogeBul(k)?.oge.baslik || o.ad, n: 0, sure: 0, d: 0, t: 0, bitti: 0, son: 0, gs: 0, gn: 0 };
      x.n++; x.sure += o.sure; if (!o.sayisiz) { x.d += o.dogru; x.t += o.toplam; } if (o.bitti !== false) x.bitti++;
      if (o.gecikme !== undefined) { x.gs += o.gecikme * o.toplam; x.gn += o.toplam; }
      if (o.t > x.son) { x.son = o.t; if (o.yardim !== undefined) x.yardim = o.yardim; }
      m.set(k, x);
    }
    return [...m.values()].sort((a, b) => b.son - a.son);
  }, [donem, tum]); // eslint-disable-line react-hooks/exhaustive-deps

  const duygular = duygulariOku(ogr.id).filter((d) => d.t >= bas);
  const duyguSay = [...duygular.reduce((m, d) => m.set(d.d, (m.get(d.d) || 0) + 1), new Map<string, number>()).entries()].sort((a, b) => b[1] - a[1]);
  const programGun = programGecmisi(ogr.id, 7);
  const stratejiSay = [...duygular.filter((d) => d.s).reduce((m, d) => m.set(d.s!, (m.get(d.s!) || 0) + 1), new Map<string, number>()).entries()].sort((a, b) => b[1] - a[1]);
  const hedefler = hedefleriOku(ogr.id).filter((h) => h.durum === 'suruyor');
  const donemAdi = donem === 'hafta' ? 'Son 7 gün' : donem === 'ay' ? 'Son 30 gün' : 'Tüm zamanlar';

  const paylasMetni = () => [
    `${ogr.name} · Gelişim raporu (${donemAdi}, ${new Date().toLocaleDateString('tr-TR')})`,
    `Çalışma süresi: ${dk(toplamSure)} · Oturum: ${oturumSay} · Tamamlanan: ${tamam}${soru ? ` · İlk denemede doğru: %${yuzde(dogru, soru)}` : ''}`,
    ...beceriler.map((x) => `- ${x.b.baslik}: %${x.oran} (${x.n} oturum)`),
    ...(hedefler.length ? ['Hedefler:', ...hedefler.map((h) => { const il = hedefIlerleme(ogr.id, h, tum); return `- ${h.metin} (${Math.min(il.seri, il.gerekli)}/${il.gerekli})`; })] : []),
    ...(yardimToplam ? [`Yardım düzeyi: ${YARDIM.map((y, i) => `${y.ad} ${yardimSay[i]}`).join(', ')}`] : []),
    ...(bagimsizToplam ? [`Bağımsızlık: ${BAGIMSIZ.map((b, i) => `${b.ad} ${bagimsiz[i]}`).join(', ')}`] : []),
    ...(ortGecikme !== null ? [`Ortalama yanıt süresi: ${ortGecikme.toFixed(1)} sn`] : []),
    ...(karisanlar.length ? ['Karıştırdıkları: ' + karisanlar.map((z) => `${z.a}–${z.b} (${z.n})`).join(', ')] : []),
    ...(zorlar.length ? ['Zorlandığı sorular: ' + zorlar.slice(0, 5).map((z) => `${z.soru} (${z.n})`).join(', ')] : []),
    `Yıldız: ${odulOku(ogr.id).yildiz}`,
    'İlk Sözüm uygulamasından',
  ].join('\n');
  const paylas = async () => {
    const text = paylasMetni();
    try { const { Capacitor } = await import('@capacitor/core'); if (Capacitor.isNativePlatform()) { const { Share } = await import('@capacitor/share'); await Share.share({ title: `${ogr.name} gelişim raporu`, text, dialogTitle: 'Raporu paylaş' }); return; } } catch { return; }
    try { if (navigator.share) { await navigator.share({ title: `${ogr.name} gelişim raporu`, text }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(text); alert('Rapor metni panoya kopyalandı.'); } catch { /* yok */ }
  };

  return (
    <div className="gelisim-rapor">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="flex rounded-full bg-white p-1 shadow-sm ring-1 ring-slate-200" role="radiogroup" aria-label="Dönem">
          {([['hafta', 'Hafta'], ['ay', 'Ay'], ['tumu', 'Tümü']] as const).map(([id, ad]) => (
            <button key={id} role="radio" aria-checked={donem === id} onClick={() => setDonem(id)}
              className={`rounded-full px-4 py-1.5 text-sm font-black ${donem === id ? 'bg-sky-500 text-white' : 'text-slate-600'}`}>{ad}</button>
          ))}
        </div>
        <div className="ml-auto flex gap-2 print:hidden">
          <button onClick={() => void paylas()} className="rounded-full bg-white px-3 py-1.5 text-sm font-black text-slate-700 shadow-sm ring-1 ring-slate-200 active:scale-95">📤 Paylaş</button>
          <button onClick={() => window.print()} className="rounded-full bg-white px-3 py-1.5 text-sm font-black text-slate-700 shadow-sm ring-1 ring-slate-200 active:scale-95">🖨️ Yazdır</button>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Tile ad="Çalışma süresi" deger={dk(toplamSure)} alt={donemAdi} />
        <Tile ad="Oturum" deger={String(oturumSay)} />
        <Tile ad="Tamamlanan" deger={String(tamam)} alt="bitirilen etkinlik" />
        <Tile ad="İlk denemede doğru" deger={soru ? `%${yuzde(dogru, soru)}` : '—'} alt={soru ? `${dogru}/${soru} soru${ipucu ? ` · ${ipucu} ipucu` : ''}` : 'soru sayılı etkinlik yok'} />
      </div>

      {oturumSay === 0 ? (
        <Kart><p className="p-4 text-center text-sm font-semibold text-slate-500">{donemAdi} içinde kayıt yok. {ogr.name} etkinlik yaptıkça burası dolar.</p></Kart>
      ) : (
        <>
          <Kart baslik={donem === 'tumu' ? 'Haftalık çalışma süresi' : 'Günlük çalışma süresi'}>
            <Cubuklar veri={sureVeri} bicim={(v) => dk(v)} aria={`${donemAdi} çalışma süresi`} />
          </Kart>

          {beceriler.length > 0 && (
            <Kart baslik="Becerilere göre ilk denemede doğru">
              <p className="mb-2 text-[11px] font-semibold text-slate-400">Her kutu bir beceri; çizgi {donem === 'hafta' ? 'günlük' : 'haftalık'} doğruluk (0–100). Noktanın üstüne gelince değeri görünür.</p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {beceriler.map((x) => (
                  <div key={x.b.id} className="rounded-xl border border-slate-200 p-2">
                    <div className="flex items-baseline gap-1.5"><span aria-hidden>{x.b.emoji}</span><span className="flex-1 truncate text-sm font-black">{x.b.baslik}</span><span className="text-lg font-black text-slate-800">%{x.oran}</span></div>
                    <div className="text-[11px] font-semibold text-slate-400">{x.n} oturum</div>
                    <Cizgi noktalar={x.noktalar} gunluk={donem === 'hafta'} />
                  </div>
                ))}
              </div>
            </Kart>
          )}

          {hedefler.length > 0 && (
            <Kart baslik="Hedefler">
              {hedefler.map((h) => {
                const il = hedefIlerleme(ogr.id, h, tum);
                return (
                  <div key={h.id} className="border-b border-slate-100 py-1.5 last:border-0">
                    <div className="text-sm font-bold text-slate-700">🎯 {h.metin}</div>
                    {h.ogeler.length > 0 && (
                      <div className="mt-1 flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${il.oran * 100}%`, background: MAVI }} /></div>
                        <span className="text-xs font-black text-slate-600">{Math.min(il.seri, il.gerekli)}/{il.gerekli}{il.ulasti ? ' ✅' : ''}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </Kart>
          )}

          {bagimsizToplam > 0 && (
            <Kart baslik="Bağımsızlık (sorulu etkinlikler)">
              <div className="flex h-7 w-full gap-[2px] overflow-hidden rounded-lg" role="img" aria-label={BAGIMSIZ.map((b, i) => `${b.ad} ${bagimsiz[i]}`).join(', ')}>
                {BAGIMSIZ.map((b, i) => bagimsiz[i] > 0 && <div key={i} title={`${b.ad}: ${bagimsiz[i]}`} style={{ width: `${(bagimsiz[i] / bagimsizToplam) * 100}%`, background: b.renk }} />)}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                {BAGIMSIZ.map((b, i) => (
                  <span key={i} className="flex items-center gap-1 text-xs font-bold text-slate-600">
                    <span className="h-3 w-3 rounded-sm" style={{ background: b.renk }} />{b.ad} <span className="text-slate-800">{bagimsiz[i]} (%{yuzde(bagimsiz[i], bagimsizToplam)})</span>
                  </span>
                ))}
              </div>
              {ortGecikme !== null && <p className="mt-2 text-sm font-bold text-slate-700">⏱ Ortalama yanıt süresi: {ortGecikme.toFixed(1)} sn <span className="text-[11px] font-semibold text-slate-400">(soru ekrana gelince ilk dokunuşa kadar; sesli yönerge süresi dahil)</span></p>}
            </Kart>
          )}

          {konumUyari && (
            <Kart baslik="Konum alışkanlığı">
              <p className="text-sm font-semibold text-amber-700">⚠️ {ogr.name} ilk dokunuşlarının %{konumUyari.oran}'ini {konumAdi(konumUyari.i, konumUyari.n)} şıkka yaptı ({konumUyari.n} şıklı sorularda, {konumUyari.top} dokunuş). Cevaba bakmadan aynı yere dokunuyor olabilir: soruyu birlikte okuyun, şıklara bakmasını bekleyin, kısa mola verin.</p>
            </Kart>
          )}

          {karisanlar.length > 0 && (
            <Kart baslik="En çok karıştırdıkları">
              <p className="mb-1 text-[11px] font-semibold text-slate-400">Doğru cevap yerine ilk dokunduğu şık (en az 2 kez). Bu çiftler için ayırt etme çalışması yapılabilir.</p>
              <div className="flex flex-wrap gap-1.5">{karisanlar.map((z) => <span key={`${z.a}|${z.b}`} title={z.ad} className="rounded-full bg-amber-50 px-2.5 py-1 text-sm font-bold text-amber-800 ring-1 ring-amber-200">{z.a} ↔ {z.b} <span className="text-amber-500">{z.n}×</span></span>)}</div>
            </Kart>
          )}

          {yardimToplam > 0 && (
            <Kart baslik="Yardım düzeyi">
              <div className="flex h-7 w-full gap-[2px] overflow-hidden rounded-lg" role="img" aria-label={YARDIM.map((y, i) => `${y.ad} ${yardimSay[i]}`).join(', ')}>
                {YARDIM.map((y, i) => yardimSay[i] > 0 && <div key={i} title={`${y.ad}: ${yardimSay[i]}`} style={{ width: `${(yardimSay[i] / yardimToplam) * 100}%`, background: y.renk }} />)}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                {YARDIM.map((y, i) => (
                  <span key={i} className="flex items-center gap-1 text-xs font-bold text-slate-600">
                    <span className="h-3 w-3 rounded-sm" style={{ background: y.renk }} />{y.ad} <span className="text-slate-800">{yardimSay[i]}</span>
                  </span>
                ))}
              </div>
            </Kart>
          )}

          {zorlar.length > 0 && (
            <Kart baslik="En çok zorlandığı sorular">
              <ol className="text-sm">
                {zorlar.map((z, i) => (
                  <li key={i} className="flex gap-2 border-b border-slate-100 py-1 last:border-0">
                    <span className="w-5 text-right font-black text-slate-400">{i + 1}.</span>
                    <span className="flex-1 font-semibold text-slate-700">{z.soru} <span className="text-xs text-slate-400">· {z.ad}</span></span>
                    <span className="font-black text-slate-600">{z.n}×</span>
                  </li>
                ))}
              </ol>
            </Kart>
          )}

          <Kart baslik="Etkinlikler">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap">
                <thead><tr className="text-xs text-slate-500">
                  <th className="py-1 pr-2 font-bold">Etkinlik</th><th className="px-1 font-bold">Oturum</th><th className="px-1 font-bold">Süre</th>
                  <th className="px-1 font-bold">Doğru</th><th className="px-1 font-bold">Yanıt</th><th className="px-1 font-bold">Bitti</th><th className="px-1 font-bold">Son</th>
                </tr></thead>
                <tbody>
                  {etkinlikler.map((e, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="!whitespace-normal py-1 pr-2 font-bold text-slate-700">{e.ad}{e.yardim !== undefined && <span className="ml-1 text-[10px] font-bold text-slate-400">({YARDIM[e.yardim]?.ad})</span>}</td>
                      <td className="px-1 text-slate-600">{e.n}</td><td className="px-1 text-slate-600">{dk(e.sure)}</td>
                      <td className="px-1 font-black text-slate-700">{e.t ? `%${yuzde(e.d, e.t)}` : '—'}</td>
                      <td className="px-1 text-slate-600">{e.gn ? `${(e.gs / e.gn).toFixed(1)} sn` : '—'}</td>
                      <td className="px-1 text-slate-600">{e.bitti}</td><td className="px-1 whitespace-nowrap text-xs text-slate-500">{kisaTarih(e.son)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Kart>
        </>
      )}

      <SiklikKarti ogrId={ogr.id} ad={ogr.name} />

      {programGun.length > 0 && (
        <Kart baslik="Öğretmen programı" sag={<span className="text-xs font-bold text-slate-500">Son 7 gün</span>}>
          <ul className="space-y-1.5">
            {programGun.map((g) => (
              <li key={g.tarih} className="flex items-center gap-2 text-sm">
                <span className="w-24 shrink-0 font-bold text-slate-600">{new Date(g.tarih).toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-sky-500" style={{ width: `${Math.round((g.biten / g.toplam) * 100)}%` }} /></div>
                <span className={`w-16 text-right font-black ${g.biten >= g.toplam ? 'text-emerald-600' : 'text-slate-700'}`}>{g.biten}/{g.toplam}{g.biten >= g.toplam ? ' ✓' : ''}</span>
              </li>
            ))}
          </ul>
        </Kart>
      )}

      {duyguSay.length > 0 && (
        <Kart baslik="Bugün Nasılım? seçimleri">
          <div className="flex flex-wrap gap-1.5">{duyguSay.map(([d, n]) => <span key={d} className="rounded-full bg-slate-100 px-2.5 py-1 text-sm font-bold text-slate-700">{d} <span className="text-slate-500">{n}</span></span>)}</div>
          {stratejiSay.length > 0 && <>
            <p className="mt-2 text-xs font-bold text-slate-500">Sonra ne yapmak istedi?</p>
            <div className="mt-1 flex flex-wrap gap-1.5">{stratejiSay.map(([s, n]) => { const x = STRATEJILER.find((y) => y.id === s); return <span key={s} className="rounded-full bg-indigo-50 px-2.5 py-1 text-sm font-bold text-indigo-700">{x ? `${x.emoji} ${x.ad}` : s} <span className="text-indigo-400">{n}</span></span>; })}</div>
          </>}
        </Kart>
      )}

      <div className="mt-2 flex flex-col items-center gap-1 print:hidden">
        <p className="text-center text-xs font-semibold text-slate-400">🔒 Kayıtlar yalnız bu cihazda durur.</p>
        {/* Eski ekranlar yalnız harf ve kavram etkinliklerini sayar; bu sayfa bütün etkinlikleri kapsar (2026-12-06) */}
        <p className="text-center text-xs font-semibold text-slate-400">Yalnız harf ve kavram etkinlikleri için eski ekranlar:</p>
        <div className="flex gap-3">
          <button onClick={onEskiRapor} className="text-xs font-bold text-sky-600 underline">Eski ayrıntılı rapor</button>
          {onRozetler && <button onClick={onRozetler} className="text-xs font-bold text-sky-600 underline">Rozetler</button>}
        </div>
      </div>
    </div>
  );
};

export default GelisimSekmesi;
