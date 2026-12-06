// Öğrenci Profili'nin açılacak sekmesi: Raporlar yolu "gelisim" ister; düzenlemeden dönünce son sekme kalır
export type ProfilSekme = 'bilgiler' | 'hedefler' | 'program' | 'gelisim' | 'oduller';
const SEKME_ANAHTAR = 'ogrenciProfili_sekme';
export const profilSekmesiIste = (s: ProfilSekme) => { try { sessionStorage.setItem(SEKME_ANAHTAR, s); } catch { /* yok */ } };
export const sekmeOku = (): ProfilSekme => { try { return (sessionStorage.getItem(SEKME_ANAHTAR) as ProfilSekme) || 'bilgiler'; } catch { return 'bilgiler'; } };
