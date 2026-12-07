// Başka cihaza aktarma / yedek (Gökhan Hoca ve öğretmenler 2026-12-06: "Cihaz değişince bilgiler gider mi?").
// Sunucu yok: öğrencinin bütün kayıtları tek bir .json dosyası olur; WhatsApp, Drive, e-posta ile taşınır, öbür cihazda yüklenir.
// Öğrenci kayıtları: profil + kimliğini taşıyan bütün localStorage anahtarları (ogrenciVeri.ts ile aynı kural).
// Kendi Öykülerim öğrenciye bağlı değil (IndexedDB); isteğe bağlı olarak dosyaya girer (fotoğraf ve ses base64).
import type { Profile } from '../types.ts';
import { ogrenciAnahtarlari, ogrenciVerisiniSil } from './ogrenciVeri.ts';
import { kendiOykuleriOku, kendiOykuYaz, type KendiOyku } from './kendiOykum.ts';

const TUR = 'ilksozum-yedek';
interface YedekOyku { id: string; ad: string; emoji: string; t: number; sayfalar: { yazi: string; foto: string; ses?: string }[] }
export interface YedekOgrenci { profil: Profile; kayitlar: Record<string, string> }
export interface YedekDosyasi { tur: typeof TUR; surum: 1; tarih: string; ogrenciler: YedekOgrenci[]; kendiOykuler?: YedekOyku[] }

const profilleriOku = (): Profile[] => { try { return JSON.parse(localStorage.getItem('profiles_v1') || '[]'); } catch { return []; } };
const blobYazi = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(r.error); r.readAsDataURL(b); });
const yaziBlob = async (s: string) => (await fetch(s)).blob();

/** Seçilen öğrencilerin (ve istenirse Kendi Öykülerim'in) yedeğini hazırlar */
export const yedekHazirla = async (ogrenciIdleri: string[], oykulerDahil: boolean): Promise<YedekDosyasi> => {
  const profiller = profilleriOku();
  const ogrenciler = ogrenciIdleri.map((id): YedekOgrenci | null => {
    const profil = profiller.find((p) => p.id === id);
    if (!profil) return null;
    const kayitlar: Record<string, string> = {};
    for (const k of ogrenciAnahtarlari(id)) { const v = localStorage.getItem(k); if (v !== null) kayitlar[k] = v; }
    return { profil, kayitlar };
  }).filter((x): x is YedekOgrenci => !!x);
  let kendiOykuler: YedekOyku[] | undefined;
  if (oykulerDahil) {
    kendiOykuler = [];
    for (const o of await kendiOykuleriOku()) {
      kendiOykuler.push({ id: o.id, ad: o.ad, emoji: o.emoji, t: o.t, sayfalar: await Promise.all(o.sayfalar.map(async (s) => ({ yazi: s.yazi, foto: await blobYazi(s.foto), ...(s.ses ? { ses: await blobYazi(s.ses) } : {}) }))) });
    }
  }
  return { tur: TUR, surum: 1, tarih: new Date().toISOString(), ogrenciler, ...(kendiOykuler ? { kendiOykuler } : {}) };
};

const dosyaAdi = (y: YedekDosyasi) => {
  const ad = y.ogrenciler.length === 1 ? y.ogrenciler[0].profil.name : `${y.ogrenciler.length}-ogrenci`;
  const temiz = ad.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^a-zA-Z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'ogrenci';
  return `IlkSozum-yedek-${temiz}-${y.tarih.slice(0, 10)}.json`;
};

/** Yedeği kaydeder: Android'de paylaşım menüsü açılır (WhatsApp, Drive, e-posta…), webde dosya iner */
export const yedekKaydet = async (y: YedekDosyasi): Promise<void> => {
  const ad = dosyaAdi(y), metin = JSON.stringify(y);
  let yerel = false;
  try { const { Capacitor } = await import('@capacitor/core'); yerel = Capacitor.isNativePlatform(); } catch { yerel = false; }
  if (yerel) {
    const fsMod = '@capacitor/filesystem', shareMod = '@capacitor/share';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [{ Filesystem, Directory }, { Share }] = await Promise.all([import(/* @vite-ignore */ fsMod), import(/* @vite-ignore */ shareMod)]) as any[];
    // Geçici klasör: depolama izni gerekmez; paylaşım menüsü dosyayı istenen yere taşır
    const { uri } = await Filesystem.writeFile({ path: ad, data: metin, directory: Directory.Cache, encoding: 'utf8' });
    try { await Share.share({ title: 'İlk Sözüm yedeği', url: uri, dialogTitle: 'Yedeği nereye göndereyim?' }); } catch { /* vazgeçildi */ }
    return;
  }
  const url = URL.createObjectURL(new Blob([metin], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = ad; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
};

/** Seçilen dosyayı okur; İlk Sözüm yedeği değilse hata verir */
export const yedekOku = async (dosya: Blob): Promise<YedekDosyasi> => {
  let y: YedekDosyasi;
  try { y = JSON.parse(await dosya.text()); } catch { throw new Error('Bu dosya okunamadı. İlk Sözüm yedeği seçin.'); }
  if (!y || y.tur !== TUR || !Array.isArray(y.ogrenciler)) throw new Error('Bu dosya bir İlk Sözüm yedeği değil.');
  if (y.surum > 1) throw new Error('Bu yedek uygulamanın daha yeni bir sürümünden. Önce uygulamayı güncelleyin.');
  return y;
};

/** Bu cihazda aynı kimlikli öğrenci var mı? */
export const cihazdaVar = (id: string) => profilleriOku().some((p) => p.id === id);

export type YuklemeKipi = 'uzerine' | 'yeni' | 'atla';
const yeniKimlik = (() => { let n = 0; return () => `${Date.now()}${(n++).toString().padStart(2, '0')}`; })();
const kimlikDegistir = (anahtar: string, eski: string, yeni: string) =>
  anahtar.replace(new RegExp(`_${eski.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=_|$)`, 'g'), `_${yeni}`);

/** Yedeği bu cihaza yükler. kipler: öğrenci kimliği → üzerine yaz / yeni öğrenci olarak ekle / atla */
export const yedekYukle = async (y: YedekDosyasi, kipler: Record<string, YuklemeKipi>, oykuler: boolean): Promise<{ ogrenci: number; oyku: number }> => {
  const profiller = profilleriOku();
  let ogrenci = 0;
  for (const { profil, kayitlar } of y.ogrenciler) {
    const kip = kipler[profil.id] ?? (cihazdaVar(profil.id) ? 'atla' : 'uzerine');
    if (kip === 'atla') continue;
    const id = kip === 'yeni' ? yeniKimlik() : profil.id;
    if (kip === 'uzerine') ogrenciVerisiniSil(profil.id);
    for (const [k, v] of Object.entries(kayitlar)) localStorage.setItem(kip === 'yeni' ? kimlikDegistir(k, profil.id, id) : k, v);
    const p: Profile = { ...profil, id };
    const i = profiller.findIndex((x) => x.id === id);
    if (i >= 0) profiller[i] = p; else profiller.push(p);
    ogrenci++;
  }
  localStorage.setItem('profiles_v1', JSON.stringify(profiller));
  let oyku = 0;
  if (oykuler && y.kendiOykuler) {
    for (const o of y.kendiOykuler) {
      const kayit: KendiOyku = { id: o.id, ad: o.ad, emoji: o.emoji, t: o.t, sayfalar: await Promise.all(o.sayfalar.map(async (s) => ({ yazi: s.yazi, foto: await yaziBlob(s.foto), ...(s.ses ? { ses: await yaziBlob(s.ses) } : {}) }))) };
      await kendiOykuYaz(kayit); oyku++;
    }
  }
  return { ogrenci, oyku };
};
