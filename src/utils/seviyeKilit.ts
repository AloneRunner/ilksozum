// Oyun içi seviyenin öğretmence sabitlenmesi (Gökhan Hoca D5). useSeviye (OyunKiti) ve Öğrenci Profili ortak kullanır.
// Saklama: oyun_seviyeKilit_<oyun>_<profil> = seviye + 1 (yoksa otomatik). oyun_seviyeMaks_<oyun>: oyunun en yüksek seviyesi (0'dan).
import { kimliktenOge, ogeBul, BECERILER } from '../data/beceriMenu.ts';

export const seviyeKilitAnahtari = (oyun: string, profil: string) => `oyun_seviyeKilit_${oyun}_${profil}`;

export interface OyunSeviyesi { oyun: string; ad: string; seviye: number; maks: number; kilit: number }

// Oyun kimliğinden menüdeki ad ("cizgiTakip" gibi iç kimlikler için en uzun ekran/oyun öneki)
const oyunAdi = (oyun: string): string => {
  const a = kimliktenOge(oyun); const g = a && ogeBul(a)?.oge;
  if (g) return g.baslik;
  let iyi = '', ad = '';
  for (const b of BECERILER) for (const o of b.ogeler) {
    const k = o.tur === 'ekran' ? o.ekran : o.tur === 'oyun' ? o.oyun : '';
    if (k && oyun.startsWith(k) && k.length > iyi.length) { iyi = k; ad = o.baslik; }
  }
  return ad || oyun;
};
const ICADLAR: Record<string, string> = { cizgiTakip: 'Çizgi Takip', boyama: 'Şekil Boyama', boyamaKurallı: 'Kurallı Boyama', renkOgrenKarisik: 'Renkler (Karışık)' };

/** Öğrencinin oynadığı, iç seviyesi olan oyunlar */
export const oyunSeviyeleri = (profil: string): OyunSeviyesi[] => {
  const l: OyunSeviyesi[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || '';
      const m = k.match(/^oyun_seviye_(.+)_([^_]+)$/);
      if (!m || m[2] !== profil) continue;
      const oyun = m[1];
      const maks = Number(localStorage.getItem(`oyun_seviyeMaks_${oyun}`));
      if (!maks) continue; // tek seviyeli ya da eski kayıt
      l.push({ oyun, ad: ICADLAR[oyun] || oyunAdi(oyun), seviye: Number(localStorage.getItem(k)) || 0, maks, kilit: Number(localStorage.getItem(seviyeKilitAnahtari(oyun, profil))) || 0 });
    }
  } catch { /* yok say */ }
  return l.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
};

export const seviyeKilitle = (oyun: string, profil: string, kilit: number) => {
  try { if (kilit) localStorage.setItem(seviyeKilitAnahtari(oyun, profil), String(kilit)); else localStorage.removeItem(seviyeKilitAnahtari(oyun, profil)); } catch { /* yok say */ }
};
