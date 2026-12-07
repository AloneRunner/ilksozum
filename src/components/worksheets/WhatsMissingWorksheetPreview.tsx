import React, { useState, useCallback } from 'react';
import { nesneUrl } from '../../services/nesneGorsel.ts';
import { pdfAdiAyarla } from '../../services/sayac.ts';
import { WhatsMissingRound, WhatsMissingItem } from '../../services/database/activities/reasoning/whatsMissingData.ts';
import { KagitCubugu, KagitSayfasi, SoruKarti, Isaret, KareResim, kagitDuzeni, buyukBas, karistir } from './kagit.tsx';

// "Hangisi eksik?" kâğıdı (2026-12-07, ortak sayfa kalıbına taşındı: kagit.tsx).
// Kâğıtta ezber olmaz (dört resim ve boş yer aynı anda görünür); görev eleme: kutuda olmayanı bul.
// Eski yönerge "ezberle" diyordu, yazılar 7–9px'ti, sayfanın altı kesiliyordu.

interface Props { rounds: WhatsMissingRound[]; onBack: () => void }

// 3 seçenek: eksik nesne + kutuda görünen 2 nesne
const secenekler = (r: WhatsMissingRound): WhatsMissingItem[] =>
  karistir([r.items[r.missingIndex], ...karistir(r.items.filter((_, i) => i !== r.missingIndex)).slice(0, 2)]);

type Secili = { round: WhatsMissingRound; secenek: WhatsMissingItem[] };
const sec = (rounds: WhatsMissingRound[], n: number): Secili[] => karistir(rounds).slice(0, n).map((round) => ({ round, secenek: secenekler(round) }));

const WhatsMissingWorksheetPreview: React.FC<Props> = ({ rounds, onBack }) => {
  React.useEffect(() => { pdfAdiAyarla('Hangisi Eksik?'); }, []);
  const sayilar = [4, 6].filter((n) => n <= rounds.length);
  if (sayilar.length === 0) sayilar.push(rounds.length);
  const [sayi, setSayi] = useState(sayilar.includes(6) ? 6 : sayilar[sayilar.length - 1]);
  const [secili, setSecili] = useState<Secili[]>(() => sec(rounds, sayi));
  const yenile = useCallback((n: number) => setSecili(sec(rounds, n)), [rounds]);
  const [sutun, satir] = kagitDuzeni(sayi);
  const genis = sutun === 2;

  return (
    <div className="flex h-full w-full flex-col bg-slate-200">
      <KagitCubugu onBack={onBack} sayilar={sayilar} sayi={sayi} onSayi={(n) => { setSayi(n); yenile(n); }} onKaristir={() => yenile(sayi)} />
      <KagitSayfasi baslik="Hangisi Eksik?" yonerge="Kutudaki resimlere bak. Boş yere hangisi gelir? Altındaki daireyi işaretle." altYazi="Akıl Yürütme — Hangisi eksik?" sutun={sutun} satir={satir}>
        {secili.map(({ round, secenek }, i) => (
          <SoruKarti key={`${round.id}-${i}`} no={i + 1} soru="Hangisi eksik?" genis={genis}>
            {/* 2 × 2 kutu, eksik yerde "?" */}
            <div className="mx-auto grid" style={{ flex: '1.15 1 0', minHeight: 0, aspectRatio: '1', maxWidth: '100%', gap: '1.2mm', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', padding: '1.5mm', border: '0.4mm solid #94a3b8', borderRadius: '2.5mm' }}>
              {round.items.map((o, k) => (k === round.missingIndex
                ? <div key={o.id} className="flex items-center justify-center font-black text-slate-400" style={{ border: '0.4mm dashed #94a3b8', borderRadius: '2mm', fontSize: genis ? '8mm' : '6mm', minHeight: 0 }}>?</div>
                : <div key={o.id} style={{ minHeight: 0, minWidth: 0 }}><KareResim src={nesneUrl(o.imageUrl)} alt={o.word} /></div>))}
            </div>
            <div className="shrink-0" style={{ borderTop: '0.3mm dashed #cbd5e1', margin: '2mm 0 1.5mm' }} />
            <div className="grid" style={{ flex: '1 1 0', minHeight: 0, gap: '2mm', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              {secenek.map((o, k) => (
                <div key={`${o.id}-${k}`} className="flex flex-col items-center justify-center" style={{ minHeight: 0, minWidth: 0, gap: '1mm' }}>
                  <KareResim src={nesneUrl(o.imageUrl)} alt={o.word} cerceve />
                  <Isaret etiket={buyukBas(o.word)} genis={genis} />
                </div>
              ))}
            </div>
          </SoruKarti>
        ))}
      </KagitSayfasi>
    </div>
  );
};

export default WhatsMissingWorksheetPreview;
