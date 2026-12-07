import React, { useEffect, useRef, useState } from 'react';
import { OyunCercevesi } from '../oyunKiti/OyunKiti.tsx';
import KonusanAgiz from '../agiz/KonusanAgiz.tsx';
import { speak, basiniSoyle, cancelSpeech, playEffect } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { oturumYaz } from '../../utils/raporKayit.ts';
import { KALIP_GRUPLARI, KALIP_ADIMLARI } from '../../data/hocaIcerik3.ts';
import { Sekmeler, bekle } from './ozelOrtak.tsx';

// Söyle Bakalım (Şenda Hoca kitabı 4A–4C: ekolaliyi azaltma). Yetişkinle birlikte oynanır.
// Her kalıp üç adım: 1) tam model ("Kalem istiyorum."), 2) yarım ("Kalem is…", kaydın başı kesilerek), 3) yalnız ilk ses, sessiz bekleme.
// Çocuk söyleyince yetişkin "Söyledi" der → bir sonraki adım; zorlanırsa "Yardım" tam modele döner.
// "Ben Derim" ve "Sohbet"te önce soru sorulur, hemen ardından cevap modellenir (soruyu tekrar etmek yerine cevabı söylesin).

const ilkSes = (c: string) => c.charAt(0);

const SoyleBakalim: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [grupId, setGrupId] = useState(KALIP_GRUPLARI[0].id);
  const grup = KALIP_GRUPLARI.find((g) => g.id === grupId)!;
  const [no, setNo] = useState(0);
  const [adim, setAdim] = useState(0);
  const [yardim, setYardim] = useState(false); // bu kalıpta yardım alındı mı
  const calisma = useRef(0);
  const kayit = useRef({ bas: Date.now(), tamam: 0, yardimli: [] as string[] });
  const k = grup.kaliplar[no];

  useEffect(() => { etkinlikSay('Söyle Bakalım', 'acildi'); return () => { calisma.current++; void cancelSpeech(); }; }, []);

  const oynat = async () => {
    const n = ++calisma.current;
    await bekle(350); if (n !== calisma.current) return;
    if (k.soru) { await speak(k.soru); if (n !== calisma.current) return; await bekle(adim === 0 ? 300 : 500); if (n !== calisma.current) return; }
    if (adim === 0) await speak(k.cevap);
    else await basiniSoyle(k.cevap, adim === 1 ? k.yarim : ilkSes(k.cevap));
  };
  useEffect(() => { void oynat(); }, [grupId, no, adim]); // eslint-disable-line react-hooks/exhaustive-deps

  const grupDegis = (id: string) => {
    if (kayit.current.tamam) oturumYaz({ ad: `Söyle Bakalım: ${grup.ad}`, id: `soyleBakalim:${grup.id}`, sure: Math.round((Date.now() - kayit.current.bas) / 1000), dogru: kayit.current.tamam - kayit.current.yardimli.length, toplam: kayit.current.tamam, ipucu: kayit.current.yardimli.length, yanlis: 0, hatalar: kayit.current.yardimli });
    kayit.current = { bas: Date.now(), tamam: 0, yardimli: [] };
    setGrupId(id); setNo(0); setAdim(0); setYardim(false);
  };
  const sonraki = (i: number) => { setNo((i + grup.kaliplar.length) % grup.kaliplar.length); setAdim(0); setYardim(false); };
  const soyledi = () => {
    if (adim < 2) { setAdim(adim + 1); void playEffect('correct', { volume: 0.25 }); return; }
    kayit.current.tamam++; if (yardim) kayit.current.yardimli.push(k.cevap);
    void playEffect('finish', { volume: 0.4 });
    sonraki(no + 1);
  };

  // ekranda görünen cevap: adıma göre tam / yarım / ilk harf
  const gorunen = adim === 0 ? k.cevap : adim === 1 ? `${k.yarim}…` : `${ilkSes(k.cevap)}…`;

  return (
    <OyunCercevesi baslik="Söyle Bakalım" emoji="🗣️" onBack={onBack}>
      <div className="absolute inset-0 flex flex-col items-center gap-3 overflow-y-auto px-3 pb-3">
        <Sekmeler secili={grupId} sekmeler={KALIP_GRUPLARI.map((g) => [g.id, `${g.emoji} ${g.ad}`] as [string, string])} onSec={grupDegis} />
        <p className="text-center text-sm font-bold text-slate-500">{grup.aciklama} · {no + 1} / {grup.kaliplar.length}</p>
        <div className="my-auto flex w-full max-w-xl flex-col items-center gap-3">
          {k.soru && (
            <button onClick={() => void speak(k.soru!)} className="flex items-center gap-2 self-start">
              <KonusanAgiz className="h-14 w-14 shrink-0 drop-shadow" />
              <span className="rounded-2xl rounded-tl-none bg-white px-4 py-2 text-xl font-black text-slate-700 shadow">{k.soru}</span>
            </button>
          )}
          <div key={`${grupId}-${no}`} className={`flex w-full flex-col items-center gap-2 rounded-3xl bg-white p-5 shadow-xl ${k.soru ? 'self-end' : ''}`} style={{ animation: 'ok-yildiz .3s ease-out both' }}>
            <span className="text-[min(22vw,16vh)] leading-none">{k.emoji}</span>
            <p className="text-center text-3xl font-black text-sky-700">{gorunen}</p>
            {adim > 0 && <p className="text-sm font-bold text-slate-400">Şimdi sen söyle 👂</p>}
          </div>
          {/* adım göstergesi */}
          <div className="flex gap-2">
            {KALIP_ADIMLARI.map((a, i) => (
              <span key={a} className={`rounded-full px-3 py-1 text-xs font-black ${i === adim ? 'bg-sky-500 text-white' : i < adim ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>{i + 1}. {a}</span>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button onClick={() => void oynat()} className="rounded-2xl bg-white px-4 py-3 text-lg font-black text-slate-700 shadow active:scale-95">🔊 Tekrar</button>
            <button onClick={() => { setYardim(true); if (adim === 0) void oynat(); else setAdim(0); }} className="rounded-2xl bg-amber-100 px-4 py-3 text-lg font-black text-amber-800 shadow active:scale-95">🤝 Yardım</button>
            <button onClick={soyledi} className="rounded-2xl bg-emerald-500 px-6 py-3 text-lg font-black text-white shadow-lg active:scale-95">✓ Söyledi</button>
          </div>
          <div className="flex gap-3">
            <button onClick={() => sonraki(no - 1)} className="rounded-2xl bg-white px-4 py-2 font-black text-slate-500 shadow" aria-label="Önceki">◀</button>
            <button onClick={() => sonraki(no + 1)} className="rounded-2xl bg-white px-4 py-2 font-black text-slate-500 shadow" aria-label="Sonraki">▶</button>
          </div>
          <p className="max-w-md text-center text-xs text-slate-500">Çocuk soruyu tekrar ederse soruyu yeniden sormayın; cevabı modelleyin. Söyleyince “Söyledi”ye basın: ipucu azalır (tam → yarım → ilk ses).</p>
        </div>
      </div>
    </OyunCercevesi>
  );
};

export default SoyleBakalim;
