// Vücut haritası (Gökhan Hoca, 2026-11-14: "Acıyor kartı ve vücut haritası, neresinin ağrıdığını göstermek için").
// İçe aktarma yok: ses paketi (tools/ses/paket-ozel.mjs) node ile okur.
export interface AgriBolge { id: string; ad: string; cumle: string; emoji: string }
export const AGRI_BOLGELER: AgriBolge[] = [
  { id: 'bas', ad: 'baş', cumle: 'Başım ağrıyor', emoji: '🤕' },
  { id: 'goz', ad: 'göz', cumle: 'Gözüm ağrıyor', emoji: '👁️' },
  { id: 'kulak', ad: 'kulak', cumle: 'Kulağım ağrıyor', emoji: '👂' },
  { id: 'dis', ad: 'diş', cumle: 'Dişim ağrıyor', emoji: '🦷' },
  { id: 'bogaz', ad: 'boğaz', cumle: 'Boğazım ağrıyor', emoji: '🩹' },
  { id: 'gogus', ad: 'göğüs', cumle: 'Göğsüm ağrıyor', emoji: '🫁' },
  { id: 'karin', ad: 'karın', cumle: 'Karnım ağrıyor', emoji: '🩹' },
  { id: 'kol', ad: 'kol', cumle: 'Kolum ağrıyor', emoji: '💪' },
  { id: 'el', ad: 'el', cumle: 'Elim ağrıyor', emoji: '✋' },
  { id: 'bacak', ad: 'bacak', cumle: 'Bacağım ağrıyor', emoji: '🦵' },
  { id: 'diz', ad: 'diz', cumle: 'Dizim ağrıyor', emoji: '🦵' },
  { id: 'ayak', ad: 'ayak', cumle: 'Ayağım ağrıyor', emoji: '🦶' },
];
export const AGRI_SORU = 'Neresi ağrıyor?';
/** Hızlı şeride eklenen kartlar (Hoca: Mola, Bekle, Bitti, İstemiyorum; Bitti zaten vardı) */
export const YENI_HIZLI = ['Bekle', 'İstemiyorum', 'Mola'];
