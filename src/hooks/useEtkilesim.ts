import { useAppContext } from '../contexts/AppContext.ts';
import type { Profile } from '../types.ts';

// Sürükle / dokun tercihi (Gökhan Hoca 2026-12-05: "Sürükle bırak ya da dokun seçeneği ayarlarda tercihe bırakılabilir").
// Öğrenci Profili › Bilgiler'den seçilir. ikisi: her iki yol (varsayılan) · dokun: nesneye dokun, sonra yerine dokun
// (sürükleme kapalı; elini kaldırmakta zorlanan çocuk için) · surukle: yalnız sürükleme (dokun-dokun kapalı).
export type Etkilesim = NonNullable<Profile['etkilesim']>;
export const useEtkilesim = (): Etkilesim => useAppContext().profile.activeProfile?.etkilesim || 'ikisi';

/** Basma ve bırakma arası bu kadar pikselden az kaydıysa dokunuş sayılır */
export const DOKUNUS_PX = 10;
export const dokunusMu = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y) < DOKUNUS_PX;
