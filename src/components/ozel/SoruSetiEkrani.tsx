import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OyunCercevesi, OyunSonu } from '../oyunKiti/OyunKiti.tsx';
import { playEffect, cancelSpeech } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { oturumYaz } from '../../utils/raporKayit.ts';
import { ozelUrl, gorselHazir } from '../../data/hocaIcerik2.ts';
import { SORU_SETLERI, type SoruSecenek } from '../../data/hocaIcerik3.ts';
import { konus, bekle, karistir } from './ozelOrtak.tsx';

// Şenda Hoca çalışma kitabının soru bölümleri (data/hocaIcerik3.ts): Ne Hisseder, Sonra Ne Olur, Ne Yapmalıyım, Ne Lazım, Evet mi Hayır mı.
// Kitabın ekolali kuralı: soru ikinci kez okunmaz. Yanlışta doğru seçenek parlar (çocuk onu gösterir), doğru cevaptan sonra
// tam cümle modellenir; "tekrarlat" setlerinde cümle ekranda kalır ve çocuk tekrar eder (yetişkin söyletir, uygulama "sen de söyle" demez:
// ekolalik çocuk o sözü de tekrarlar).

const SoruSetiEkrani: React.FC<{ setId: string; onBack: () => void }> = ({ setId, onBack }) => {
  const x = SORU_SETLERI.find((s) => s.id === setId)!;
  const [oyun, setOyun] = useState(0);
  const [no, setNo] = useState(0);
  const [okunan, setOkunan] = useState(-1); // seçenek okunurken o kart vurgulanır
  const [yanlislar, setYanlislar] = useState<number[]>([]);
  const [dogru, setDogru] = useState(false);
  const [bitti, setBitti] = useState(false);
  const calisma = useRef(0);
  const kayit = useRef({ bas: Date.now(), dogru: 0, yanlis: 0, ipucu: 0, hatalar: [] as string[] });

  const q = x.sorular[no];
  // seçenekler karışık; Evet/Hayır hep aynı yerde (önce Evet)
  const sira = useMemo(() => {
    const l = q.secenekler.map((c, i) => ({ c, i }));
    return x.secenekOku ? karistir(l) : [...l].sort((a, b) => (a.c.ad === 'Evet' ? -1 : b.c.ad === 'Evet' ? 1 : 0));
  }, [q, oyun]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { etkinlikSay(x.ad, 'acildi'); return () => { calisma.current++; void cancelSpeech(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const oku = async () => {
    const n = ++calisma.current;
    await bekle(350); if (n !== calisma.current) return;
    await konus(q.soru);
    if (!x.secenekOku) return;
    for (const [j, { c }] of sira.entries()) {
      if (n !== calisma.current) return;
      setOkunan(j); await bekle(250); await konus(`${c.ad}.`);
    }
    if (n === calisma.current) setOkunan(-1);
  };
  useEffect(() => { if (!bitti) void oku(); }, [no, oyun, bitti]); // eslint-disable-line react-hooks/exhaustive-deps

  const sec = async (i: number) => {
    if (dogru || yanlislar.includes(i)) return;
    calisma.current++; setOkunan(-1);
    const k = kayit.current;
    if (i !== q.dogru) {
      k.yanlis++; if (!yanlislar.length) k.ipucu++;
      if (!k.hatalar.includes(q.soru)) k.hatalar.push(q.soru);
      setYanlislar([...yanlislar, i]); void cancelSpeech(); void playEffect('softincorrect', { volume: 0.35 });
      return;
    }
    if (!yanlislar.length) k.dogru++;
    setDogru(true); void playEffect('correct', { volume: 0.5 }); await bekle(400);
    await konus(q.model);
    await bekle(x.tekrarlat ? 3200 : 700); // tekrarlat: çocuk cümleyi söylesin diye bekler
    setDogru(false); setYanlislar([]);
    if (no + 1 < x.sorular.length) { setNo(no + 1); return; }
    etkinlikSay(x.ad, 'bitti');
    oturumYaz({ ad: x.ad, id: `soruSeti:${x.id}`, sure: Math.round((Date.now() - k.bas) / 1000), dogru: k.dogru, toplam: x.sorular.length, ipucu: k.ipucu, yanlis: k.yanlis, hatalar: k.hatalar });
    setBitti(true);
  };

  const resim = q.gorsel && gorselHazir(q.gorsel) ? ozelUrl(q.gorsel) : null;
  const kart = (c: SoruSecenek) => c.gorsel && gorselHazir(c.gorsel)
    ? <img src={ozelUrl(c.gorsel)} alt="" draggable={false} className="min-h-0 w-full flex-1 rounded-2xl object-contain" />
    : <span className="text-[min(16vw,14vh)] leading-none">{c.emoji}</span>;
  const ipucu = yanlislar.length > 0 && !dogru;

  return (
    <OyunCercevesi baslik={x.ad} emoji={x.emoji} onBack={onBack} adim={no} toplamAdim={x.sorular.length}>
      <div className="absolute inset-0 flex flex-col landscape:flex-row items-center justify-center gap-3 landscape:gap-6 overflow-y-auto px-3 pb-3">
        <div className="flex shrink-0 flex-col items-center gap-2 landscape:max-w-[45%]">
          {resim
            ? <img key={q.id} src={resim} alt="" draggable={false} className="w-[min(78vw,30vh)] landscape:w-[min(38vw,46vh)] aspect-square rounded-3xl bg-white object-cover shadow-xl" style={{ animation: 'ok-yildiz .35s ease-out both' }} />
            : <div key={q.id} className="flex w-[min(60vw,22vh)] landscape:w-[min(30vw,34vh)] aspect-square items-center justify-center rounded-3xl bg-white text-[min(30vw,13vh)] shadow-xl" style={{ animation: 'ok-yildiz .35s ease-out both' }}>{q.emoji}</div>}
          <button onClick={() => void oku()} className="max-w-xl rounded-2xl bg-white px-4 py-2 text-center text-xl sm-landscape:text-lg font-black leading-snug text-slate-800 shadow">🔊 {q.soru}</button>
        </div>
        <div className="flex w-full max-w-2xl flex-col items-center gap-3 landscape:flex-1">
          <div className={`grid w-full gap-3 ${sira.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} max-w-[min(42rem,calc((100dvh-12rem)*1.6))]`}>
            {sira.map(({ c, i }, j) => (
              <button key={c.ad} onClick={() => void sec(i)}
                className={`flex aspect-[4/3.4] min-h-0 flex-col items-center justify-center gap-1 rounded-3xl border-4 bg-white p-2 shadow-lg transition active:scale-95
                  ${dogru && i === q.dogru ? 'border-emerald-500 bg-emerald-50' : ipucu && i === q.dogru ? 'border-amber-400 ring-8 ring-amber-200 animate-pulse' : yanlislar.includes(i) ? 'border-slate-200 opacity-40' : okunan === j ? 'border-sky-400' : 'border-transparent'}`}>
                {kart(c)}
                <span className="shrink-0 text-center text-lg sm-landscape:text-base font-black leading-tight text-slate-700">{c.ad}</span>
              </button>
            ))}
          </div>
          {dogru && (
            <div className="flex flex-col items-center gap-1" style={{ animation: 'ok-yildiz .3s ease-out both' }}>
              <p className="rounded-2xl bg-emerald-50 px-4 py-2 text-center text-2xl font-black text-emerald-700 shadow">{q.model}</p>
              {x.tekrarlat && <p className="text-base font-bold text-slate-500">🗣️ Sen de söyle</p>}
            </div>
          )}
        </div>
      </div>
      {bitti && <OyunSonu onTekrar={() => { kayit.current = { bas: Date.now(), dogru: 0, yanlis: 0, ipucu: 0, hatalar: [] }; setNo(0); setBitti(false); setOyun((o) => o + 1); }} onBack={onBack} />}
    </OyunCercevesi>
  );
};

export default SoruSetiEkrani;
