// Rapor için öğrenci başına kayıtlar (Gökhan Hoca, 2026-11-14: "kaç defa ipucu kullanmış, kaç defa tek seferde
// tamamlamış, her konuda ilerleme"). Yalnız bu cihazda durur; sayaç sunucusuna gitmez. Rapor ekranı sonra bunları okuyacak.
import { kimliktenOge } from '../data/beceriMenu.ts';
import { sonCalismaYaz } from './sonCalisma.ts';
import { bittiIsaretle } from './ogretmenProgrami.ts';
export const aktifProfil = (): string => { try { return JSON.parse(localStorage.getItem('activeProfileId_v1') || 'null') || 'misafir'; } catch { return 'misafir'; } };
const oku = <T,>(k: string, v: T): T => { try { const x = localStorage.getItem(k); return x ? (JSON.parse(x) as T) : v; } catch { return v; } };
const yaz = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok say */ } };

/**
 * Bir oturum: süre (sn), ilk denemede doğru, ipucuyla bulunan, yanlış dokunuş, ilk denemede yapılamayan sorular.
 * Hoca 2026-12-05 (tek kayıt katmanı): hangi beceri/menü öğesi, program mı serbest mi, seviye, öğretmenin işaretlediği
 * yardım düzeyi, bitirildi mi. Eski kayıtlarda bu alanlar yok: okurken varsayılan verilir.
 * sayisiz: soru sayımı olmayan ekran (oyun, öykü, boyama); yalnız süre ve bitti bilgisi taşır.
 */
export type Kaynak = 'program' | 'serbest' | 'ogretmen';
export interface Oturum {
  ad: string; id: string; t: number; sure: number; dogru: number; toplam: number; ipucu: number; yanlis: number; hatalar: string[];
  beceri?: string; oge?: string; kaynak?: Kaynak; seviye?: number; yardim?: number; yardimAsama?: number[]; bitti?: boolean; sayisiz?: boolean; acilis?: number;
  // Veri türleri (Hoca 2026-12-07, "Yöntem ve Teknikler" 4.4): yanıt süresi, hata örüntüsü, konum alışkanlığı
  gecikme?: number;            // ilk dokunuşa kadar geçen ortalama süre (sn, ondalıklı)
  karisan?: [string, string][]; // [doğru, ilk seçilen yanlış] çiftleri (ör. ka ↔ ba)
  konum?: number[];            // her sorudaki ilk dokunuşun şık sırası (0'dan)
  sikSay?: number;             // şık sayısı (konum alışkanlığı için)
  ikinci?: number;             // ilk denemede yanlış ama ipucusuz bulunan soru sayısı
}
const OTURUM_SINIR = 1500;
export const oturumAnahtar = (p: string) => `oturumlar_v1_${p}`;
export const ozetAnahtar = (p: string) => `oturumOzet_v1_${p}`;

/** Sınırı aşan eski oturumlar haftalık özete katlanır (uzun dönem grafikleri için). Hafta: pazartesi 00:00 zaman damgası. */
export interface HaftaOzet { hafta: number; oge: string; beceri?: string; ad: string; n: number; sure: number; dogru: number; toplam: number; ipucu: number; yanlis: number; bitti: number }
export const haftaBasi = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
const katla = (p: string, eskiler: Oturum[]) => {
  const k = ozetAnahtar(p), ozet = oku<HaftaOzet[]>(k, []);
  for (const o of eskiler) {
    const hafta = haftaBasi(o.t), oge = o.oge || o.id;
    let s = ozet.find((x) => x.hafta === hafta && x.oge === oge);
    if (!s) { s = { hafta, oge, beceri: o.beceri, ad: o.ad, n: 0, sure: 0, dogru: 0, toplam: 0, ipucu: 0, yanlis: 0, bitti: 0 }; ozet.push(s); }
    s.n++; s.sure += o.sure; s.dogru += o.dogru; s.toplam += o.toplam; s.ipucu += o.ipucu; s.yanlis += o.yanlis; if (o.bitti !== false) s.bitti++;
  }
  yaz(k, ozet.slice(-3000));
};
export const ozetleriOku = (p: string) => oku<HaftaOzet[]>(ozetAnahtar(p), []);

const ekle = (p: string, o: Oturum) => {
  const k = oturumAnahtar(p);
  const l = oku<Oturum[]>(k, []);
  l.push(o);
  if (l.length > OTURUM_SINIR) { const fazla = l.length - OTURUM_SINIR + 200; katla(p, l.slice(0, fazla)); yaz(k, l.slice(fazla)); }
  else yaz(k, l);
};

// ---- Açık etkinlik (menüden açılan öğe) ----
// Menüden bir öğe açılınca etkinlikBasla; menüye (ana menü / beceri menüsü) dönülünce etkinlikKapat. Bu arada ayrıntılı kayıt
// (oturumYaz) yazılmadıysa kapanışta süreli kısa kayıt yazılır: böylece kayıt yazmayan oyun ve ekranlar da raporda görünür.
interface Acik { profil: string; beceri?: string; oge?: string; ad?: string; kaynak: Kaynak; bas: number; yazildi: boolean; bitti: boolean; asamalar: number[]; ipucu: number; programOge?: string }
let acik: Acik | null = null;
const KISA_ALT_SINIR = 10; // sn: yanlışlıkla açılıp hemen kapatılan sayılmaz

/** programOge: öğretmen programından açıldıysa o program öğesinin kimliği (bitince günlük durumda işaretlenir) */
export const etkinlikBasla = (b: { beceri?: string; oge?: string; ad?: string; kaynak?: Kaynak; programOge?: string }) => {
  etkinlikKapat();
  acik = { profil: aktifProfil(), beceri: b.beceri, oge: b.oge, ad: b.ad, kaynak: b.kaynak || 'serbest', bas: Date.now(), yazildi: false, bitti: false, asamalar: [], ipucu: 0, programOge: b.programOge };
  sonCalismaYaz(b.ad, { beceri: b.beceri, oge: b.oge });
  try { window.dispatchEvent(new CustomEvent(ETKINLIK_ACILDI)); } catch { /* yok say */ }
};
/** "Her aşamada" yardım kaydı: öğretmen etkinlik sırasında ✋ ile işaretler; kapanışta önerilen düzey en çok yardım olur */
export const asamaYardimEkle = (duzey: number) => { if (acik) acik.asamalar.push(duzey); };
/** Kayıt yazmayan oyunlar oturum sonunda çağırır (OyunSonu): kısa kayıt "bitti" olarak yazılır */
export const etkinlikBitti = () => { if (acik) acik.bitti = true; };
export const acikEtkinlik = (): Readonly<Acik> | null => acik;

/** Kapanınca dinleyenlere (yardım düzeyi penceresi) haber verilir: { acilis, ad, oge, yazildi } */
export const ETKINLIK_KAPANDI = 'etkinlik-kapandi';
export const ETKINLIK_ACILDI = 'etkinlik-acildi';
export interface KapanisBilgisi { profil: string; acilis: number; ad: string; oge?: string; sure: number; bitti: boolean; asamalar: number[]; ipucu: number }
export const etkinlikKapat = () => {
  const a = acik; acik = null;
  if (!a) return;
  const sure = Math.round((Date.now() - a.bas) / 1000);
  // Öğretmen programı: etkinlik bitirildiyse (ayrıntılı kayıt ya da oyun sonu) o günün programında işaretlenir
  if (a.programOge && (a.yazildi || a.bitti)) bittiIsaretle(a.profil, a.programOge);
  if (!a.yazildi && sure >= KISA_ALT_SINIR && a.oge) {
    ekle(a.profil, { ad: a.ad || a.oge, id: a.oge, t: Date.now(), sure, dogru: 0, toplam: 0, ipucu: 0, yanlis: 0, hatalar: [],
      beceri: a.beceri, oge: a.oge, kaynak: a.kaynak, bitti: a.bitti, sayisiz: true, acilis: a.bas });
  }
  if (a.yazildi || sure >= KISA_ALT_SINIR) {
    try { window.dispatchEvent(new CustomEvent<KapanisBilgisi>(ETKINLIK_KAPANDI, { detail: { profil: a.profil, acilis: a.bas, ad: a.ad || '', oge: a.oge, sure, bitti: a.yazildi || a.bitti, asamalar: a.asamalar, ipucu: a.ipucu } })); } catch { /* yok say */ }
  }
};

/** Ayrıntılı kayıt (soru sayımlı). Açık etkinlik varsa beceri/öğe/kaynak ondan gelir; yoksa kimlikten bulunur. */
export const oturumYaz = (o: Omit<Oturum, 't'>) => {
  const p = aktifProfil();
  const a = acik && acik.profil === p ? acik : null;
  if (a) { a.yazildi = true; a.ipucu += o.ipucu + o.yanlis; }
  ekle(p, {
    ...o, hatalar: o.hatalar.slice(0, 10), karisan: o.karisan?.slice(0, 20), konum: o.konum?.slice(0, 40), t: Date.now(),
    beceri: o.beceri ?? a?.beceri, oge: o.oge ?? a?.oge ?? kimliktenOge(o.id), kaynak: o.kaynak ?? a?.kaynak ?? 'serbest',
    bitti: o.bitti ?? true, acilis: a?.bas,
  });
};
export const oturumlariOku = (p: string) => oku<Oturum[]>(oturumAnahtar(p), []);

/** Öğretmenin işaretlediği yardım düzeyi (0 bağımsız … 4 fiziksel): o açılışın bütün kayıtlarına yazılır */
export const yardimYaz = (p: string, acilis: number, duzey: number, asamalar?: number[]) => {
  const k = oturumAnahtar(p), l = oku<Oturum[]>(k, []);
  let degisti = false;
  for (const o of l) if (o.acilis === acilis) { o.yardim = duzey; if (asamalar?.length) o.yardimAsama = asamalar.slice(0, 30); degisti = true; }
  if (degisti) yaz(k, l);
};

/** Menü öğesi durumu (beceri menüsündeki rozetler): son çalışma zamanı ve en az bir kez bitirildi mi */
export const ogeDurumlari = (p: string): Map<string, { son: number; bitti: boolean }> => {
  const m = new Map<string, { son: number; bitti: boolean }>();
  const isle = (oge: string | undefined, t: number, bitti: boolean) => {
    if (!oge) return;
    const d = m.get(oge) || { son: 0, bitti: false };
    m.set(oge, { son: Math.max(d.son, t), bitti: d.bitti || bitti });
  };
  for (const s of ozetleriOku(p)) isle(s.oge, s.hafta, s.bitti > 0);
  for (const o of oturumlariOku(p)) isle(o.oge || kimliktenOge(o.id), o.t, o.bitti !== false);
  return m;
};

/** Bugün Nasılım?: çocuğun seçtiği duygu ve zamanı (son 100) */
export const duyguAnahtar = (p: string) => `duygu_gunluk_v1_${p}`;
export const duyguYaz = (d: string) => {
  const k = duyguAnahtar(aktifProfil());
  yaz(k, [...oku<{ t: number; d: string }[]>(k, []), { t: Date.now(), d }].slice(-100));
};
export const duygulariOku = (p: string = aktifProfil()) => oku<{ t: number; d: string; s?: string }[]>(duyguAnahtar(p), []);
/** Bugün Nasılım?'da duygudan sonra seçilen strateji (nefes, sarıl…): son kayda eklenir (Gökhan Hoca 2026-12-05) */
export const duyguStratejiYaz = (s: string) => {
  const k = duyguAnahtar(aktifProfil());
  const l = oku<{ t: number; d: string; s?: string }[]>(k, []);
  if (l.length) { l[l.length - 1] = { ...l[l.length - 1], s }; yaz(k, l); }
};

/** İfade Tahtası: hangi kart kaç kez, ilk ne zaman kullanıldı; cümle kaç karttan oluştu */
export interface IfadeKullanim { kartlar: Record<string, number>; ilk: Record<string, number>; cumle: Record<string, number> }
export const ifadeAnahtar = (p: string) => `ifade_kullanim_v1_${p}`;
export const ifadeKartSay = (metin: string) => {
  const k = ifadeAnahtar(aktifProfil()), m = metin.toLocaleLowerCase('tr-TR');
  const d = oku<IfadeKullanim>(k, { kartlar: {}, ilk: {}, cumle: {} });
  d.kartlar[m] = (d.kartlar[m] || 0) + 1;
  if (!d.ilk[m]) d.ilk[m] = Date.now();
  yaz(k, d);
};
export const ifadeCumleSay = (kartSayisi: number) => {
  if (kartSayisi < 1) return;
  const k = ifadeAnahtar(aktifProfil()), anahtar = kartSayisi >= 3 ? '3+' : String(kartSayisi);
  const d = oku<IfadeKullanim>(k, { kartlar: {}, ilk: {}, cumle: {} });
  d.cumle[anahtar] = (d.cumle[anahtar] || 0) + 1;
  yaz(k, d);
};

/**
 * Sıklık kaydı (Hoca 2026-12-07, veri türleri: "davranışın kaç kez olduğu, öğretmen girişi"): öğretmen davranışları kendisi adlandırır,
 * gün içinde + ile sayar. Öğrenci başına; yalnız bu cihazda. Kayıt: { d: davranış, t: zaman } (son 2000).
 */
export interface SiklikVeri { davranislar: string[]; kayit: { d: string; t: number }[] }
export const SIKLIK_ORNEK = ['İstekte bulundu', 'Yardım istedi', 'Mola istedi', 'Selam verdi'];
export const siklikAnahtar = (p: string) => `siklik_v1_${p}`;
export const siklikOku = (p: string): SiklikVeri => oku<SiklikVeri>(siklikAnahtar(p), { davranislar: SIKLIK_ORNEK, kayit: [] });
export const siklikYaz = (p: string, v: SiklikVeri) => yaz(siklikAnahtar(p), { davranislar: v.davranislar.slice(0, 12), kayit: v.kayit.slice(-2000) });
