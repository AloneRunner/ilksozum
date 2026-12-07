// Okuma yöntemleri ders adımları (ELAKİN, ANETİL; Gökhan Hoca 2026-12-07).
// Hecelerin rengi sırayla değişir (kitaplardaki gibi), yeni harf kırmızıdır. Süre ya da doğruluk ölçülmez (Hoca kararı).
import React, { useMemo, useRef, useState } from 'react';
import { speak, playEffect } from '../../services/speechService.ts';
import { imageData } from '../../services/database/imageData.ts';
import { nesneUrl } from '../../services/nesneGorsel.ts';
import KonusanAgiz from '../agiz/KonusanAgiz.tsx';
import { HarfIzleme, type HarfIzlemeTutamac } from '../yazma/HarfIzleme.tsx';
import { useAppContext } from '../../contexts/AppContext.ts';
import { kucuk, buyuk } from '../../data/okuma/hece.ts';
import { RenkliMetin, YENI_RENK } from './RenkliMetin.tsx';
import type { OkumaAdim } from '../../data/okuma/dersler.ts';

const say = (m: string) => { void speak(m); };

let resimler: Map<string, string> | null = null;
const resimBul = (kelime: string) => {
  if (!resimler) {
    resimler = new Map();
    for (const r of imageData) { const k = kucuk(r.word || ''); if (k && !resimler.has(k)) resimler.set(k, r.imageUrl); }
  }
  const u = resimler.get(kucuk(kelime));
  return u ? nesneUrl(u) : undefined;
};

export { RenkliMetin } from './RenkliMetin.tsx';

interface AdimProps { adim: OkumaAdim; renk: [string, string]; yeni: string[]; ornekler: string[] }

const Baslik: React.FC<{ yazi: string; alt?: string }> = ({ yazi, alt }) => (
  <div className="text-center mb-3">
    <h2 className="text-2xl sm:text-3xl font-black text-slate-800">{yazi}</h2>
    {alt && <p className="text-sm sm:text-base text-slate-500 font-semibold">{alt}</p>}
  </div>
);

const kart = 'bg-white rounded-2xl shadow-md border-2 border-slate-100 active:scale-95 transition-transform';

// ------------------------------------------------------------ Tanış
const Tanis: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'tanis' }> }> = ({ adim, ornekler, renk }) => (
  <div className="flex flex-col items-center">
    <Baslik yazi={adim.harfler.length > 2 ? 'Bu grubun harfleri' : 'Yeni harf'} alt="Dokun ve dinle" />
    <KonusanAgiz className="w-24 h-24 sm:w-32 sm:h-32 mb-3 drop-shadow" buyukAgiz />
    <div className="flex flex-wrap justify-center gap-3">
      {adim.harfler.map((h) => (
        <button key={h} onClick={() => say(h)} className={`${kart} px-6 py-4 font-black`} style={{ color: YENI_RENK }}>
          <span className="text-6xl sm:text-7xl">{buyuk(h)}</span> <span className="text-5xl sm:text-6xl">{h}</span>
        </button>
      ))}
    </div>
    {ornekler.length > 0 && (
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {ornekler.slice(0, 3).map((k) => {
          const r = resimBul(k);
          return (
            <button key={k} onClick={() => say(k)} className={`${kart} px-4 py-2 flex flex-col items-center`}>
              {r && <img src={r} alt="" className="w-20 h-20 object-contain" draggable={false} />}
              <RenkliMetin metin={k} renk={renk} className="text-3xl font-black" />
            </button>
          );
        })}
      </div>
    )}
  </div>
);

// ------------------------------------------------------------ Birleştir (e + l → el)
const Birlestir: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'birlestir' }> }> = ({ adim, renk, yeni }) => {
  const [acik, setAcik] = useState<Set<number>>(new Set());
  const ac = (i: number, hece: string) => { setAcik((s) => new Set(s).add(i)); say(hece); };
  return (
    <div className="flex flex-col items-center w-full">
      <Baslik yazi="Sesleri birleştir" alt="Satıra dokun: iki ses birleşip hece olsun" />
      <div className="flex flex-col gap-2.5 w-full max-w-md">
        {adim.ciftler.map(([a, b], i) => {
          const birlesti = acik.has(i);
          return (
            <button key={i} onClick={() => ac(i, a + b)} className={`${kart} flex items-center justify-center gap-3 py-2.5`}>
              <span className={`text-4xl font-black transition-transform duration-500 ${birlesti ? 'translate-x-3' : ''}`} style={{ color: yeni.includes(a) ? YENI_RENK : renk[0] }}>{a}</span>
              <span className={`text-3xl text-slate-400 transition-opacity duration-300 ${birlesti ? 'opacity-0' : ''}`}>+</span>
              <span className={`text-4xl font-black transition-transform duration-500 ${birlesti ? '-translate-x-3' : ''}`} style={{ color: yeni.includes(b) ? YENI_RENK : renk[0] }}>{b}</span>
              <span className="text-3xl text-slate-400 mx-1">→</span>
              <span className={`min-w-[4.5rem] text-4xl font-black rounded-xl px-2 ${birlesti ? 'bg-amber-100' : 'bg-slate-100 text-transparent'}`}>
                {birlesti ? <RenkliMetin metin={a + b} renk={renk} yeni={yeni} /> : '?'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ Hece tablosu
const Tablo: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'tablo' }> }> = ({ adim, renk, yeni }) => {
  const sutun = Math.max(...adim.satirlar.map((r) => r.length));
  const kucukHucre = sutun > 5;
  return (
    <div className="flex flex-col items-center w-full">
      <Baslik yazi={adim.baslik} alt="Soldan sağa oku. Heceye dokun ve dinle" />
      <div className="grid gap-1.5 sm:gap-2 w-full" style={{ gridTemplateColumns: `repeat(${sutun}, minmax(0, 1fr))`, maxWidth: `${sutun * 5.5}rem` }}>
        {adim.satirlar.flatMap((r, i) => [...r, ...Array(sutun - r.length).fill('')].map((h, j) => h
          ? (
            <button key={`${i}-${j}`} onClick={() => say(h)} className={`${kart} py-2 font-black ${kucukHucre ? 'text-2xl sm:text-4xl' : 'text-3xl sm:text-4xl'}`}>
              <RenkliMetin metin={h} renk={[renk[0], renk[0]]} yeni={yeni} />
            </button>
          )
          : <span key={`${i}-${j}`} />))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ Kapalı hece kur (ka + l → kal)
const Kapali: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'kapali' }> }> = ({ adim, renk, yeni }) => {
  const [acik, setAcik] = useState<Set<number>>(new Set());
  return (
    <div className="flex flex-col items-center w-full">
      <Baslik yazi="Kapalı hece kur" alt="Heceye bir ses ekle, dokun ve oku" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-xl">
        {adim.ornekler.map(([a, b], i) => (
          <button key={i} onClick={() => { setAcik((s) => new Set(s).add(i)); say(a + b); }} className={`${kart} flex items-center justify-center gap-2 py-2.5 text-4xl font-black`}>
            <RenkliMetin metin={a} renk={[renk[0], renk[0]]} yeni={yeni} />
            <span className="text-slate-400 text-3xl">+</span>
            <RenkliMetin metin={b} renk={[renk[0], renk[0]]} yeni={yeni} />
            <span className="text-slate-400 text-3xl">→</span>
            <span className={`rounded-xl px-2 ${acik.has(i) ? 'bg-amber-100' : 'bg-slate-100 text-transparent'}`}>{acik.has(i) ? <RenkliMetin metin={a + b} renk={[renk[0], renk[0]]} yeni={yeni} /> : '???'}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ Kelimeler
const KelimeKarti: React.FC<{ k: string; renk: [string, string]; yeni: string[]; resimli?: boolean }> = ({ k, renk, yeni, resimli = true }) => {
  const r = resimli ? resimBul(k) : undefined;
  return (
    <button onClick={() => say(k)} className={`${kart} px-3 py-2 flex flex-col items-center justify-center gap-1`}>
      {r && <img src={r} alt="" className="w-14 h-14 sm:w-16 sm:h-16 object-contain" draggable={false} loading="lazy" />}
      <RenkliMetin metin={k} renk={renk} yeni={yeni} className="text-2xl sm:text-3xl font-black" />
    </button>
  );
};

const Kelimeler: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'kelime' }> }> = ({ adim, renk, yeni }) => (
  <div className="flex flex-col items-center w-full">
    <Baslik yazi="Kelimeleri okuyalım" alt="Heceler renkli. Önce sen oku, sonra dokun ve dinle" />
    <div className="flex flex-wrap justify-center gap-2.5 max-w-3xl">
      {adim.kelimeler.map((k) => <KelimeKarti key={k} k={k} renk={renk} yeni={yeni} />)}
    </div>
    {adim.isimler.length > 0 && (
      <>
        <p className="mt-5 mb-2 text-lg font-black text-slate-600">İsimler</p>
        <div className="flex flex-wrap justify-center gap-2.5 max-w-3xl">
          {adim.isimler.map((k) => <KelimeKarti key={k} k={k} renk={renk} yeni={yeni} resimli={false} />)}
        </div>
      </>
    )}
  </div>
);

// ------------------------------------------------------------ Kelime merdiveni
const Merdiven: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'merdiven' }> }> = ({ adim, renk, yeni }) => (
  <div className="flex flex-col items-center w-full">
    <Baslik yazi="Kelime merdiveni" alt="Her basamakta kelime biraz büyüyor" />
    <div className="flex flex-wrap justify-center gap-8">
      {adim.basamaklar.map((m, i) => (
        <div key={i} className="flex flex-col gap-2">
          {m.map((k, j) => (
            <button key={k} onClick={() => say(k)} className={`${kart} px-4 py-1.5 text-left`} style={{ marginLeft: `${j * 1.25}rem` }}>
              <RenkliMetin metin={k} renk={renk} yeni={yeni} className="text-3xl font-black" />
            </button>
          ))}
        </div>
      ))}
    </div>
  </div>
);

// ------------------------------------------------------------ Tek parçası değişen kelimeler
const Farkli: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'farkli' }> }> = ({ adim, renk, yeni }) => (
  <div className="flex flex-col items-center w-full">
    <Baslik yazi="Benzer kelimeler" alt="Hangi parça değişti? Dikkatle oku" />
    <div className="flex flex-col gap-3 w-full max-w-xl">
      {adim.setler.map((s, i) => (
        <div key={i} className="flex flex-wrap justify-center gap-2.5">
          {s.map((k) => <KelimeKarti key={k} k={k} renk={renk} yeni={yeni} resimli={false} />)}
        </div>
      ))}
    </div>
  </div>
);

// ------------------------------------------------------------ Cümleler, piramit, metin
const Satirlar: React.FC<{ satirlar: string[]; renk: [string, string]; yeni: string[]; ortala?: boolean; kutu?: boolean }> = ({ satirlar, renk, yeni, ortala, kutu }) => (
  <div className={`flex flex-col gap-2 w-full max-w-2xl ${kutu ? 'bg-white rounded-3xl shadow-xl border-4 border-amber-100 p-4 sm:p-6' : ''}`}>
    {satirlar.map((s, i) => (
      <button key={i} onClick={() => say(s)} className={`${kutu ? 'rounded-xl hover:bg-amber-50 py-1 px-2' : `${kart} px-4 py-3`} ${ortala ? 'text-center' : 'text-left'} active:scale-[0.98]`}>
        <RenkliMetin metin={s} renk={renk} yeni={yeni} className="text-2xl sm:text-3xl font-bold leading-snug" />
      </button>
    ))}
  </div>
);

// ------------------------------------------------------------ Kaç tane? (hece sayma)
const Say: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'say' }> }> = ({ adim, renk, yeni }) => {
  const [bulunan, setBulunan] = useState<Set<number>>(new Set());
  const [sallanan, setSallanan] = useState<number | null>(null);
  const toplam = adim.ogeler.filter((o) => o === adim.hedef).length;
  const dokun = (i: number) => {
    if (adim.ogeler[i] === adim.hedef) {
      if (bulunan.has(i)) return;
      const y = new Set(bulunan).add(i);
      setBulunan(y);
      if (y.size === toplam) { playEffect('correct'); say(`Aferin! ${toplam} tane ${adim.hedef} var.`); } else say(adim.hedef);
    } else { setSallanan(i); setTimeout(() => setSallanan(null), 500); }
  };
  return (
    <div className="flex flex-col items-center w-full">
      <button onClick={() => say(`${adim.hedef} hecesini bul. Hepsine dokun.`)} className="text-center mb-3">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800">
          Kaç tane <span className="px-2 rounded-xl bg-amber-100"><RenkliMetin metin={adim.hedef} renk={[renk[0], renk[0]]} yeni={yeni} /></span> var?
        </h2>
        <p className="text-sm sm:text-base text-slate-500 font-semibold">Hepsine dokun · {bulunan.size} / {toplam}</p>
      </button>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {adim.ogeler.map((o, i) => (
          <button key={i} onClick={() => dokun(i)}
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full text-2xl sm:text-3xl font-black shadow-md border-2 transition-all ${bulunan.has(i) ? 'bg-emerald-400 border-emerald-500 text-white scale-105' : 'bg-white border-slate-100'} ${sallanan === i ? 'animate-shake' : ''}`}>
            {bulunan.has(i) ? o : <RenkliMetin metin={o} renk={[renk[0], renk[0]]} yeni={yeni} />}
          </button>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ Oku ve boya (yumurta tablosu gibi; süre yok)
const BOYALAR = ['bg-rose-300', 'bg-amber-300', 'bg-lime-300', 'bg-sky-300', 'bg-violet-300', 'bg-pink-300'];
const Boya: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'boya' }> }> = ({ adim, renk, yeni }) => {
  const [boyali, setBoyali] = useState<Set<number>>(new Set());
  const dokun = (i: number) => {
    if (boyali.has(i)) { say(adim.ogeler[i]); return; } // boyanmışa dokununca okunuşu dinlenir (kontrol)
    setBoyali((s) => new Set(s).add(i));
  };
  return (
    <div className="flex flex-col items-center w-full">
      <Baslik yazi={adim.baslik} alt="Sesli oku, sonra dokunup boya. Boyalıya dokunursan dinlersin" />
      <div className="flex flex-wrap justify-center gap-2.5 max-w-2xl">
        {adim.ogeler.map((o, i) => (
          <button key={i} onClick={() => dokun(i)}
            className={`min-w-[5rem] px-3 py-3 rounded-[50%] shadow-md border-2 border-white text-2xl sm:text-3xl font-black transition-colors ${boyali.has(i) ? BOYALAR[i % BOYALAR.length] : 'bg-white'}`}>
            <RenkliMetin metin={o} renk={renk} yeni={yeni} />
          </button>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ Labirent (yol boyunca oku; ANETİL kitabındaki gibi)
const LS = 5, LC = 6; // satır, sütun
/** Kendine değmeyen yol: sol üstten sağ alta; yol hücreleri yalnız önceki ve sonraki hücreye komşu (yol hep açık görünür) */
const labirentYolu = (tohum: number): number[] => {
  let s = tohum * 7919 + 17;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const komsu = (h: number) => { const r = Math.floor(h / LC), c = h % LC; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < LS && b < LC).map(([a, b]) => a * LC + b); };
  const hedef = LS * LC - 1;
  for (let deneme = 0; deneme < 300; deneme++) {
    const yol = [0];
    const ara = (): boolean => {
      const h = yol[yol.length - 1];
      if (h === hedef) return yol.length >= 9;
      const adaylar = komsu(h).filter((n) => !yol.includes(n) && komsu(n).every((k) => k === h || !yol.includes(k))).sort(() => rnd() - 0.5);
      for (const n of adaylar) { yol.push(n); if (ara()) return true; yol.pop(); }
      return false;
    };
    if (ara()) return yol;
  }
  return [0, 1, 2, 3, 4, 5, 11, 17, 23, 29]; // olmazsa düz yol
};

const Labirent: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'labirent' }> }> = ({ adim, renk, yeni }) => {
  const yol = useMemo(() => labirentYolu(adim.tohum), [adim.tohum]);
  const [konum, setKonum] = useState(0); // tavşanın yoldaki sırası
  const yazi = (sira: number) => adim.ogeler[sira % adim.ogeler.length];
  const bitti = konum === yol.length - 1;
  const dokun = (sira: number) => {
    if (sira !== konum + 1) return;
    say(yazi(sira));
    setKonum(sira);
    if (sira === yol.length - 1) setTimeout(() => playEffect('correct'), 400);
  };
  return (
    <div className="flex flex-col items-center w-full">
      <Baslik yazi="Labirent" alt={bitti ? 'Aferin! Havuca ulaştın' : 'Tavşanı havuca götür: yoldaki heceleri sırayla oku ve dokun'} />
      <div className="grid gap-1 p-2 rounded-3xl bg-emerald-700/80 shadow-xl" style={{ gridTemplateColumns: `repeat(${LC}, minmax(0, 1fr))`, width: 'min(100%, 30rem)' }}>
        {Array.from({ length: LS * LC }, (_, h) => {
          const sira = yol.indexOf(h);
          if (sira < 0) return <div key={h} className="aspect-square rounded-lg bg-emerald-500 flex items-center justify-center text-lg opacity-90">🌳</div>;
          const gecildi = sira <= konum, siradaki = sira === konum + 1;
          return (
            <button key={h} onClick={() => dokun(sira)}
              className={`relative aspect-square rounded-lg flex items-center justify-center font-black text-lg sm:text-2xl transition-colors ${gecildi ? 'bg-amber-200' : 'bg-amber-50'} ${siradaki ? 'ring-4 ring-orange-400 animate-pulse' : ''}`}>
              {sira === konum ? <span className="text-2xl sm:text-3xl">🐰</span> : sira === yol.length - 1 && !bitti ? <span className="absolute -top-2 -right-1 text-base">🥕</span> : null}
              {sira !== konum && <RenkliMetin metin={yazi(sira)} renk={[renk[0], renk[0]]} yeni={yeni} />}
            </button>
          );
        })}
      </div>
      {bitti && <button onClick={() => setKonum(0)} className="mt-3 px-5 py-2 rounded-xl font-bold bg-white shadow active:scale-95">🔁 Yeniden</button>}
    </div>
  );
};

// ------------------------------------------------------------ Çark (çevir, çıkan heceyi oku)
const CARK_RENK = ['#fde68a', '#bbf7d0', '#bfdbfe', '#fecdd3', '#ddd6fe', '#fed7aa', '#a5f3fc', '#f5d0fe'];
const Cark: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'cark' }> }> = ({ adim, renk, yeni }) => {
  const n = adim.ogeler.length, dilim = 360 / n;
  const [aci, setAci] = useState(0);
  const [donuyor, setDonuyor] = useState(false);
  const [secilen, setSecilen] = useState<number | null>(null);
  const cevir = () => {
    if (donuyor) return;
    let i = Math.floor(Math.random() * n);
    if (i === secilen && n > 1) i = (i + 1) % n;
    const hedef = (360 - (i * dilim + dilim / 2)) % 360; // seçilen dilimin ortası üstteki oka gelsin
    const fark = ((hedef - (aci % 360)) + 360) % 360;
    setSecilen(null); setDonuyor(true); setAci(aci + 1440 + fark);
    setTimeout(() => { setDonuyor(false); setSecilen(i); }, 2700);
  };
  const r = 100;
  return (
    <div className="flex flex-col items-center w-full">
      <Baslik yazi="Hece çarkı" alt="Çarkı çevir. Okun gösterdiği heceyi oku, sonra dokunup dinle" />
      <div className="relative" style={{ width: 'min(78vw, 18rem)', aspectRatio: '1' }}>
        <div className="absolute left-1/2 -translate-x-1/2 -top-1 z-10 text-3xl drop-shadow">🔻</div>
        <svg viewBox="-105 -105 210 210" className="w-full h-full drop-shadow-xl" style={{ transform: `rotate(${aci}deg)`, transition: donuyor ? 'transform 2.6s cubic-bezier(.17,.67,.21,1)' : 'none' }}>
          {adim.ogeler.map((h, i) => {
            const a0 = ((i * dilim - 90) * Math.PI) / 180, a1 = (((i + 1) * dilim - 90) * Math.PI) / 180, orta = (((i + 0.5) * dilim - 90) * Math.PI) / 180;
            return (
              <g key={i}>
                <path d={`M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 0 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`} fill={CARK_RENK[i % CARK_RENK.length]} stroke="#fff" strokeWidth="2" />
                <text x={66 * Math.cos(orta)} y={66 * Math.sin(orta)} textAnchor="middle" dominantBaseline="central" fontSize={h.length > 3 ? 17 : 21} fontWeight="900" fill={renk[0]}
                  transform={`rotate(${(i + 0.5) * dilim} ${66 * Math.cos(orta)} ${66 * Math.sin(orta)})`}>{h}</text>
              </g>
            );
          })}
          <circle r="16" fill="#fff" stroke="#e2e8f0" strokeWidth="3" />
        </svg>
      </div>
      <div className="mt-4 flex items-center gap-3 min-h-[5rem]">
        <button onClick={cevir} disabled={donuyor} className="px-6 py-3 rounded-2xl text-xl font-black text-white bg-sky-500 shadow-lg active:scale-95 disabled:opacity-60">🎡 Çevir</button>
        {secilen !== null && (
          <button onClick={() => say(adim.ogeler[secilen])} className={`${kart} px-6 py-2 text-5xl font-black`}>
            <RenkliMetin metin={adim.ogeler[secilen]} renk={[renk[0], renk[0]]} yeni={yeni} />
          </button>
        )}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ Yaz (HarfIzleme; atlanabilir)
const Yaz: React.FC<AdimProps & { adim: Extract<OkumaAdim, { tur: 'yaz' }> } & { onDevam: () => void }> = ({ adim, onDevam }) => {
  const { profile } = useAppContext();
  const izleme = useRef<HarfIzlemeTutamac>(null);
  const [oran, setOran] = useState(0);
  const [uyari, setUyari] = useState('');
  return (
    <div className="flex flex-col items-center w-full">
      <Baslik yazi="Yazalım" alt={`Parmağınla "${adim.metin}" üzerinden geç`} />
      <HarfIzleme ref={izleme} metin={adim.metin} hassasiyet={profile.activeProfile?.cizim || 'normal'}
        renk={{ harf: '#fed7aa', harfBitti: 'rgba(74,222,128,0.85)', cizgi: '#ea580c' }}
        onDurum={(o, u) => { setOran(o); setUyari(u); }} onTamam={onDevam}
        className="bg-white rounded-3xl border-4 border-amber-100 shadow-xl" style={{ width: '85%', maxWidth: '380px' }} />
      <div className="mt-2 w-[85%] max-w-[380px]">
        <div className="h-2.5 w-full rounded-full bg-amber-100"><div className="h-2.5 rounded-full bg-emerald-400 transition-all" style={{ width: `${Math.round(oran * 100)}%` }} /></div>
        <p className="mt-1 min-h-[1.25rem] text-center text-sm font-semibold text-amber-700">{uyari}</p>
      </div>
      <button onClick={() => { setUyari(''); izleme.current?.temizle(); }} className="mt-1 px-6 py-2.5 rounded-xl font-bold bg-slate-100 text-slate-600 active:scale-95">Temizle</button>
    </div>
  );
};

export const ADIM_ADI: Record<OkumaAdim['tur'], string> = {
  tanis: 'Tanış', birlestir: 'Birleştir', tablo: 'Hece tablosu', kapali: 'Kapalı hece', kelime: 'Kelimeler', merdiven: 'Merdiven',
  farkli: 'Benzer kelimeler', cumle: 'Cümleler', piramit: 'Cümle piramidi', metin: 'Okuma metni', say: 'Kaç tane?', boya: 'Oku ve boya', yaz: 'Yaz',
  labirent: 'Labirent', cark: 'Hece çarkı',
};

/** Bir adımı çizer. Yaz adımı tamamlanınca kendisi ilerletir; diğerlerinde "Devam" düğmesi dışarıda. */
export const OkumaAdimi: React.FC<AdimProps & { onDevam: () => void }> = (girdi) => {
  // Kırmızı yeni harf yalnız hece adımlarında; kelime ve cümlelerde turuncu heceyle karışıyor
  const heceAdimi = ['tanis', 'birlestir', 'tablo', 'kapali', 'say', 'labirent', 'cark'].includes(girdi.adim.tur);
  const p = heceAdimi ? girdi : { ...girdi, yeni: [] };
  const { adim, renk, yeni } = p;
  switch (adim.tur) {
    case 'tanis': return <Tanis {...p} adim={adim} />;
    case 'birlestir': return <Birlestir {...p} adim={adim} />;
    case 'tablo': return <Tablo {...p} adim={adim} />;
    case 'kapali': return <Kapali {...p} adim={adim} />;
    case 'kelime': return <Kelimeler {...p} adim={adim} />;
    case 'merdiven': return <Merdiven {...p} adim={adim} />;
    case 'farkli': return <Farkli {...p} adim={adim} />;
    case 'cumle': return <div className="flex flex-col items-center w-full"><Baslik yazi="Cümleleri okuyalım" alt="Önce sen oku, sonra dokun ve dinle" /><Satirlar satirlar={adim.cumleler} renk={renk} yeni={yeni} /></div>;
    case 'piramit': {
      const geri = adim.satirlar.slice(0, -1).reverse();
      return <div className="flex flex-col items-center w-full"><Baslik yazi="Cümle piramidi" alt="Cümle büyüyor, sonra küçülüyor" /><Satirlar satirlar={[...adim.satirlar, ...geri]} renk={renk} yeni={yeni} ortala kutu /></div>;
    }
    case 'metin': return <div className="flex flex-col items-center w-full"><Baslik yazi="Okuma metni" alt="Satıra dokunursan dinlersin" /><Satirlar satirlar={adim.satirlar} renk={renk} yeni={yeni} kutu /></div>;
    case 'say': return <Say {...p} adim={adim} />;
    case 'boya': return <Boya {...p} adim={adim} />;
    case 'labirent': return <Labirent {...p} adim={adim} />;
    case 'cark': return <Cark {...p} adim={adim} />;
    case 'yaz': return <Yaz {...p} adim={adim} />;
  }
};
