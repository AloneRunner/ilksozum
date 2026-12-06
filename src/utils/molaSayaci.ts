// Mola sayacı (Gökhan Hoca 2026-12-05): Mola Köşesi'ne girince öğretmen süre seçer (1–5 dk ve 5'in katları),
// sağ üstte azalarak görünür, Mola Köşesi'nin oyunlarında da sürer; bitince uyarı verir.
// Uygulama kapanıp açılırsa da sürer (bitiş zamanı saklanır).
import { useSyncExternalStore } from 'react';

export interface MolaDurum { bitis: number | null; toplam: number; suresiz: boolean; bitti: boolean }
const ANAHTAR = 'molaSayaci_v1';
export const MOLA_SURELERI = [1, 2, 3, 4, 5, 10, 15, 20, 25, 30];

let durum: MolaDurum = (() => {
  try {
    const d = JSON.parse(localStorage.getItem(ANAHTAR) || 'null') as MolaDurum | null;
    if (d && d.bitis && d.bitis > Date.now()) return { ...d, suresiz: false, bitti: false };
  } catch { /* yok say */ }
  return { bitis: null, toplam: 0, suresiz: false, bitti: false };
})();
const dinleyenler = new Set<() => void>();
const degistir = (d: MolaDurum) => {
  durum = d;
  try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); } catch { /* yok say */ }
  dinleyenler.forEach((f) => f());
};

export const molaBaslat = (dk: number) => degistir({ bitis: Date.now() + dk * 60_000, toplam: dk * 60, suresiz: false, bitti: false });
/** Süre seçmeden mola: sayaç görünmez, Mola Köşesi'nden çıkınca yeniden sorulur */
export const molaSuresiz = () => degistir({ bitis: null, toplam: 0, suresiz: true, bitti: false });
export const molaUzat = (dk: number) => { if (durum.bitis) degistir({ ...durum, bitis: durum.bitis + dk * 60_000, toplam: durum.toplam + dk * 60 }); };
export const molaBitir = () => degistir({ bitis: null, toplam: 0, suresiz: false, bitti: false });
/** Süre doldu: uyarı penceresi açık kalır, öğretmen kapatır */
export const molaDoldu = () => degistir({ bitis: null, toplam: 0, suresiz: false, bitti: true });
export const molaDurumu = () => durum;

export const useMola = (): MolaDurum => useSyncExternalStore(
  (f) => { dinleyenler.add(f); return () => { dinleyenler.delete(f); }; },
  () => durum,
);
