// Rapor için öğrenci başına kayıtlar (Gökhan Hoca, 2026-11-14: "kaç defa ipucu kullanmış, kaç defa tek seferde
// tamamlamış, her konuda ilerleme"). Yalnız bu cihazda durur; sayaç sunucusuna gitmez. Rapor ekranı sonra bunları okuyacak.
const aktifProfil = (): string => { try { return JSON.parse(localStorage.getItem('activeProfileId_v1') || 'null') || 'misafir'; } catch { return 'misafir'; } };
const oku = <T,>(k: string, v: T): T => { try { const x = localStorage.getItem(k); return x ? (JSON.parse(x) as T) : v; } catch { return v; } };
const yaz = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok say */ } };

/** Bir soru oturumu: süre (sn), ilk denemede doğru, ipucuyla bulunan, yanlış dokunuş, ilk denemede yapılamayan sorular */
export interface Oturum { ad: string; id: string; t: number; sure: number; dogru: number; toplam: number; ipucu: number; yanlis: number; hatalar: string[] }
const OTURUM_SINIR = 400;
export const oturumAnahtar = (p: string) => `oturumlar_v1_${p}`;
export const oturumYaz = (o: Omit<Oturum, 't'>) => {
  const k = oturumAnahtar(aktifProfil());
  const l = oku<Oturum[]>(k, []);
  l.push({ ...o, hatalar: o.hatalar.slice(0, 10), t: Date.now() });
  yaz(k, l.slice(-OTURUM_SINIR));
};
export const oturumlariOku = (p: string) => oku<Oturum[]>(oturumAnahtar(p), []);

/** Bugün Nasılım?: çocuğun seçtiği duygu ve zamanı (son 100) */
export const duyguAnahtar = (p: string) => `duygu_gunluk_v1_${p}`;
export const duyguYaz = (d: string) => {
  const k = duyguAnahtar(aktifProfil());
  yaz(k, [...oku<{ t: number; d: string }[]>(k, []), { t: Date.now(), d }].slice(-100));
};
export const duygulariOku = (p: string = aktifProfil()) => oku<{ t: number; d: string }[]>(duyguAnahtar(p), []);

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
