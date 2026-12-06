// Ödül ve pekiştirme (Gökhan Hoca, 2026-12-05). Hoca'nın kararları:
// - Yıldızı yalnız öğretmen elle verir (etkinlik başına otomatik yıldız yok); her öğrencinin kendi profilinde.
// - Ödül alınınca yıldızlar düşer.
// Tuvalet yıldız çizelgesi ve rozetler ayrıdır, buraya karışmaz.

export interface Odul { id: string; yildiz: number; ad: string; gorsel?: string }
export interface OdulHareket { t: number; tur: 'ver' | 'geri' | 'harca'; n: number; not?: string }
export interface OdulVeri { yildiz: number; liste: Odul[]; gecmis: OdulHareket[] }

const anahtar = (p: string) => `odul_v1_${p}`;
const BOS: OdulVeri = { yildiz: 0, liste: [], gecmis: [] };
export const odulOku = (p: string): OdulVeri => { try { return { ...BOS, ...JSON.parse(localStorage.getItem(anahtar(p)) || 'null') }; } catch { return { ...BOS }; } };
export const odulYaz = (p: string, v: OdulVeri) => {
  try { localStorage.setItem(anahtar(p), JSON.stringify({ ...v, gecmis: v.gecmis.slice(-500) })); } catch { /* yok say */ }
  try { window.dispatchEvent(new CustomEvent('odul-degisti', { detail: p })); } catch { /* yok say */ }
};

/** Öğretmen yıldız verir (n > 0) ya da geri alır (n < 0); not: "Etkinlik", "Davranış" gibi */
export const yildizVer = (p: string, n: number, not?: string): OdulVeri => {
  const v = odulOku(p);
  const gercek = n < 0 ? -Math.min(-n, v.yildiz) : n;
  if (!gercek) return v;
  const y = { ...v, yildiz: v.yildiz + gercek, gecmis: [...v.gecmis, { t: Date.now(), tur: gercek > 0 ? 'ver' : 'geri', n: Math.abs(gercek), not } as OdulHareket] };
  odulYaz(p, y);
  return y;
};

/** Ödül verildi: yıldız düşer */
export const odulVerildi = (p: string, o: Odul): OdulVeri | null => {
  const v = odulOku(p);
  if (v.yildiz < o.yildiz) return null;
  const y = { ...v, yildiz: v.yildiz - o.yildiz, gecmis: [...v.gecmis, { t: Date.now(), tur: 'harca', n: o.yildiz, not: o.ad } as OdulHareket] };
  odulYaz(p, y);
  return y;
};

let sayac = 0;
export const yeniId = () => `${Date.now().toString(36)}${(sayac++).toString(36)}`;

/** Hoca'nın örnek listesi (2026-12-05, ekran görüntüsü) */
export const ORNEK_LISTE: [number, string][] = [
  [2, 'Ayran'], [2, 'Meyve Suyu'], [2, 'Poğaça'], [2, 'Simit'],
  [4, 'Çikolata'], [4, 'Dondurma'],
  [6, 'Lahmacun'], [6, 'Uçurtma'],
  [8, 'Tost'], [8, 'Çiğ Köfte'],
  [10, 'Top'], [10, 'Çikolatalı Pasta'],
  [12, 'Bisiklet Sürme'], [12, 'Dürüm'],
  [18, 'Pizza'], [18, 'Hamburger'], [18, 'Mangal'],
  [20, 'Sinema'], [20, 'Bowling'],
];
