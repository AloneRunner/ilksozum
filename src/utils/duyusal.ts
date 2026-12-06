// Duyusal hassasiyet (Gökhan Hoca 2026-12-05: "Her etkinlikte ses, animasyon ve hareket zorunlu olmamalı;
// bazı öğrencilerin duyusal hassasiyeti olabilir"). Öğrenci başına: Öğrenci Profili › Bilgiler › Duyusal hassasiyet.
// Gökçe'nin konuşması etkilenmez (öğretim onunla); yalnız efekt sesleri, kutlama ve ekran hareketleri.
export interface DuyusalAyar { efekt?: 'acik' | 'kisik' | 'kapali'; kutlama?: 'acik' | 'sade' | 'kapali'; hareket?: 'normal' | 'az' }

let ayar: DuyusalAyar = {};

/** Etkin öğrenci değişince App çağırır: ayarı saklar, "az hareket"te <html>'e sınıf ekler */
export const duyusalUygula = (d: DuyusalAyar | undefined) => {
  ayar = d ?? {};
  try { document.documentElement.classList.toggle('az-hareket', ayar.hareket === 'az'); } catch { /* sunucu tarafı yok */ }
};

/** Efekt sesi (doğru/yanlış/bitti) çarpanı: açık 1, kısık 0,35, kapalı 0 */
export const efektCarpani = () => (ayar.efekt === 'kapali' ? 0 : ayar.efekt === 'kisik' ? 0.35 : 1);
export const kutlamaDuzeyi = () => ayar.kutlama ?? 'acik';
export const azHareket = () => ayar.hareket === 'az';
