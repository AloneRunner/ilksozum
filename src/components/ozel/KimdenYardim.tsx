import React, { useEffect, useRef, useState } from 'react';
import { OyunCercevesi, OyunSonu } from '../oyunKiti/OyunKiti.tsx';
import { speak, playEffect } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { oturumYaz } from '../../utils/raporKayit.ts';
import { KAYBOLMA_OYUN, ozelUrl } from '../../data/hocaIcerik2.ts';
import { konus, bekle } from './ozelOrtak.tsx';

// Kaybolursam › Kimden Yardım İsterim? (Gökhan Hoca 2026-12-05): kalabalık market sahnesinde yardım edebilecek kişiye dokun.
// Doğru üç kişi: market görevlisi, polis, çocuklu anne. Üçü de bulunca biter. Yanlışta ceza sesi yok, yalnız "Tekrar bak."
// Bölgeler resmin genişlik/yüksekliğine oranla (sahne: soldan sağa görevli, genç, polis, adam, çocuklu anne, kadın).
type Kisi = 'gorevli' | 'genc' | 'polis' | 'adam' | 'anne' | 'kadin';
const BOLGELER: { id: Kisi; x1: number; y1: number; x2: number; y2: number }[] = [
  { id: 'gorevli', x1: 0.04, y1: 0.25, x2: 0.19, y2: 0.9 },
  { id: 'genc', x1: 0.21, y1: 0.29, x2: 0.33, y2: 0.87 },
  { id: 'polis', x1: 0.36, y1: 0.21, x2: 0.49, y2: 0.89 },
  { id: 'adam', x1: 0.52, y1: 0.2, x2: 0.63, y2: 0.8 },
  { id: 'anne', x1: 0.63, y1: 0.29, x2: 0.86, y2: 0.89 },
  { id: 'kadin', x1: 0.87, y1: 0.25, x2: 0.99, y2: 0.89 },
];
const DOGRU = KAYBOLMA_OYUN.dogru as Record<string, string>;
const DOGRU_SAYI = Object.keys(DOGRU).length;
const IPUCU_SN = 20;

const KimdenYardim: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [bulunan, setBulunan] = useState<Kisi[]>([]);
  const [yanlis, setYanlis] = useState<Kisi | null>(null);
  const [ipucu, setIpucu] = useState(false);
  const [mesgul, setMesgul] = useState(false);
  const [bitti, setBitti] = useState(false);
  const [oyun, setOyun] = useState(0);
  const kayit = useRef({ bas: Date.now(), yanlis: 0, ipucu: 0, hatalar: [] as string[] });

  useEffect(() => { etkinlikSay('Kimden Yardım İsterim?', 'acildi'); }, []);
  // Her doğrudan sonra soru yinelenir; bir süre bulunamazsa kalan doğrulardan biri yanıp söner
  useEffect(() => {
    if (bitti) return;
    setIpucu(false);
    const z1 = setTimeout(() => speak(KAYBOLMA_OYUN.soru), 500);
    const z2 = setTimeout(() => { setIpucu(true); kayit.current.ipucu++; }, IPUCU_SN * 1000);
    return () => { clearTimeout(z1); clearTimeout(z2); };
  }, [bulunan.length, oyun, bitti]);

  const dokun = async (e: React.PointerEvent<HTMLDivElement>) => {
    if (mesgul || bitti) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const b = BOLGELER.find((z) => x >= z.x1 && x <= z.x2 && y >= z.y1 && y <= z.y2);
    if (!b || bulunan.includes(b.id)) return;
    setMesgul(true);
    if (DOGRU[b.id]) {
      const yeni = [...bulunan, b.id];
      setIpucu(false);
      void playEffect('correct', { volume: 0.6 }); await bekle(500);
      await konus(DOGRU[b.id]);
      setBulunan(yeni);
      if (yeni.length >= DOGRU_SAYI) {
        const k = kayit.current;
        etkinlikSay('Kimden Yardım İsterim?', 'bitti');
        oturumYaz({ ad: 'Kimden Yardım İsterim?', id: 'kimdenYardim', sure: Math.round((Date.now() - k.bas) / 1000), dogru: DOGRU_SAYI, toplam: DOGRU_SAYI, ipucu: k.ipucu, yanlis: k.yanlis, hatalar: k.hatalar });
        await bekle(400); setBitti(true);
      }
    } else {
      kayit.current.yanlis++; kayit.current.hatalar.push(b.id);
      setYanlis(b.id); await konus(KAYBOLMA_OYUN.tekrar); setYanlis(null);
    }
    setMesgul(false);
  };

  const kalan = BOLGELER.find((z) => DOGRU[z.id] && !bulunan.includes(z.id));
  const cerceve = (z: (typeof BOLGELER)[number], cls: string) => (
    <span key={`${z.id}-${cls}`} className={`absolute rounded-2xl border-[5px] pointer-events-none ${cls}`}
      style={{ left: `${z.x1 * 100}%`, top: `${z.y1 * 100}%`, width: `${(z.x2 - z.x1) * 100}%`, height: `${(z.y2 - z.y1) * 100}%` }} />
  );

  return (
    <OyunCercevesi baslik="Kimden Yardım İsterim?" emoji="🧭" onBack={onBack} adim={bulunan.length} toplamAdim={DOGRU_SAYI} yonerge={KAYBOLMA_OYUN.soru}>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-3 pb-3">
        <div className="relative w-full max-w-[min(100%,150vh)] aspect-[1280/714] rounded-3xl overflow-hidden shadow-xl bg-white touch-manipulation select-none" onPointerDown={dokun}>
          <img src={ozelUrl(KAYBOLMA_OYUN.gorsel)} alt="Kalabalık market" draggable={false} className="w-full h-full object-cover pointer-events-none" />
          {BOLGELER.filter((z) => bulunan.includes(z.id)).map((z) => cerceve(z, 'border-emerald-500 bg-emerald-300/15'))}
          {yanlis && cerceve(BOLGELER.find((z) => z.id === yanlis)!, 'border-slate-300/80')}
          {ipucu && kalan && cerceve(kalan, 'border-amber-400 border-dashed bg-amber-200/30 animate-pulse')}
        </div>
        <p className="hidden portrait:block text-center text-sm font-bold text-slate-500">📱 Telefonu yan çevirirseniz resim büyür.</p>
      </div>
      {bitti && <OyunSonu onTekrar={() => { kayit.current = { bas: Date.now(), yanlis: 0, ipucu: 0, hatalar: [] }; setBulunan([]); setBitti(false); setOyun((o) => o + 1); }} onBack={onBack} />}
    </OyunCercevesi>
  );
};

export default KimdenYardim;
