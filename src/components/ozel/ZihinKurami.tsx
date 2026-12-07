import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OyunCercevesi, OyunSonu } from '../oyunKiti/OyunKiti.tsx';
import { speak, playEffect } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { oturumYaz } from '../../utils/raporKayit.ts';
import { ZIHIN_OYKULERI, ZIHIN_TEKRAR, ozelUrl, zihinHazir, type ZihinSecenek, type ZihinSoru } from '../../data/hocaIcerik2.ts';
import { konus, bekle, karistir } from './ozelOrtak.tsx';

// Onun Aklından Ne Geçiyor? (zihin kuramı). Her öykü: sayfalar Gökçe'yle okunur (İleri), sonra tek soru.
// Soru ekranında öykünün resimleri küçük şerit olarak durur (çocuk ne olduğunu hatırlasın).
// Bazı öykülerde ana sorudan önce/sonra kısa sorular var (Şenda Hoca kitabı: gerçekte nerede, gördü mü…); hepsi sırayla.
// Yanlışta ceza sesi yok: "Tekrar düşün." + öyküye özgü ipucu sorusu. Öyküler kolaydan zora sırayla.
const AD = 'Onun Aklından Ne Geçiyor?';

const ZihinKurami: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const oykuler = useMemo(() => ZIHIN_OYKULERI.filter(zihinHazir), []);
  const [no, setNo] = useState(0);
  const [sayfa, setSayfa] = useState(0); // sayfalar.length → soru
  const [sn, setSn] = useState(0); // öykünün kaçıncı sorusu
  const [yanlis, setYanlis] = useState<string | null>(null);
  const [dogru, setDogru] = useState(false);
  const [mesgul, setMesgul] = useState(false);
  const [bitti, setBitti] = useState(false);
  const [oyun, setOyun] = useState(0);
  const kayit = useRef({ bas: Date.now(), dogru: 0, yanlis: 0, ipucu: 0, hatalar: [] as string[], buYanlis: false });

  const z = oykuler[no];
  const soruda = !!z && sayfa >= z.sayfalar.length;
  const sorular: ZihinSoru[] = useMemo(() => (z ? [...(z.once ?? []), z, ...(z.sonra ?? [])] : []), [z]);
  const q = sorular[Math.min(sn, sorular.length - 1)];
  const secenekler = useMemo(() => (q ? karistir(q.secenekler) : []), [q, oyun]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { etkinlikSay(AD, 'acildi'); }, []);
  // Sayfa ya da soru değişince okunur
  useEffect(() => {
    if (!z || bitti) return;
    const t = setTimeout(() => speak(soruda ? q.soru : z.sayfalar[sayfa].yazi), 400);
    return () => clearTimeout(t);
  }, [z, sayfa, soruda, bitti, q]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!z) return (
    <OyunCercevesi baslik={AD} emoji="💭" onBack={onBack}>
      <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-lg font-bold text-slate-500">Öykülerin resimleri hazırlanıyor.</div>
    </OyunCercevesi>
  );

  const sec = async (s: ZihinSecenek) => {
    if (mesgul || dogru) return;
    setMesgul(true);
    const k = kayit.current;
    if (s.id === q.dogruId) {
      setDogru(true);
      if (!k.buYanlis) k.dogru++;
      void playEffect('correct', { volume: 0.6 }); await bekle(450);
      await konus(q.dogru); await bekle(600);
      k.buYanlis = false;
      if (sn + 1 < sorular.length) { setSn(sn + 1); setDogru(false); setMesgul(false); return; }
      if (no + 1 >= oykuler.length) {
        etkinlikSay(AD, 'bitti');
        oturumYaz({ ad: AD, id: 'zihinKurami', sure: Math.round((Date.now() - k.bas) / 1000), dogru: k.dogru, toplam: oykuler.reduce((t, o) => t + 1 + (o.once?.length ?? 0) + (o.sonra?.length ?? 0), 0), ipucu: k.ipucu, yanlis: k.yanlis, hatalar: k.hatalar });
        setBitti(true);
      } else { setNo(no + 1); setSayfa(0); setSn(0); }
      setDogru(false);
    } else {
      k.yanlis++; k.ipucu++; k.hatalar.push(`${z.id}${sn ? `#${sn + 1}` : ''}:${s.id}`); k.buYanlis = true;
      setYanlis(s.id); await konus(ZIHIN_TEKRAR); await konus(q.ipucu); setYanlis(null);
    }
    setMesgul(false);
  };

  const ileri = () => { if (!mesgul) setSayfa(sayfa + 1); };
  const tekrarOku = () => speak(soruda ? q.soru : z.sayfalar[sayfa].yazi);

  return (
    <OyunCercevesi baslik={AD} emoji="💭" onBack={onBack} adim={no} toplamAdim={oykuler.length} yonerge={soruda ? q.soru : undefined}>
      <div className="absolute inset-0 flex flex-col items-center gap-2 overflow-y-auto px-3 pb-3 pt-1">
        <div className="text-sm font-black text-slate-500">{z.emoji} {z.ad}{soruda && sorular.length > 1 ? ` · Soru ${sn + 1} / ${sorular.length}` : ''}</div>
        {!soruda ? (
          <>
            <div className="relative flex min-h-0 w-full max-w-[min(100%,62vh)] flex-1 items-center justify-center">
              <img src={ozelUrl(z.sayfalar[sayfa].gorsel)} alt="" draggable={false} className="max-h-full max-w-full rounded-3xl bg-white object-contain shadow-xl" />
            </div>
            <p className="max-w-xl text-center text-xl font-black leading-snug text-slate-800">{z.sayfalar[sayfa].yazi}</p>
            <div className="flex items-center gap-3">
              <button onClick={tekrarOku} className="h-14 w-14 rounded-2xl bg-white text-2xl shadow" aria-label="Tekrar dinle">🔊</button>
              {sayfa > 0 && <button onClick={() => setSayfa(sayfa - 1)} className="h-14 rounded-2xl bg-white px-5 text-xl font-black text-slate-600 shadow" aria-label="Geri sayfa">◀</button>}
              <button onClick={ileri} className="h-14 rounded-2xl bg-emerald-500 px-8 text-xl font-black text-white shadow-lg" aria-label="İleri">İleri ▶</button>
            </div>
            <div className="flex gap-1.5">{z.sayfalar.map((_, i) => <span key={i} className={`h-2.5 w-2.5 rounded-full ${i === sayfa ? 'bg-emerald-500' : 'bg-slate-300'}`} />)}</div>
          </>
        ) : (
          <>
            {/* öykünün resimleri: dokununca o sayfaya dönülür */}
            <div className="flex shrink-0 gap-1.5">
              {z.sayfalar.map((s, i) => (
                <button key={i} onClick={() => !mesgul && setSayfa(i)} className="h-16 w-16 overflow-hidden rounded-xl border-2 border-white bg-white shadow sm:h-20 sm:w-20" aria-label={`${i + 1}. resme dön`}>
                  <img src={ozelUrl(s.gorsel)} alt="" draggable={false} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <button onClick={tekrarOku} className="flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-xl font-black text-slate-800 shadow">🔊 {q.soru}</button>
            <div className="flex min-h-0 w-full flex-1 items-center justify-center pb-[8vh] landscape:pb-0">
            <div className="grid w-full max-w-[min(42rem,calc((100dvh-15rem)*2))] grid-cols-2 gap-3">
              {secenekler.map((s) => (
                <button key={s.id} onClick={() => sec(s)}
                  className={`flex aspect-square min-h-0 flex-col items-center justify-center gap-1 rounded-3xl border-4 bg-white p-2 shadow-lg transition ${dogru && s.id === q.dogruId ? 'border-emerald-500 bg-emerald-50' : yanlis === s.id ? 'border-slate-300 opacity-50' : 'border-transparent'}`}>
                  {s.gorsel
                    ? <img src={ozelUrl(s.gorsel)} alt="" draggable={false} className="min-h-0 w-full flex-1 rounded-2xl object-contain" />
                    : <span className="text-[min(22vw,22vh)] leading-none">{s.emoji}</span>}
                  <span className="shrink-0 text-xl font-black text-slate-700">{s.ad}</span>
                </button>
              ))}
            </div>
            </div>
          </>
        )}
      </div>
      {bitti && <OyunSonu onTekrar={() => { kayit.current = { bas: Date.now(), dogru: 0, yanlis: 0, ipucu: 0, hatalar: [], buYanlis: false }; setNo(0); setSayfa(0); setSn(0); setBitti(false); setOyun((o) => o + 1); }} onBack={onBack} />}
    </OyunCercevesi>
  );
};

export default ZihinKurami;
