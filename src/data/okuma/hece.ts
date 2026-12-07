// Okuma yöntemleri (Gökhan Hoca, 2026-12-07) için ortak hece araçları.
// Türkçe heceleme kuralı: iki ünlü arasındaki tek ünsüz sonraki heceye geçer (a-ta),
// iki ya da daha çok ünsüz varsa yalnız sonuncusu geçer (kal-kan, kont-rol). Yan yana iki ünlü ayrılır (sa-at).

export const UNLULER = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'];
const UNLU = new Set(UNLULER);

export const kucuk = (s: string) => s.toLocaleLowerCase('tr-TR');
export const buyuk = (s: string) => s.toLocaleUpperCase('tr-TR');
export const unluMu = (h: string) => UNLU.has(kucuk(h));
const harfMi = (h: string) => /[a-zçğıöşüâîû]/i.test(h) || /[ÇĞİÖŞÜ]/.test(h);

/** Tek kelimeyi hecelerine ayırır; büyük/küçük harf korunur. "Kalem" → ["Ka", "lem"] */
export const heceleme = (kelime: string): string[] => {
  const k = kucuk(kelime);
  const unluYerleri: number[] = [];
  for (let i = 0; i < k.length; i++) if (UNLU.has(k[i])) unluYerleri.push(i);
  if (unluYerleri.length <= 1) return [kelime];
  const kesimler: number[] = [];
  for (let n = 0; n < unluYerleri.length - 1; n++) {
    const a = unluYerleri[n], b = unluYerleri[n + 1];
    const arada = b - a - 1;
    kesimler.push(arada === 0 ? b : b - 1); // ünsüz yoksa ünlüden önce, varsa son ünsüzden önce
  }
  const heceler: string[] = [];
  let bas = 0;
  for (const c of kesimler) { heceler.push(kelime.slice(bas, c)); bas = c; }
  heceler.push(kelime.slice(bas));
  return heceler;
};

export interface MetinParcasi { yazi: string; hece: boolean; kelime: number }
/** Cümleyi parçalara böler: heceler (renklenecek) ve aradaki boşluk/noktalama. */
export const cumleParcala = (cumle: string): MetinParcasi[] => {
  const parcalar: MetinParcasi[] = [];
  const kelimeler = cumle.match(/[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]+|[^A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]+/g) || [];
  let no = 0;
  for (const p of kelimeler) {
    if (harfMi(p[0])) { for (const h of heceleme(p)) parcalar.push({ yazi: h, hece: true, kelime: no }); no++; }
    else parcalar.push({ yazi: p, hece: false, kelime: -1 });
  }
  return parcalar;
};

/** Metindeki harfler (küçük, yalnız harf) */
export const harfleri = (metin: string): string[] =>
  [...kucuk(metin).replace(/[^a-zçğıöşü]/g, '')];

/** Metin yalnız bilinen harflerle mi yazılmış? */
export const bilinenleMi = (metin: string, bilinen: Set<string>) => harfleri(metin).every((h) => bilinen.has(h));

/** Hece türü: açık (la), ters (al), kapalı (lal) */
export const heceTuru = (h: string): 'acik' | 'ters' | 'kapali' | 'tek' | 'diger' => {
  const k = kucuk(h);
  const d = [...k].map((x) => (UNLU.has(x) ? 'U' : 'S')).join('');
  return d === 'U' ? 'tek' : d === 'SU' ? 'acik' : d === 'US' ? 'ters' : d === 'SUS' ? 'kapali' : 'diger';
};
