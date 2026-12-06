// Öğretmen programı = görsel program (Gökhan Hoca, 2026-12-05: "öğretmen programı hazırlasın; öğrenci günlük
// programını görsel olarak görsün"). Öğrenci başına, yalnız bu cihazda.
// Öğe ya menü öğesidir (beceriMenu anahtarı, dokununca o etkinlik açılır) ya da uygulama dışı serbest iştir
// (Yemek, Mola, Tuvalet…: dokununca yalnız "bitti" işaretlenir).

// sure: dakika (5/10/15; Gökhan Hoca 2026-12-05 taslağı); dolunca etkinlik kapanmaz, yalnız "Süre doldu." uyarısı (ui/ProgramSuresi)
export interface ProgOge { id: string; tur: 'oge' | 'serbest'; anahtar?: string; beceri?: string; ad: string; emoji: string; sure?: number }
// ad: isteğe bağlı program adı ("Pazartesi eğitim programı"); öğrenci ekranında ve çıktıda başlık
export interface OgretmenProgrami { tur: 'herGun' | 'haftalik'; gunler: Record<string, ProgOge[]>; sirayla: boolean; ad?: string }

const anahtar = (p: string) => `ogretmenProgrami_v1_${p}`;
const BOS: OgretmenProgrami = { tur: 'herGun', gunler: {}, sirayla: true };
export const programOku = (p: string): OgretmenProgrami => { try { return { ...BOS, ...JSON.parse(localStorage.getItem(anahtar(p)) || 'null') }; } catch { return { ...BOS }; } };
export const programYaz = (p: string, v: OgretmenProgrami) => { try { localStorage.setItem(anahtar(p), JSON.stringify(v)); } catch { /* yok say */ } };

/** Gün anahtarı: "her" (her gün aynı) ya da 1..7 (Pazartesi = 1, Pazar = 7) */
export const haftaGunu = (t = Date.now()) => String(((new Date(t).getDay() + 6) % 7) + 1);
export const GUN_ADLARI: Record<string, string> = { 1: 'Pazartesi', 2: 'Salı', 3: 'Çarşamba', 4: 'Perşembe', 5: 'Cuma', 6: 'Cumartesi', 7: 'Pazar' };
export const gunListesi = (v: OgretmenProgrami, gun: string) => (v.tur === 'herGun' ? v.gunler.her : v.gunler[gun]) || [];
/** Öğrenci kartından Kart Atölyesi'ne geçiş: { ogr, gun } (sessionStorage) */
export const PROGRAM_YAZDIR = 'programYazdir_v1';
export const bugununProgrami = (p: string): ProgOge[] => gunListesi(programOku(p), haftaGunu());

// Günlük durum: hangi öğeler bitti
const tarih = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const durumAnahtar = (p: string, t?: number) => `programDurum_v1_${p}_${tarih(t)}`;
export const bitenleriOku = (p: string): string[] => { try { return JSON.parse(localStorage.getItem(durumAnahtar(p)) || '{"bitenler":[]}').bitenler || []; } catch { return []; } };
// toplam: o günkü programın öğe sayısı (program sonradan değişse de rapor o günü doğru gösterir)
export const bittiIsaretle = (p: string, id: string, bitti = true) => {
  const l = bitenleriOku(p).filter((x) => x !== id);
  if (bitti) l.push(id);
  try { localStorage.setItem(durumAnahtar(p), JSON.stringify({ bitenler: l, toplam: bugununProgrami(p).length })); } catch { /* yok say */ }
};
/** Rapor için son n günün program tamamlama durumu (yeniden eskiye). Programı olmayan ve hiç başlanmayan günler atlanır. */
export const programGecmisi = (p: string, n = 7): { tarih: number; biten: number; toplam: number }[] => {
  const v = programOku(p), l: { tarih: number; biten: number; toplam: number }[] = [];
  for (let i = 0; i < n; i++) {
    const t = Date.now() - i * 86_400_000;
    let biten = 0, toplam = gunListesi(v, haftaGunu(t)).length;
    try { const d = JSON.parse(localStorage.getItem(durumAnahtar(p, t)) || 'null'); if (d) { biten = (d.bitenler || []).length; toplam = d.toplam ?? toplam; } } catch { /* yok say */ }
    if (toplam) l.push({ tarih: t, biten: Math.min(biten, toplam), toplam });
  }
  return l;
};

/** Uygulama dışı işler (öğretmen kendi adını da yazabilir) */
export const SERBEST_ISLER: [string, string][] = [
  ['Yemek', '🍽️'], ['Mola', '☕'], ['Tuvalet', '🚽'], ['El yıkama', '🧼'], ['Bahçe', '🌳'], ['Oyun zamanı', '🧸'],
  ['Kitap okuma', '📖'], ['Müzik', '🎵'], ['Spor', '⚽'], ['Masa başı çalışma', '✏️'], ['Eve gidiş', '🏠'],
];

// Görsel programdan açılan etkinlik bitip menüye dönülünce programa dönülür (useAppCore okur)
let programaDonus = false;
export const programaDonusKur = (v: boolean) => { programaDonus = v; };
export const programaDonusVar = () => programaDonus;
