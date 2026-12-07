import React, { useState, useCallback } from 'react';
import { pdfAdiAyarla } from '../../services/sayac.ts';
import { nesneUrl } from '../../services/nesneGorsel.ts';
import { ConceptRound, ConceptOption } from '../../types.ts';
import ArrowLeftIcon from '../icons/ArrowLeftIcon.tsx';
import { useKagitOlcek, KAGIT_CSS, KagitBasligi } from './kagit.tsx';

// Genel soru kâğıdı (kavram, nesne tanıma, 5N1K…): düzen baştan yazıldı 2026-12-07.
// Eski hâli px ile diziliyordu: soru yazısı 9px, etiket 7px, resimler 60–90px; sayfanın yarısı boş kalıyordu.
// Etiketler CSS "capitalize" ile büyütüldüğü için "Iki", "Itfaiyeci" çıkıyor, uzun etiketler "Neşeli…" diye kesiliyordu;
// 3-4 seçenekli sorularda seçenekler her çizimde yeniden karışıyordu.
// Şimdi sayfa mm ile (kagit.tsx): sorular sayfayı doldurur, yazı büyür, çıktı hep tek sayfa.

interface GenericWorksheetPreviewProps {
  rounds: ConceptRound[];
  worksheetTitle: string;
  worksheetSubtitle: string;
  /** Label on the correct-answer circle (e.g. "BÜYÜK" | "UZUN" | "GÜNELİK" etc.) */
  answerLabel: string;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const b = [...arr];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

const buyukBas = (s: string) => (s ? s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1) : s);
const duz = (s: string) => (s || '').trim().toLocaleLowerCase('tr-TR');
const BOS_SOZ = new Set(['hangi', 'hangisi', 'olan', 'resimde', 'var', 'bir', 'için', 'nedir', 'kimdir']);
const sozler = (s: string) => duz(s).replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter((w) => w.length >= 3 && !BOS_SOZ.has(w));
/** Etiket gizlenmeli mi: hepsi aynı adla bitiyorsa bilgi vermez ("kısa ip / uzun ip"), soruda geçiyorsa cevabı söyler ("Kelebek hangisi?") */
const etiketGizli = (round: ConceptRound, secenekler: ConceptOption[]): boolean => {
  if (secenekler.length > 1 && secenekler.every((o) => duz(o.word).split(' ').pop() === duz(secenekler[0].word).split(' ').pop())) return true;
  const soru = new Set(sozler(round.question));
  return secenekler.some((o) => sozler(o.word).some((w) => soru.has(w)));
};

function getUniqueRounds(rounds: ConceptRound[], targetCount: number): ConceptRound[] {
  const shuffled = shuffle(rounds);
  const result: ConceptRound[] = [];
  const seenVisualKeys = new Set<string>();

  for (const r of shuffled) {
    if (result.length >= targetCount) break;
    const imagesKey = (r.options || []).map(o => o.imageUrl || '').sort().join('|');
    if (!seenVisualKeys.has(imagesKey)) {
      seenVisualKeys.add(imagesKey);
      result.push(r);
    }
  }

  // If there are not enough unique pairs to fill the target count,
  // fill remaining spots with other available rounds (different questions for the same pairs).
  if (result.length < targetCount) {
    for (const r of shuffled) {
      if (result.length >= targetCount) break;
      if (!result.includes(r)) {
        result.push(r);
      }
    }
  }

  return result.slice(0, targetCount);
}

/** Soru sayısı → sütun × satır (sayfa hep dolsun) */
const DUZEN: Record<number, [number, number]> = { 4: [2, 2], 6: [2, 3], 9: [3, 3], 12: [3, 4] };

type Secili = { round: ConceptRound; secenekler: ConceptOption[] };
const sec = (rounds: ConceptRound[], n: number): Secili[] =>
  getUniqueRounds(rounds, n).map((round) => ({ round, secenekler: shuffle(round.options || []) })); // seçenek sırası bir kez karışır

const GenericWorksheetPreview: React.FC<GenericWorksheetPreviewProps> = ({
  rounds,
  worksheetTitle,
  worksheetSubtitle,
  answerLabel: _answerLabel, // reserved for future use (e.g. answer key)
  onBack,
}) => {
  // Yazdırma/PDF sayacında bu kağıdın adı (kimliksiz toplam)
  React.useEffect(() => { pdfAdiAyarla(worksheetTitle || 'kavram'); }, [worksheetTitle]);
  const olcek = useKagitOlcek();
  const countOptions = [4, 6, 9, 12].filter(n => n <= rounds.length);
  if (countOptions.length === 0) countOptions.push(rounds.length);
  const [questionCount, setQuestionCount] = useState(countOptions.includes(6) ? 6 : countOptions[countOptions.length - 1]);
  const [layoutMode, setLayoutMode] = useState<'standard' | 'cards'>('standard');
  const [adGoster, setAdGoster] = useState(true);
  const [picked, setPicked] = useState<Secili[]>(() => sec(rounds, questionCount));

  const regenerate = useCallback((count: number) => setPicked(sec(rounds, count)), [rounds]);
  const handleCountChange = (n: number) => { setQuestionCount(n); regenerate(n); };

  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>, originalUrl: string) => {
    const img = event.currentTarget;
    if (img.dataset.yedek !== '1') { img.dataset.yedek = '1'; img.src = originalUrl; }
  };

  const [cols, rows] = DUZEN[questionCount] ?? [2, Math.max(1, Math.ceil(picked.length / 2))];
  const genis = cols === 2;                                    // 2 sütun: büyük yazı ve resim
  const kart = layoutMode === 'cards';
  const yazi = { soru: genis ? '4.6mm' : '3.7mm', etiket: genis ? '3.7mm' : '3.1mm', daire: genis ? '5.5mm' : '4.5mm', rozet: genis ? '6.5mm' : '5.5mm' };

  const resim = (opt: ConceptOption) => {
    const k = opt.imageScale ?? 1;                             // büyük-küçük gibi kavramlarda resim ölçeği anlam taşır: alttan hizalı küçülür
    return (
      <div className="relative w-full" style={{ aspectRatio: '1', maxHeight: '100%', minHeight: 0, flex: '0 1 auto' }}>
        <img src={nesneUrl(opt.imageUrl)} alt={opt.word} draggable={false} onError={(e) => handleImageError(e, opt.imageUrl)}
          className="absolute" style={{ left: '50%', bottom: 0, transform: 'translateX(-50%)', width: `${k * 100}%`, height: `${k * 100}%`, objectFit: 'contain', objectPosition: 'center bottom' }} />
      </div>
    );
  };

  return (
    <div className="flex h-full w-full flex-col bg-slate-200">
      <style>{KAGIT_CSS}</style>

      {/* Toolbar */}
      <header className="flex-shrink-0 flex items-center justify-between px-4 py-2.5 bg-white shadow-sm print:hidden gap-2 flex-wrap">
        <button onClick={onBack} className="flex items-center gap-1.5 text-slate-600 hover:text-slate-800 font-bold text-sm flex-shrink-0">
          <ArrowLeftIcon className="w-5 h-5" /> Geri
        </button>

        <div className="flex items-center gap-2 flex-wrap justify-center">
          {countOptions.length > 1 && (
            <div className="flex items-center gap-1.5 bg-slate-100 rounded-lg px-2 py-1.5 text-sm font-semibold text-slate-700">
              <span className="text-xs font-black text-slate-500">Soru</span>
              {countOptions.map(n => (
                <button key={n} onClick={() => handleCountChange(n)}
                  className={`w-8 h-7 rounded-md text-xs font-black transition-colors ${questionCount === n ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-indigo-50'}`}>
                  {n}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center bg-slate-100 rounded-lg p-1 text-sm font-semibold text-slate-700 h-[34px]">
            <button onClick={() => setLayoutMode('standard')} title="Soru ve işaretleme dairesiyle"
              className={`px-2 py-1 rounded-md text-xs font-black transition-colors h-full ${!kart ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-50'}`}>
              📝 Test
            </button>
            <button onClick={() => setLayoutMode('cards')} title="Sadece görseller (makasla kesmek için)"
              className={`px-2 py-1 rounded-md text-xs font-black transition-colors h-full ${kart ? 'bg-indigo-600 text-white' : 'hover:bg-indigo-50'}`}>
              ✂️ Kart
            </button>
          </div>

          {!kart && (
            <button onClick={() => setAdGoster(!adGoster)} title="Cevabı söyleyen adlar zaten gizlenir"
              className={`rounded-lg px-2.5 py-1.5 text-xs font-black ${adGoster ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
              Resim adları
            </button>
          )}

          <button onClick={() => regenerate(questionCount)}
            className="flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-1.5 px-3 rounded-lg text-sm transition-colors">
            🔀 Yeni Karıştır
          </button>
        </div>

        <button onClick={() => window.print()}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all text-white font-black py-2 px-4 rounded-xl shadow text-sm flex-shrink-0">
          🖨️ Yazdır / PDF
        </button>
      </header>

      {/* A4 önizleme */}
      <main className="min-h-0 flex-1 overflow-auto p-3">
        <div className="kagit-yazdir mx-auto" style={{ width: 'fit-content' }}>
          <div className="kagit-sayfa flex flex-col bg-white shadow-2xl" style={{ padding: '2mm 3mm 0', zoom: olcek }}>
            <KagitBasligi baslik={worksheetTitle} yonerge={kart ? 'Kartları kesin.' : 'Soruyu okuyun; çocuk doğru resmin altındaki daireyi işaretlesin.'} />

            <div className="grid" style={{ flex: '1 1 0', minHeight: 0, marginTop: '3mm', gap: '3mm', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}>
              {picked.map(({ round, secenekler }, index) => {
                const n = secenekler.length;
                // Etiket gizlenir: bütün seçeneklerin adı aynıysa (bilgi vermez) ya da sayma sorusunda ("iki ördek" cevabı söyler)
                const sayma = round.questionItem?.tags?.count != null;
                const etiketVar = kart || (adGoster && !sayma && !etiketGizli(round, secenekler));
                return (
                  <div key={`${round.id}-${index}`} className="flex flex-col" style={{ minHeight: 0, minWidth: 0, border: kart ? '0.4mm dashed #94a3b8' : '0.4mm solid #cbd5e1', borderRadius: '3mm', padding: genis ? '2.5mm' : '2mm' }}>
                    {!kart && (
                      <div className="flex shrink-0 items-center" style={{ gap: '2mm', marginBottom: '1.5mm' }}>
                        <span className="flex shrink-0 items-center justify-center rounded-full bg-slate-800 font-black text-white" style={{ width: yazi.rozet, height: yazi.rozet, fontSize: genis ? '3.6mm' : '3mm' }}>{index + 1}</span>
                        <span className="min-w-0 flex-1 font-black text-slate-800" style={{ fontSize: yazi.soru, lineHeight: 1.2 }}>{round.question}</span>
                        {round.questionItem?.imageUrl && (
                          <img src={nesneUrl(round.questionItem.imageUrl)} alt={round.questionItem.word} draggable={false} onError={(e) => handleImageError(e, round.questionItem!.imageUrl)}
                            className="shrink-0" style={{ height: genis ? '20mm' : '15mm', width: genis ? '20mm' : '15mm', objectFit: 'contain', border: '0.3mm solid #cbd5e1', borderRadius: '2mm' }} />
                        )}
                      </div>
                    )}

                    <div className="grid" style={{ flex: '1 1 0', minHeight: 0, gap: genis ? '2.5mm' : '1.5mm', gridTemplateColumns: `repeat(${n === 4 ? 2 : Math.max(1, n)}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${n === 4 ? 2 : 1}, minmax(0, 1fr))` }}>
                      {secenekler.map((opt, si) => (
                        <div key={`${opt.id}-${si}`} className="flex flex-col items-center justify-center" style={{ minHeight: 0, minWidth: 0, gap: '1mm' }}>
                          {resim(opt)}
                          {(!kart || etiketVar) && (
                            <div className="flex shrink-0 items-center justify-center" style={{ gap: '1.2mm', minHeight: yazi.daire }}>
                              {!kart && <span className="shrink-0 rounded-full" style={{ width: yazi.daire, height: yazi.daire, border: '0.45mm solid #475569' }} />}
                              {etiketVar && <span className="text-center font-bold text-slate-600" style={{ fontSize: yazi.etiket, lineHeight: 1.1 }}>{buyukBas(opt.word)}</span>}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="shrink-0 text-right text-slate-400" style={{ fontSize: '2.2mm', height: '4mm', lineHeight: '4mm' }}>{worksheetSubtitle}</div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GenericWorksheetPreview;
