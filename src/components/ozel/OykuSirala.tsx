import React, { useEffect, useRef, useState } from 'react';
import { Kutlama, OyunCercevesi, useSeviye } from '../oyunKiti/OyunKiti.tsx';
import { speak, playEffect } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { oturumYaz } from '../../utils/raporKayit.ts';
import { karistir, bekle } from './ozelOrtak.tsx';
import type { Oyku } from './ozelVeri.ts';

// Öyküden sonra sıralama (Gökhan Hoca, 2026-12-05): "Öyküden sonra aynı resimli kartlar çıksın, öğrenci onları uygun
// sırayla sıralasın. Her yerleştirdiği resim için ne yaptığı söylensin: aferin, ilk önce şunu yaptık."
// Hatasız öğrenme: çocuk sıradaki karta dokunur (sürükleme yok). Yanlış kart sallanır, ses yok; 2 yanlıştan sonra
// doğru kart parlar (ipucu). Doğru kart yuvasına geçer, "Aferin! İlk önce" + sayfanın kendi cümlesi okunur.
// Seviye: önce 3 kart (ilk, orta, son), başarınca bütün sayfalar.

const ONEK = (sira: number, son: boolean) => (sira === 0 ? 'Aferin! İlk önce' : son ? 'Aferin! En son' : 'Aferin! Sonra');
const SORU = (sira: number, son: boolean) => (sira === 0 ? 'İlk önce ne oldu?' : son ? 'En son ne oldu?' : 'Sonra ne oldu?');

// onBitti: sıralama bitti ya da "Geç"e basıldı (öyküye dönülmez)
const OykuSirala: React.FC<{ oyku: Oyku; onBitti: () => void }> = ({ oyku, onBitti }) => {
  const { seviye, basari, zorlandi } = useSeviye('oykuSirala', 1);
  // Sayfa sırası (doğru sıra): 3 kartlıkta ilk, ortadaki, son
  const [sira] = useState<number[]>(() => {
    const n = oyku.sayfalar.length;
    return seviye === 0 && n > 3 ? [0, Math.floor((n - 1) / 2), n - 1] : oyku.sayfalar.map((_, i) => i);
  });
  const [kartlar] = useState<number[]>(() => { let k = karistir(sira); while (k.length > 1 && k.every((x, i) => x === sira[i])) k = karistir(sira); return k; });
  const [yerlesen, setYerlesen] = useState<number[]>([]);
  const [yanlis, setYanlis] = useState(0); // bu adımdaki yanlış sayısı
  const [sallanan, setSallanan] = useState<number | null>(null);
  const [kilit, setKilit] = useState(true);
  const [kutla, setKutla] = useState(false);
  const kayit = useRef({ bas: Date.now(), dogru: 0, ipucu: 0, yanlis: 0, hatalar: [] as string[] });

  const adim = yerlesen.length, toplam = sira.length;
  const beklenen = sira[adim];

  useEffect(() => {
    etkinlikSay('Öykü Sırala', 'acildi');
    (async () => { await speak('Şimdi resimleri sıraya koy.'); await speak(SORU(0, false)); setKilit(false); })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const sec = async (k: number) => {
    if (kilit || yerlesen.includes(k)) return;
    if (k !== beklenen) {
      setYanlis((y) => y + 1); kayit.current.yanlis++;
      setSallanan(k); void playEffect('softincorrect', { volume: 0.4 });
      setTimeout(() => setSallanan(null), 700);
      return;
    }
    setKilit(true);
    if (yanlis === 0) kayit.current.dogru++;
    else { kayit.current.hatalar.push(`${adim + 1}. resim`); if (yanlis >= 2) kayit.current.ipucu++; }
    const yeni = [...yerlesen, k];
    setYerlesen(yeni); setYanlis(0);
    const son = yeni.length === toplam;
    await speak(ONEK(adim, son));
    await speak(oyku.sayfalar[k].yazi);
    if (!son) { await speak(SORU(yeni.length, yeni.length === toplam - 1)); setKilit(false); return; }
    // Bitti
    const hatasiz = kayit.current.dogru === toplam;
    if (hatasiz) basari(); else zorlandi();
    etkinlikSay('Öykü Sırala', 'bitti');
    oturumYaz({ ad: `Öykü Sırala: ${oyku.ad}`, id: `oykuSirala:${oyku.id}`, sure: Math.round((Date.now() - kayit.current.bas) / 1000), dogru: kayit.current.dogru, toplam, ipucu: kayit.current.ipucu, yanlis: kayit.current.yanlis, hatalar: kayit.current.hatalar });
    setKutla(true); await bekle(700); await speak('Hepsini sıraladın!'); setKutla(false);
    onBitti();
  };

  const ipucu = yanlis >= 2;
  const yonerge = adim === 0 ? 'Şimdi resimleri sıraya koy.' : adim < toplam ? SORU(adim, adim === toplam - 1) : 'Hepsini sıraladın!';
  return (
    <OyunCercevesi baslik={oyku.ad} emoji={oyku.emoji} onBack={onBitti} adim={adim} toplamAdim={toplam} yonerge={yonerge}>
    <button onClick={onBitti} className="absolute right-3 top-1 z-20 rounded-full bg-white/90 px-4 py-2 text-sm font-black text-slate-600 shadow active:scale-95">Geç ⏭</button>
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 sm-landscape:gap-2 px-3 pb-3 overflow-y-auto">
      {/* Sıra yuvaları */}
      <div className="flex w-full max-w-4xl justify-center gap-2 sm-landscape:gap-1.5">
        {sira.map((_, i) => {
          const k = yerlesen[i];
          return (
            <div key={i} className={`relative shrink-0 aspect-square rounded-2xl ${k === undefined ? `border-4 border-dashed ${i === adim ? 'border-amber-400 bg-amber-50' : 'border-slate-300 bg-white/60'}` : 'bg-white shadow-lg'}`}
              style={{ width: `min(${toplam > 3 ? 18 : 26}vw, ${toplam > 3 ? 16 : 22}vh, 9rem)` }}>
              {k !== undefined
                ? <img src={oyku.sayfalar[k].url} alt="" draggable={false} className="h-full w-full rounded-2xl object-cover" style={{ animation: 'ok-yildiz .35s ease-out both' }} />
                : <span className="absolute inset-0 flex items-center justify-center text-2xl font-black text-slate-400">{i + 1}</span>}
              {k !== undefined && <span className="absolute -top-2 -left-2 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-sm font-black text-white shadow">{i + 1}</span>}
            </div>
          );
        })}
      </div>
      {/* Karışık kartlar */}
      <div className="flex w-full max-w-4xl flex-wrap justify-center gap-3 sm-landscape:gap-2">
        {kartlar.map((k) => {
          const yerlesti = yerlesen.includes(k), parla = ipucu && k === beklenen;
          return (
            <button key={k} onClick={() => void sec(k)} disabled={yerlesti}
              aria-label={`${oyku.sayfalar[k].yazi}`}
              className={`shrink-0 aspect-square rounded-3xl bg-white shadow-xl overflow-hidden transition-all active:scale-95 ${yerlesti ? 'opacity-0 pointer-events-none' : ''} ${parla ? 'ring-8 ring-amber-300 animate-pulse' : ''} ${sallanan === k ? 'ok-sallan ring-4 ring-rose-300' : ''}`}
              style={{ width: `min(44vw, ${toplam > 3 ? 30 : 38}vh, 14rem)` }}>
              <img src={oyku.sayfalar[k].url} alt="" draggable={false} className="h-full w-full object-cover" />
            </button>
          );
        })}
      </div>
      <Kutlama acik={kutla} />
    </div>
    </OyunCercevesi>
  );
};

export default OykuSirala;
