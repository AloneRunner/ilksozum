// Odak modu (Kaan, 2026-11-10): ödevde gözü kâğıttan kayan çocuk masa lambası ve battaniye altında kâğıda baktı.
// Açıkken çalışılan yer aydınlık kalır, ekranın geri kalanı kararır. Ayarlar'dan açılır; cihazda, bütün profillerde ortak.
export const ODAK_ANAHTAR = 'odakModu_v1';
export const ODAK_KARANLIK = 'rgba(2, 6, 23, 0.86)';
export const odakAcik = (): boolean => {
  try { return JSON.parse(localStorage.getItem(ODAK_ANAHTAR) || 'false') === true; } catch { return false; }
};
