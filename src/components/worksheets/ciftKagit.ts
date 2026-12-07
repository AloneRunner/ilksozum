import type { ConceptRound, ActivityType } from '../../types.ts';
import type { CiftSet } from '../../data/ciftKavramlar.ts';

// Zıt kavram kâğıtları, Gökhan Hoca notlarıyla hazırlanan çiftlerden (data/halKavramlar.ts, data/ciftKavramlar.ts) üretilir (2026-12-07).
// Her çiftte aynı nesne/kişi, yalnız kavram değişir; uygulamadaki "Tanı" bölümüyle aynı resimler ve aynı soru cümleleri.
// Eskiden kâğıtlar eski soru verisinden geliyordu (ör. "Hangi yer ıslak?" iki neredeyse aynı fayans; "Hangi çocuk tembel?").
// Bir çift iki soru verir: a yanını soran ve b yanını soran. Kâğıt önce farklı çiftleri seçer (GenericWorksheetPreview).

const soru = (s: CiftSet, i: number, yan: 'a' | 'b'): ConceptRound => {
  const d = s[yan], y = s[yan === 'a' ? 'b' : 'a'];
  return {
    id: 900000 + i * 2 + (yan === 'a' ? 0 : 1),
    question: d.soru,
    questionAudioKey: '',
    activityType: undefined as unknown as ActivityType,
    options: [
      { id: i * 2 + 1, word: s.ad, audioKey: '', imageUrl: d.url, isCorrect: true },
      { id: i * 2 + 2, word: s.ad, audioKey: '', imageUrl: y.url, isCorrect: false },
    ],
  };
};

/** Adları verilen çift listelerinden (ör. 'ISLAK_KURU') kâğıt soruları */
export const ciftKagidi = (...adlar: string[]) => async (): Promise<ConceptRound[]> => {
  const [h, c] = await Promise.all([import('../../data/halKavramlar.ts'), import('../../data/ciftKavramlar.ts')]);
  const tum = { ...h, ...c } as Record<string, unknown>;
  const setler = adlar.flatMap((a) => (Array.isArray(tum[a]) ? (tum[a] as CiftSet[]) : [])).filter((s) => !s.bekliyor);
  return setler.flatMap((s, i) => [soru(s, i, 'a'), soru(s, i, 'b')]);
};
