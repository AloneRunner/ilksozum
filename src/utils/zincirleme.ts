// Görev analizi ve zincirleme (Gökhan Hoca 2026-12-07, "Yöntem ve Teknikler" 5.2): Kendine Bakım rutinlerinde
// tüm görev / ileri zincirleme / geri zincirleme. Öğrenci ve rutin başına: seçilen yöntem, çocuğun basamak sayısı
// ve her çalışmada basamakların durumu (bağımsız / yardımla / yapamadı / öğretmen yaptı). Yalnız bu cihazda.
import { aktifProfil } from './raporKayit.ts';

export type ZincirModu = 'tum' | 'ileri' | 'geri';
/** 0 bağımsız, 1 yardımla, 2 yapamadı, null öğretmen yaptı (çocuğun basamağı değildi) */
export type BasamakDurumu = 0 | 1 | 2 | null;
export interface ZincirKayit { mod: ZincirModu; k: number; gecmis: { t: number; mod: ZincirModu; d: BasamakDurumu[] }[] }

const anahtar = (p: string) => `zincir_v1_${p}`;
const hepsi = (p: string): Record<string, ZincirKayit> => { try { return JSON.parse(localStorage.getItem(anahtar(p)) || '{}'); } catch { return {}; } };

export const zincirOku = (rutinId: string, p: string = aktifProfil()): ZincirKayit =>
  hepsi(p)[rutinId] ?? { mod: 'tum', k: 1, gecmis: [] };

export const zincirYaz = (rutinId: string, z: ZincirKayit, p: string = aktifProfil()) => {
  const h = hepsi(p); h[rutinId] = { ...z, gecmis: z.gecmis.slice(-20) };
  try { localStorage.setItem(anahtar(p), JSON.stringify(h)); } catch { /* yok say */ }
};

/** Bu basamak çocuğun mu? İleri: ilk k basamak; geri: son k basamak; tüm görev: hepsi */
export const cocugunMu = (i: number, n: number, mod: ZincirModu, k: number) =>
  mod === 'tum' ? true : mod === 'ileri' ? i < k : i >= n - k;

/** Öneri: aynı yöntemle son 2 çalışmada çocuğun bütün basamakları bağımsızsa bir basamak eklensin (öğretmen onaylar) */
export const basamakEkleOnerisi = (z: ZincirKayit, n: number) => {
  if (z.mod === 'tum' || z.k >= n) return false;
  const son = z.gecmis.filter((g) => g.mod === z.mod).slice(-2);
  return son.length === 2 && son.every((g) => {
    const c = g.d.filter((x) => x !== null);
    return c.length >= z.k && c.every((x) => x === 0);
  });
};

export const ZINCIR_ACIKLAMA: Record<ZincirModu, string> = {
  tum: 'Tüm görev: çocuk her seferinde bütün basamakları yapar; yardımı basamak basamak azaltın.',
  ileri: 'İleri zincirleme: ilk basamak(lar) çocuğun, kalanını siz yaparsınız. Bağımsızlaşınca bir basamak eklenir.',
  geri: 'Geri zincirleme: son basamak(lar) çocuğun, öncesini siz yaparsınız. Çocuk işi hep kendisi bitirir ve ödülü kazanır.',
};
