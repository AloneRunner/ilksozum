import React, { useState, useCallback } from 'react';
import { nesneUrl } from '../../services/nesneGorsel.ts';
import { pdfAdiAyarla } from '../../services/sayac.ts';
import { ConceptRound, ConceptOption } from '../../types.ts';
import { KagitCubugu, KagitSayfasi, SoruKarti, Isaret, KareResim, kagitDuzeni, buyukBas, karistir } from './kagit.tsx';

// "Bu Kimin?" kâğıdı (2026-12-07, ortak sayfa kalıbına taşındı: kagit.tsx). Üstte eşya büyük, altta iki sahip.

interface Props { rounds: ConceptRound[]; onBack: () => void }

type Secili = { round: ConceptRound; secenek: ConceptOption[] };
const sec = (rounds: ConceptRound[], n: number): Secili[] =>
  karistir(rounds.filter((r) => r.options.some((o) => o.isCorrect) && r.options.some((o) => !o.isCorrect))).slice(0, n)
    .map((round) => ({ round, secenek: karistir([round.options.find((o) => o.isCorrect)!, round.options.find((o) => !o.isCorrect)!]) }));

const WhoseIsThisWorksheetPreview: React.FC<Props> = ({ rounds, onBack }) => {
  React.useEffect(() => { pdfAdiAyarla('Bu Kimin?'); }, []);
  const sayilar = [4, 6, 9].filter((n) => n <= rounds.length);
  if (sayilar.length === 0) sayilar.push(rounds.length);
  const [sayi, setSayi] = useState(sayilar.includes(6) ? 6 : sayilar[sayilar.length - 1]);
  const [secili, setSecili] = useState<Secili[]>(() => sec(rounds, sayi));
  const yenile = useCallback((n: number) => setSecili(sec(rounds, n)), [rounds]);
  const [sutun, satir] = kagitDuzeni(sayi);
  const genis = sutun === 2;

  return (
    <div className="flex h-full w-full flex-col bg-slate-200">
      <KagitCubugu onBack={onBack} sayilar={sayilar} sayi={sayi} onSayi={(n) => { setSayi(n); yenile(n); }} onKaristir={() => yenile(sayi)} />
      <KagitSayfasi baslik="Bu Kimin?" yonerge="Üstteki resim kimin? Sahibinin altındaki daireyi işaretle." altYazi="Akıl Yürütme — Eşyayı sahibiyle eşleştir" sutun={sutun} satir={satir}>
        {secili.map(({ round, secenek }, i) => (
          <SoruKarti key={`${round.id}-${i}`} no={i + 1} soru={round.question} genis={genis}>
            {round.questionItem && (
              <div className="flex justify-center" style={{ flex: '0.8 1 0', minHeight: 0 }}>
                <KareResim src={nesneUrl(round.questionItem.imageUrl)} alt={round.questionItem.word} style={{ height: '100%', width: 'auto', flex: 'none', border: '0.5mm solid #6366f1', borderRadius: '2.5mm', background: '#fff' }} />
              </div>
            )}
            <div className="shrink-0 text-center font-black text-slate-400" style={{ fontSize: genis ? '3.2mm' : '2.7mm', margin: '1mm 0' }}>KİMİN?</div>
            <div className="grid" style={{ flex: '1 1 0', minHeight: 0, gap: '2mm', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
              {secenek.map((o, k) => (
                <div key={`${o.id}-${k}`} className="flex flex-col items-center justify-center" style={{ minHeight: 0, minWidth: 0, gap: '1mm' }}>
                  <KareResim src={nesneUrl(o.imageUrl)} alt={o.word} />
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

export default WhoseIsThisWorksheetPreview;
