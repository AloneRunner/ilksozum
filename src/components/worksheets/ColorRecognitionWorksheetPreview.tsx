import React, { useState, useCallback } from 'react';
import { nesneUrl } from '../../services/nesneGorsel.ts';
import { pdfAdiAyarla } from '../../services/sayac.ts';
import { ColorRecognitionRound, COLOR_OPTIONS } from '../../services/database/activities/reasoning/colorRecognitionData.ts';
import { KagitCubugu, KagitSayfasi, SoruKarti, KareResim, kagitDuzeni, karistir } from './kagit.tsx';

// "Rengi Ne?" kâğıdı (2026-12-07, ortak sayfa kalıbına taşındı: kagit.tsx). Büyük resim, altında 4 renk (boya lekesi + ad + daire).

interface Props { rounds: ColorRecognitionRound[]; onBack: () => void }
type Renk = { key: string; label: string; hex: string };

// 4 renk: doğru + 3 rastgele (penguen/pandada "beyaz" gibi dışarıda tutulan renkler hariç)
const renkler = (r: ColorRecognitionRound): Renk[] => {
  const dogru = COLOR_OPTIONS.find((c) => c.key === r.correctColor)!;
  return karistir([dogru, ...karistir(COLOR_OPTIONS.filter((c) => c.key !== r.correctColor && !(r.haricRenkler || []).includes(c.key))).slice(0, 3)]);
};
type Secili = { round: ColorRecognitionRound; secenek: Renk[] };
const sec = (rounds: ColorRecognitionRound[], n: number): Secili[] => karistir(rounds).slice(0, n).map((round) => ({ round, secenek: renkler(round) }));

const ColorRecognitionWorksheetPreview: React.FC<Props> = ({ rounds, onBack }) => {
  React.useEffect(() => { pdfAdiAyarla('Rengi Ne?'); }, []);
  const sayilar = [4, 6, 9, 12].filter((n) => n <= rounds.length);
  if (sayilar.length === 0) sayilar.push(rounds.length);
  const [sayi, setSayi] = useState(sayilar.includes(6) ? 6 : sayilar[sayilar.length - 1]);
  const [secili, setSecili] = useState<Secili[]>(() => sec(rounds, sayi));
  const yenile = useCallback((n: number) => setSecili(sec(rounds, n)), [rounds]);
  const [sutun, satir] = kagitDuzeni(sayi);
  const genis = sutun === 2;

  return (
    <div className="flex h-full w-full flex-col bg-slate-200">
      <KagitCubugu onBack={onBack} sayilar={sayilar} sayi={sayi} onSayi={(n) => { setSayi(n); yenile(n); }} onKaristir={() => yenile(sayi)} />
      <KagitSayfasi baslik="Rengi Ne?" yonerge="Resme bak. Rengi hangisi? Doğru rengin yanındaki daireyi işaretle." altYazi="Temel Kavramlar — Nesnenin rengini bul" sutun={sutun} satir={satir}>
        {secili.map(({ round, secenek }, i) => (
          <SoruKarti key={`${round.id}-${i}`} no={i + 1} soru={round.speech?.tr.question ?? `${round.word} ne renk?`} genis={genis}>
            <div className="flex justify-center" style={{ flex: '1 1 0', minHeight: 0 }}>
              <KareResim src={round.imageUrl || nesneUrl(`/images/${round.imageId}.png`)} alt={round.word} cerceve />
            </div>
            <div className="grid shrink-0" style={{ gap: '1.5mm', marginTop: '2mm', gridTemplateColumns: genis ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)' }}>
              {secenek.map((c) => (
                <div key={c.key} className="flex items-center" style={{ gap: '1.2mm', border: '0.3mm solid #e2e8f0', borderRadius: '2mm', padding: genis ? '1mm 1.5mm' : '0.6mm 1.5mm', minWidth: 0 }}>
                  <span className="shrink-0 rounded-full" style={{ width: genis ? '5.5mm' : '4.5mm', height: genis ? '5.5mm' : '4.5mm', border: '0.45mm solid #475569' }} />
                  <span className="shrink-0 rounded-full" style={{ width: genis ? '5mm' : '4mm', height: genis ? '5mm' : '4mm', background: c.hex, border: '0.3mm solid #94a3b8' }} />
                  <span className="min-w-0 font-bold text-slate-700" style={{ fontSize: genis ? '3.6mm' : '2.9mm', lineHeight: 1.1, whiteSpace: 'nowrap' }}>{c.label}</span>
                </div>
              ))}
            </div>
          </SoruKarti>
        ))}
      </KagitSayfasi>
    </div>
  );
};

export default ColorRecognitionWorksheetPreview;
