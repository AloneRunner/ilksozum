// Öğrencinin kaldığı yer (Gökhan Hoca, 2026-11-14: "her öğrencinin adı, seviyesi, yaşı olsun; kaldığı yer").
// Oyun çerçevesi, aşamalı çalışma ve klasik etkinlikler açılınca yazılır; ana menüdeki öğrenci kartı okur.
// 2026-12-05: menüden açılan öğenin beceri ve öğe anahtarı da tutulur; kart "▶ Devam et" ile o öğeyi açar.
const aktifProfil = (): string => { try { return JSON.parse(localStorage.getItem('activeProfileId_v1') || 'null') || 'misafir'; } catch { return 'misafir'; } };

export interface SonCalisma { ad: string; t: number; beceri?: string; oge?: string }

/** konum: menü öğesi (beceri + öğe anahtarı) biliniyorsa; "Devam et" onu açar */
export const sonCalismaYaz = (ad: string | undefined, konum?: { beceri?: string; oge?: string }) => {
  if (!ad) return;
  try { localStorage.setItem(`sonCalisma_${aktifProfil()}`, JSON.stringify({ ad, t: Date.now(), ...konum })); } catch { /* yok say */ }
};

export const sonCalismaOku = (profilId: string): SonCalisma | null => {
  try { return JSON.parse(localStorage.getItem(`sonCalisma_${profilId}`) || 'null'); } catch { return null; }
};

/** "bugün", "dün", "3 gün önce" */
export const neZaman = (t: number): string => {
  const gun = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const fark = Math.round((gun(new Date()) - gun(new Date(t))) / 86400000);
  return fark <= 0 ? 'bugün' : fark === 1 ? 'dün' : `${fark} gün önce`;
};
