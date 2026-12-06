// Öğrenciye bağlı kayıtlar (Gökhan Hoca, 2026-12-05: "öğrenci silme kısmını göremedim").
// Her öğrenci kaydının anahtarı öğrencinin kimliğini "_<id>" ile sonda ya da "_<id>_" ile ortada taşır
// (activityStats_profile_<id>, oturumlar_v1_<id>, oyun_seviye_<oyun>_<id>, programPolicy_<id>_<tarih> ...).
// Anahtar adlarını tek tek saymak yerine tüm kayıtlar taranır; yeni eklenen kayıtlar da kendiliğinden kapsanır.

const kimligiTasiyor = (anahtar: string, id: string) =>
  anahtar.endsWith(`_${id}`) || anahtar.includes(`_${id}_`);

/** Öğrencinin kimliğini taşıyan tüm localStorage anahtarları */
export const ogrenciAnahtarlari = (id: string): string[] => {
  if (!id || id.length < 4) return []; // kısa kimlik başka kayıtlarla karışmasın
  const out: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && kimligiTasiyor(k, id)) out.push(k);
  }
  return out;
};

/** Öğrencinin tüm kayıtlarını siler (profil listesinden çıkarma çağıranın işi) */
export const ogrenciVerisiniSil = (id: string): number => {
  const ks = ogrenciAnahtarlari(id);
  ks.forEach((k) => localStorage.removeItem(k));
  return ks.length;
};

// İlerleme sıfırlanınca kalan kayıtlar: günlükler ve öğretmenin ayarları öğrenme ilerlemesi değil.
const SIFIRLAMADA_KALIR = [
  'tuvalet_v1_', 'duygu_gunluk_v1_', 'ifade_kullanim_v1_',
  'hedefler_v1_', 'odul_v1_', 'ogretmenProgrami_v1_', 'enabledActivities_profile_', 'parentOverrides_profile_',
];

/** İlerlemeyi sıfırlar: etkinlik sonuçları, oturumlar, program ilerlemesi, oyun seviyeleri, kaldığı yer */
export const ilerlemeyiSifirla = (id: string): number => {
  const ks = ogrenciAnahtarlari(id).filter((k) => !SIFIRLAMADA_KALIR.some((on) => k.startsWith(on)));
  ks.forEach((k) => localStorage.removeItem(k));
  return ks.length;
};
