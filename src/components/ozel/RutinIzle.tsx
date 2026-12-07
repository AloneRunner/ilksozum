import React, { useEffect, useRef, useState } from 'react';
import KonusanAgiz from '../agiz/KonusanAgiz.tsx';
import { speak, cancelSpeech, playEffect } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import type { Rutin } from './ozelVeri.ts';
import { bekle } from './ozelOrtak.tsx';

// "▶ İzle" (video modelleme, Gökhan Hoca 2026-12-07: "animasyon tarzı, hareketleri sırayla yapacak"; Kaan: paket büyümesin).
// Video dosyası yok: rutinin basamak resimleri sırayla akar, Gökçe anlatır, o an yapılan hareket resmin üstünde canlanır
// (ovalarken resim ovalanır ve köpük çıkar, ıslatırken su damlar). Altyazı Gökçe'nin söylediği harfle birlikte yanar.
// Ek boyut: 0 MB (resimler ve sesler zaten uygulamada).

type Hareket = 'ovma' | 'kopuk' | 'su' | 'sus';
const hareketBul = (yazi: string): Hareket => {
  const y = yazi.toLocaleLowerCase('tr');
  if (/köpürt|ovala|sabunla|şampuan/.test(y)) return 'kopuk';
  if (/ıslat|durula|yıka|çalkala|su doldur/.test(y)) return 'su';
  if (/fırçala|tara\b|kurula|kurulan|\bsil\b/.test(y)) return 'ovma';
  return 'sus';
};

const STIL = `
@keyframes izle-gir { from { opacity: 0; transform: scale(1.05) } to { opacity: 1; transform: none } }
@keyframes izle-kb { from { transform: scale(1) translate(0,0) } to { transform: scale(1.13) translate(var(--kx), var(--ky)) } }
@keyframes izle-ov { 0%,100% { transform: translateX(0) rotate(0) } 25% { transform: translateX(-1.6%) rotate(-0.8deg) } 75% { transform: translateX(1.6%) rotate(0.8deg) } }
@keyframes izle-kabarcik { 0% { opacity: 0; transform: translateY(0) scale(.4) } 15% { opacity: .95 } 100% { opacity: 0; transform: translateY(-34cqh) scale(1.15) } }
@keyframes izle-damla { 0% { opacity: 0; transform: translateY(0) } 10% { opacity: .9 } 85% { opacity: .9 } 100% { opacity: 0; transform: translateY(24cqh) } }
@keyframes izle-bitti { 0% { opacity: 0; transform: scale(.6) } 60% { opacity: 1; transform: scale(1.08) } 100% { opacity: 1; transform: scale(1) } }
`;

// Köpük ve su parçacıkları: yerleri sabit (her açılışta aynı), gecikmeler sırayla
const KABARCIK = Array.from({ length: 14 }, (_, i) => ({ x: 22 + ((i * 37) % 56), y: 58 + ((i * 23) % 22), r: 3 + ((i * 7) % 5), d: (i * 0.23) % 1.6 }));
// su: resmin ortasından (musluk ve eller hizası) aşağı; başın üstünden yağmur gibi düşmesin
const DAMLA = Array.from({ length: 10 }, (_, i) => ({ x: 40 + ((i * 29) % 26), d: (i * 0.19) % 1.2 }));

const Parcaciklar: React.FC<{ tur: Hareket }> = ({ tur }) => {
  if (tur === 'kopuk') return (
    <div className="pointer-events-none absolute inset-0" style={{ containerType: 'size' }}>
      {KABARCIK.map((b, i) => (
        <span key={i} className="absolute rounded-full border-2 border-white/90 bg-white/50 shadow-[inset_-2px_-2px_4px_rgba(125,211,252,.6)]"
          style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.r}%`, aspectRatio: '1', animation: `izle-kabarcik 1.9s ease-out ${b.d}s infinite both` }} />
      ))}
    </div>
  );
  if (tur === 'su') return (
    <div className="pointer-events-none absolute inset-0" style={{ containerType: 'size' }}>
      {DAMLA.map((d, i) => (
        <span key={i} className="absolute" style={{ left: `${d.x}%`, top: '34%', width: '2.4%', aspectRatio: '0.7', background: 'radial-gradient(circle at 40% 35%, #e0f2fe, #38bdf8 70%)', borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', animation: `izle-damla 1.3s ease-in ${d.d}s infinite both` }} />
      ))}
    </div>
  );
  return null;
};

// Altyazı: Gökçe'nin söylediği harfe kadar renkli (karaoke)
const Altyazi: React.FC<{ metin: string; harf: number }> = ({ metin, harf }) => (
  <p className="text-center text-3xl sm-landscape:text-2xl font-black leading-tight">
    {Array.from(metin).map((h, i) => <span key={i} className={i <= harf ? 'text-sky-600' : 'text-slate-400'} style={{ transition: 'color .12s' }}>{h}</span>)}
  </p>
);

const RutinIzle: React.FC<{ rutin: Rutin; onSenYap: () => void }> = ({ rutin, onSenYap }) => {
  const n = rutin.adimlar.length;
  const [adim, setAdim] = useState(0);
  const [onceki, setOnceki] = useState<number | null>(null);
  const [oynuyor, setOynuyor] = useState(false);
  const [basladi, setBasladi] = useState(false);
  const [konusuyor, setKonusuyor] = useState(false);
  const [harf, setHarf] = useState(-1);
  const [bitti, setBitti] = useState(false);
  const calisma = useRef(0);
  const a = rutin.adimlar[adim];
  const hareket = hareketBul(a.yazi);

  // Resimler önceden yüklensin (geçişte boş kare görünmesin)
  useEffect(() => { rutin.adimlar.forEach((x) => { const i = new Image(); i.src = x.url; }); }, [rutin]);
  useEffect(() => () => { calisma.current++; void cancelSpeech(); }, []);

  const durdur = () => { calisma.current++; setOynuyor(false); setKonusuyor(false); void cancelSpeech(); };

  const oynat = async (bas: number) => {
    const no = ++calisma.current;
    const devam = () => no === calisma.current;
    setOynuyor(true); setBasladi(true); setBitti(false);
    if (bas === 0) etkinlikSay(`İzle: ${rutin.ad}`, 'acildi');
    for (let i = bas; i < n; i++) {
      setOnceki(i === bas ? null : i - 1); setAdim(i); setHarf(-1);
      await bekle(550); if (!devam()) return;
      const t0 = Date.now();
      setKonusuyor(true);
      await speak(rutin.adimlar[i].soz); if (!devam()) return;
      setHarf(Infinity); setKonusuyor(false);
      // hareket en az ~3 sn görünsün; sonra kısa soluk
      await bekle(Math.max(0, 2600 - (Date.now() - t0)) + 800); if (!devam()) return;
    }
    setOynuyor(false); setBitti(true);
    void playEffect('finish', { volume: 0.5 });
    etkinlikSay(`İzle: ${rutin.ad}`, 'bitti');
  };

  const git = (i: number) => {
    const j = Math.max(0, Math.min(n - 1, i));
    if (oynuyor) { void oynat(j); return; }
    calisma.current++; void cancelSpeech(); setBitti(false); setOnceki(adim); setAdim(j); setHarf(Infinity); setBasladi(true);
  };

  // Yakınlaşma her adımda başka yöne kaysın (kamera hareketi)
  const yon = [['-3%', '-2%'], ['3%', '-2%'], ['-2%', '2%'], ['2%', '2%']][adim % 4];
  const aktifHareket = konusuyor || (oynuyor && harf === Infinity) ? hareket : 'sus';

  return (
    <div className="flex-1 flex flex-col landscape:flex-row items-center justify-center gap-3 landscape:gap-6">
      <style>{STIL}</style>
      <div className="relative shrink-0 w-[min(100%,50vh)] sm-landscape:w-[min(46vw,62vh)] aspect-square rounded-3xl overflow-hidden shadow-xl bg-white">
        {onceki !== null && <img src={rutin.adimlar[onceki].url} alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover" />}
        <div key={adim} className="absolute inset-0" style={{ animation: 'izle-gir .55s ease-out both' }}>
          <div className="absolute inset-0" style={{ animation: aktifHareket !== 'sus' && aktifHareket !== 'su' ? 'izle-ov .5s ease-in-out infinite' : undefined }}>
            <img src={a.url} alt={a.yazi} draggable={false} className="absolute inset-0 w-full h-full object-cover"
              style={{ transformOrigin: '56% 50%', ['--kx' as string]: yon[0], ['--ky' as string]: yon[1], animation: basladi ? 'izle-kb 7s ease-out both' : undefined } as React.CSSProperties} />
          </div>
          <Parcaciklar tur={aktifHareket} />
        </div>
        <span className="absolute top-2 left-2 rounded-full bg-sky-500/90 px-3 py-1 text-base font-black text-white shadow">{adim + 1} / {n}</span>
        {!basladi && (
          <button onClick={() => void oynat(0)} className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/25 active:bg-black/35" aria-label="İzle">
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white/95 pl-2 text-5xl text-sky-600 shadow-2xl">▶</span>
            <span className="rounded-full bg-white/95 px-4 py-1 text-xl font-black text-slate-700 shadow">İzle</span>
          </button>
        )}
        {bitti && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/70 backdrop-blur-[2px]">
            <span className="text-5xl font-black text-emerald-600 drop-shadow" style={{ animation: 'izle-bitti .6s ease-out both' }}>Bitti! 👏</span>
            <button onClick={onSenYap} className="rounded-3xl bg-emerald-500 px-6 py-3 text-2xl font-black text-white shadow-lg active:scale-95">👣 Şimdi sen yap</button>
            <button onClick={() => void oynat(0)} className="rounded-3xl bg-white px-5 py-2 text-lg font-black text-slate-700 shadow active:scale-95">🔁 Tekrar izle</button>
          </div>
        )}
      </div>

      <div className="flex w-full max-w-md flex-col items-center gap-3">
        <div className="flex items-center gap-3">
          <KonusanAgiz className="w-16 h-16 sm-landscape:w-12 sm-landscape:h-12 shrink-0 drop-shadow" onHarf={(i) => { if (i >= 0) setHarf((h) => (h === Infinity ? h : i)); }} />
          <Altyazi metin={a.soz} harf={harf} />
        </div>
        <div className="flex flex-wrap justify-center gap-1.5">
          {rutin.adimlar.map((_, i) => <button key={i} onClick={() => git(i)} aria-label={`${i + 1}. adım`} className={`h-3 rounded-full transition-all ${i === adim ? 'w-7 bg-sky-500' : i < adim ? 'w-3 bg-emerald-400' : 'w-3 bg-slate-200'}`} />)}
        </div>
        <div className="flex gap-3">
          <button onClick={() => git(adim - 1)} disabled={adim === 0} className="px-5 py-3 rounded-3xl bg-white shadow text-2xl font-black disabled:opacity-30 active:scale-95" aria-label="Önceki adım">⏮</button>
          <button onClick={() => (oynuyor ? durdur() : void oynat(bitti ? 0 : adim))} className="px-7 py-3 rounded-3xl bg-sky-500 text-white shadow-lg text-2xl font-black active:scale-95" aria-label={oynuyor ? 'Durdur' : 'Oynat'}>{oynuyor ? '⏸' : '▶'}</button>
          <button onClick={() => git(adim + 1)} disabled={adim === n - 1} className="px-5 py-3 rounded-3xl bg-white shadow text-2xl font-black disabled:opacity-30 active:scale-95" aria-label="Sonraki adım">⏭</button>
        </div>
        <p className="text-xs text-slate-500 text-center max-w-xs">Önce birlikte izleyin, sonra “Adım Adım” ile çocuk kendisi yapsın.</p>
      </div>
    </div>
  );
};

export default RutinIzle;
