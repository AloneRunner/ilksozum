// Okuma yöntemleri (Gökhan Hoca, 2026-12-07): ELAKİN ve ANETİL ders listeleri.
// Sıra ve sayfa türleri kitaplardan (1. Sınıf Hece Kitabım; MEB ÖGES Hece Okuma), içerik bizim.
// Hoca kararları: ELAKİN son grup h ğ v f j; anlamsız hece/kelime yok; süre ya da doğruluk ölçütü yok.
import { UNLULER, kucuk, heceleme, heceTuru, bilinenleMi, harfleri } from './hece.ts';
import { KELIMELER, ISIMLER } from './kelimeler.ts';
import { ELAKIN_CUMLE, ELAKIN_TEKRAR, ANETIL_EK } from './cumleler.ts';

export type OkumaAdim =
  | { tur: 'tanis'; harfler: string[] }
  | { tur: 'birlestir'; ciftler: [string, string][] }
  | { tur: 'tablo'; satirlar: string[][]; baslik: string }
  | { tur: 'kapali'; ornekler: [string, string][] }
  | { tur: 'kelime'; kelimeler: string[]; isimler: string[] }
  | { tur: 'merdiven'; basamaklar: string[][] }
  | { tur: 'farkli'; setler: string[][] }
  | { tur: 'cumle'; cumleler: string[] }
  | { tur: 'piramit'; satirlar: string[] }
  | { tur: 'metin'; satirlar: string[] }
  | { tur: 'say'; hedef: string; ogeler: string[] }
  | { tur: 'boya'; ogeler: string[]; baslik: string }
  | { tur: 'labirent'; ogeler: string[]; tohum: number } // yol boyunca oku (ANETİL kitabındaki labirent)
  | { tur: 'cark'; ogeler: string[] } // çarkı çevir, çıkan heceyi oku
  | { tur: 'yaz'; metin: string };

export interface OkumaDersi {
  id: string;
  no: number;
  grup: number;
  baslik: string; // haritada büyük yazı ("L l", "Açık heceler")
  alt: string;
  yeni: string[]; // kırmızı gösterilecek yeni harfler
  tekrar?: boolean;
  adimlar: OkumaAdim[];
}

export interface OkumaYontemi {
  id: 'elakin' | 'anetil';
  ad: string;
  emoji: string;
  aciklama: string;
  renk: [string, string]; // hecelerin sırayla rengi
  gruplar: string[];
  dersler: OkumaDersi[];
}

const UNLU = new Set(UNLULER);
const tekil = <T,>(l: T[]) => [...new Set(l)];
const karistirSabit = <T,>(l: T[], tohum: number): T[] => {
  // her açılışta aynı sırayı vermek için basit belirlenimli karıştırma
  const a = [...l]; let s = tohum || 1;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const BANKA = tekil(KELIMELER.map(kucuk));
const kelimeSec = (bilinen: Set<string>, yeni: string[], en = 18) =>
  BANKA.filter((k) => bilinenleMi(k, bilinen) && yeni.some((h) => k.includes(h))).slice(0, en);
const isimSec = (bilinen: Set<string>, yeni: string[], en = 6) =>
  tekil(ISIMLER).filter((k) => bilinenleMi(k, bilinen) && yeni.some((h) => kucuk(k).includes(h))).slice(0, en);

/** Gerçek kelimelerden alınan kapalı heceler (anlamsız hece yok): [açık kısım, son ünsüz] */
const kapaliHeceler = (kelimeler: string[], yeni: string[], en = 6): [string, string][] => {
  const l: string[] = [];
  for (const k of kelimeler) for (const h of heceleme(k)) if (heceTuru(h) === 'kapali' && yeni.some((y) => h.includes(y))) l.push(h);
  return tekil(l).slice(0, en).map((h) => [h.slice(0, -1), h.slice(-1)]);
};

/** Yeni harf ünsüzse bilinen ünlülerle; ünlüyse bilinen ünsüzlerle iki yönlü birleştirme */
const ciftler = (yeni: string[], bilinen: Set<string>): [string, string][] => {
  const l: [string, string][] = [];
  for (const y of yeni) {
    const karsi = [...bilinen].filter((h) => UNLU.has(h) !== UNLU.has(y));
    for (const k of karsi.slice(0, 4)) {
      const [u, s] = UNLU.has(y) ? [y, k] : [k, y];
      l.push([u, s], [s, u]); // e + l → el, l + e → le
    }
  }
  // tek ders hem ünlü hem ünsüz tanıtıyorsa (e + l) aynı çift iki kez gelebilir
  return tekil(l.map((c) => c.join('|'))).map((c) => c.split('|') as [string, string]).slice(0, 8);
};

/** Boş merdiven/benzer kelime adımlarını atar */
const bosDegil = (a: OkumaAdim) => !(a.tur === 'merdiven' && !a.basamaklar.length) && !(a.tur === 'farkli' && !a.setler.length);

const unluSirasi = (bilinen: Set<string>) => UNLULER.filter((u) => bilinen.has(u));
const unsuzler = (bilinen: Set<string>, sira: string[]) => sira.filter((h) => bilinen.has(h) && !UNLU.has(h));

/** Uzun satırı en çok n hücrelik satırlara böler */
const parcala = (l: string[], n: number) => { const r: string[][] = []; for (let i = 0; i < l.length; i += n) r.push(l.slice(i, i + n)); return r; };

// Gerçek kelimelerde geçen heceler: tabloya yalnız bunlar girer (Hoca: anlamsız hece okutulmasın; ğa, ıb, üg yok)
const GERCEK_HECE = new Set([...BANKA, ...ISIMLER.map(kucuk)].flatMap((k) => heceleme(k)));
const gercekMi = (h: string, ters: boolean) => {
  for (const g of GERCEK_HECE) if (g === h || (ters ? g.endsWith(h) : g.startsWith(h))) return true;
  return false;
};
const gercekSatir = (l: string[], ters: boolean) => l.filter((h) => gercekMi(h, ters));

/** Hece tablosu: satır = ünsüz, sütun = ünlü. ters=true ise ünlü + ünsüz (al, el…). Gerçekte olmayan heceler çıkar. */
const tablo = (satirHarfleri: string[], unluler: string[], ters = false) =>
  satirHarfleri.map((s) => gercekSatir(unluler.map((u) => (ters ? u + s : s + u)), ters)).filter((r) => r.length);

// ---------------------------------------------------------------- ELAKİN
export const ELAKIN_SIRA = ['e', 'l', 'a', 'k', 'i', 'n', 'o', 'm', 'u', 't', 'ü', 'y', 'ö', 'r', 'ı', 'd', 's', 'b', 'z', 'ç', 'g', 'ş', 'c', 'p', 'h', 'ğ', 'v', 'f', 'j'];
const ELAKIN_DERSLER: { yeni: string[]; anahtar: string; grup: number }[] = [
  ['el', 1], ['a', 1], ['k', 1], ['i', 1], ['n', 1],
  ['o', 2], ['m', 2], ['u', 2], ['t', 2], ['ü', 2], ['y', 2],
  ['ö', 3], ['r', 3], ['ı', 3], ['d', 3], ['s', 3], ['b', 3],
  ['z', 4], ['ç', 4], ['g', 4], ['ş', 4], ['c', 4], ['p', 4],
  ['h', 5], ['ğ', 5], ['v', 5], ['f', 5], ['j', 5],
].map(([a, g]) => ({ anahtar: a as string, yeni: a === 'el' ? ['e', 'l'] : [a as string], grup: g as number }));

const harfBaslik = (yeni: string[]) => yeni.map((h) => `${h.toLocaleUpperCase('tr-TR')} ${h}`).join(' · ');

const grupTekrarDersi = (yontem: string, grup: number, no: number, bilinen: Set<string>, t: { piramit: string[]; merdiven: string[][]; farkli: string[][]; metin: string[] }, grupHarfleri: string[]): OkumaDersi => {
  const uygun = (l: string[]) => l.every((x) => bilinenleMi(x, bilinen));
  const kelimeler = BANKA.filter((k) => bilinenleMi(k, bilinen) && grupHarfleri.some((h) => k.includes(h)));
  return {
    id: `${yontem}-t${grup}`, no, grup, baslik: 'Tekrar', alt: `${grup}. grup tekrarı`, yeni: [], tekrar: true,
    adimlar: ([
      { tur: 'merdiven', basamaklar: t.merdiven.filter(uygun) },
      { tur: 'farkli', setler: t.farkli.filter(uygun) },
      { tur: 'piramit', satirlar: t.piramit },
      { tur: 'metin', satirlar: t.metin },
      { tur: 'labirent', ogeler: karistirSabit(kelimeler, grup * 11), tohum: grup * 3 },
      { tur: 'boya', baslik: 'Oku ve boya', ogeler: karistirSabit(kelimeler, grup * 7).slice(0, 16) },
    ] satisfies OkumaAdim[] as OkumaAdim[]).filter(bosDegil),
  };
};

const elakinDersleri = (): OkumaDersi[] => {
  const dersler: OkumaDersi[] = [];
  const bilinen = new Set<string>();
  let no = 0;
  ELAKIN_DERSLER.forEach((d, i) => {
    d.yeni.forEach((h) => bilinen.add(h));
    const b = new Set(bilinen);
    const unluler = unluSirasi(b);
    const sessizler = unsuzler(b, ELAKIN_SIRA);
    const kelimeler = kelimeSec(b, d.yeni);
    const kapali = kapaliHeceler(BANKA.filter((k) => bilinenleMi(k, b)), d.yeni);
    // Kitaptaki gibi iki yönlü tablo: yeni ünsüz × bilinen ünlüler ya da bilinen ünsüzler × yeni ünlü
    const unluDersi = d.yeni.length === 1 && UNLU.has(d.yeni[0]);
    const tabloAcik = !sessizler.length ? [] : unluDersi
      ? parcala(gercekSatir(sessizler.map((s) => s + d.yeni[0]), false), 7)
      : tablo(d.yeni.filter((h) => !UNLU.has(h)), unluler);
    const tabloTers = !sessizler.length ? [] : unluDersi
      ? parcala(gercekSatir(sessizler.map((s) => d.yeni[0] + s), true), 7)
      : tablo(d.yeni.filter((h) => !UNLU.has(h)), unluler, true);
    const acikHeceler = tabloAcik.flat().filter((h) => d.yeni.some((y) => h.includes(y)));
    const hedef = acikHeceler[0];
    const adimlar: OkumaAdim[] = [
      { tur: 'tanis', harfler: d.yeni },
      { tur: 'birlestir', ciftler: ciftler(d.yeni, b) },
    ];
    if (tabloAcik.length) adimlar.push({ tur: 'tablo', baslik: 'Hece tablosu', satirlar: [...tabloAcik, ...tabloTers] });
    const carkHeceleri = tekil([...tabloAcik.flat(), ...tabloTers.flat()]);
    if (carkHeceleri.length >= 4) adimlar.push({ tur: 'cark', ogeler: karistirSabit(carkHeceleri, i + 80).slice(0, 8) });
    if (kapali.length) adimlar.push({ tur: 'kapali', ornekler: kapali });
    if (kelimeler.length) adimlar.push({ tur: 'kelime', kelimeler, isimler: isimSec(b, d.yeni) });
    const cumleler = ELAKIN_CUMLE[d.anahtar] || [];
    if (cumleler.length) adimlar.push({ tur: 'cumle', cumleler });
    if (hedef) {
      const havuz = tekil([...tabloAcik.flat(), ...tabloTers.flat()]);
      adimlar.push({ tur: 'say', hedef, ogeler: sayTablosu(hedef, havuz, i + 3) });
    }
    adimlar.push({ tur: 'yaz', metin: d.yeni.join('') === 'el' ? 'el' : d.yeni[0] });
    dersler.push({ id: `elakin-${d.anahtar}`, no: ++no, grup: d.grup, baslik: harfBaslik(d.yeni), alt: kelimeler.slice(0, 3).join(', '), yeni: d.yeni, adimlar });
    const sonraki = ELAKIN_DERSLER[i + 1];
    if (!sonraki || sonraki.grup !== d.grup) {
      const grupHarfleri = ELAKIN_DERSLER.filter((x) => x.grup === d.grup).flatMap((x) => x.yeni);
      dersler.push(grupTekrarDersi('elakin', d.grup, ++no, new Set(b), ELAKIN_TEKRAR[d.grup], grupHarfleri));
    }
  });
  return dersler;
};

/** "Kaç tane na var?" tablosu: hedef 4 kez, kalan benzer hecelerle (en az 12 hücre) */
const sayTablosu = (hedef: string, havuz: string[], tohum: number) => {
  const diger = havuz.filter((h) => h !== hedef);
  const l = [hedef, hedef, hedef, hedef];
  let i = 0;
  while (l.length < 12 && diger.length) l.push(diger[i++ % diger.length]);
  return karistirSabit(l, tohum);
};

// ---------------------------------------------------------------- ANETİL
/** Hepsi bilinen harflerle yazılmış ve en az biri grubun harfini içeren kelime dizileri */
const yeniIcerenler = (l: string[][], b: Set<string>, harfler: string[]) =>
  l.filter((s) => s.every((x) => bilinenleMi(x, b)) && s.some((x) => harfler.some((h) => x.includes(h))));

/** Grubun her yeni ünsüzü bir ünlüyle, her yeni ünlüsü eski bir ünsüzle birleşir; yalnız gerçek heceler (en çok 6 çift) */
const grupCiftleri = (grupSessiz: string[], harfler: string[], tumSessiz: string[], unluler: string[], ters: boolean): [string, string][] => {
  const hece = (s: string, u: string) => (ters ? u + s : s + u);
  const l: [string, string][] = [];
  grupSessiz.forEach((s, i) => {
    const u = [...unluler.slice(i % unluler.length), ...unluler].find((x) => gercekMi(hece(s, x), ters));
    if (u) l.push([s, u]);
  });
  harfler.filter((h) => UNLU.has(h)).forEach((u, i) => {
    const s = [...tumSessiz.slice(i % tumSessiz.length), ...tumSessiz].find((x) => gercekMi(hece(x, u), ters) && !l.some(([a, b]) => a === x && b === u));
    if (s) l.push([s, u]);
  });
  return l.slice(0, 6).map(([s, u]) => (ters ? [u, s] : [s, u]));
};

const ANETIL_GRUPLAR = ['anetil', 'okurım', 'üsöydz', 'çbgcş', 'phvğfj'];
const ANETIL_SIRA = ANETIL_GRUPLAR.join('').split('');

const anetilDersleri = (): OkumaDersi[] => {
  const dersler: OkumaDersi[] = [];
  const bilinen = new Set<string>();
  let no = 0;
  ANETIL_GRUPLAR.forEach((g, gi) => {
    const grup = gi + 1;
    const harfler = g.split('');
    harfler.forEach((h) => bilinen.add(h));
    const b = new Set(bilinen);
    const unluler = unluSirasi(b);
    const grupSessiz = harfler.filter((h) => !UNLU.has(h));
    const tumSessiz = unsuzler(b, ANETIL_SIRA);
    const ad = g.toLocaleUpperCase('tr-TR');
    // yeni ünlü geldiyse eski ünsüzler de yeni ünlüyle okunur; yoksa yalnız yeni ünsüzler
    const yeniUnlu = harfler.some((h) => UNLU.has(h)) && grup > 1;
    const satirlar = yeniUnlu ? tumSessiz : grupSessiz;
    const acik = tablo(satirlar, unluler);
    const ters = tablo(satirlar, unluler, true);
    const grupKelime = BANKA.filter((k) => bilinenleMi(k, b) && harfler.some((h) => k.includes(h)));
    const kapali = kapaliHeceler(BANKA.filter((k) => bilinenleMi(k, b)), harfler, 10);
    const kapaliTablo: string[][] = [];
    const kh = kapali.map(([a, s]) => a + s);
    for (let i = 0; i < kh.length; i += 4) kapaliTablo.push(kh.slice(i, i + 4));
    const ek = ANETIL_EK[grup];
    const tumCumle = tekil([...ek.cumle, ...Object.values(ELAKIN_CUMLE).flat()])
      .filter((c) => bilinenleMi(c, b) && harfler.some((h) => harfleri(c).includes(h))).slice(0, 8);
    const alan = () => ({ grup, yeni: harfler });

    dersler.push({ id: `anetil-${grup}-harf`, no: ++no, ...alan(), baslik: ad, alt: 'Harfler ve sesler',
      adimlar: [{ tur: 'tanis', harfler }, { tur: 'birlestir', ciftler: ciftler(harfler.filter((h) => !UNLU.has(h)).slice(0, 2).concat(harfler.filter((h) => UNLU.has(h)).slice(0, 1)), b) }, { tur: 'yaz', metin: harfler[0] }] });
    dersler.push({ id: `anetil-${grup}-acik`, no: ++no, ...alan(), baslik: 'Açık heceler', alt: acik.map((r) => r[0]).slice(0, 4).join(', ') + '…',
      adimlar: [
        { tur: 'birlestir', ciftler: grupCiftleri(grupSessiz, harfler, tumSessiz, unluler, false) },
        { tur: 'tablo', baslik: 'Açık heceler', satirlar: acik },
        { tur: 'labirent', ogeler: karistirSabit(acik.flat(), grup + 40), tohum: grup },
        { tur: 'cark', ogeler: karistirSabit(acik.flat(), grup + 50).slice(0, 8) },
        { tur: 'say', hedef: acik[0][0], ogeler: sayTablosu(acik[0][0], acik.flat(), grup) },
        { tur: 'boya', baslik: 'Oku ve boya', ogeler: karistirSabit(acik.flat(), grup + 10).slice(0, 16) },
      ] });
    dersler.push({ id: `anetil-${grup}-ters`, no: ++no, ...alan(), baslik: 'Ters heceler', alt: ters.map((r) => r[0]).slice(0, 4).join(', ') + '…',
      adimlar: [
        { tur: 'birlestir', ciftler: grupCiftleri(grupSessiz, harfler, tumSessiz, unluler, true) },
        { tur: 'tablo', baslik: 'Ters heceler', satirlar: ters },
        { tur: 'labirent', ogeler: karistirSabit(ters.flat(), grup + 60), tohum: grup + 5 },
        { tur: 'say', hedef: ters[0][0], ogeler: sayTablosu(ters[0][0], ters.flat(), grup + 1) },
        { tur: 'boya', baslik: 'Oku ve boya', ogeler: karistirSabit([...acik.flat(), ...ters.flat()], grup + 20).slice(0, 16) },
      ] });
    if (kapali.length) dersler.push({ id: `anetil-${grup}-kapali`, no: ++no, ...alan(), baslik: 'Kapalı heceler', alt: kh.slice(0, 3).join(', ') + '…',
      adimlar: [
        { tur: 'kapali', ornekler: kapali.slice(0, 6) },
        { tur: 'tablo', baslik: 'Kapalı heceler', satirlar: kapaliTablo },
        { tur: 'cark', ogeler: karistirSabit(kh, grup + 70).slice(0, 8) },
        { tur: 'say', hedef: kh[0], ogeler: sayTablosu(kh[0], kh, grup + 2) },
      ] });
    dersler.push({ id: `anetil-${grup}-kelime`, no: ++no, ...alan(), baslik: 'Kelimeler', alt: grupKelime.slice(0, 3).join(', '),
      adimlar: ([
        { tur: 'kelime', kelimeler: grupKelime.slice(0, 20), isimler: isimSec(b, harfler, 8) },
        { tur: 'merdiven', basamaklar: yeniIcerenler(Object.values(ELAKIN_TEKRAR).flatMap((t) => t.merdiven), b, harfler).slice(0, 3) },
        { tur: 'farkli', setler: yeniIcerenler(Object.values(ELAKIN_TEKRAR).flatMap((t) => t.farkli), b, harfler).slice(0, 5) },
        { tur: 'boya', baslik: 'Oku ve boya', ogeler: karistirSabit(grupKelime, grup + 30).slice(0, 16) },
      ] satisfies OkumaAdim[] as OkumaAdim[]).filter(bosDegil) });
    dersler.push({ id: `anetil-${grup}-cumle`, no: ++no, ...alan(), baslik: 'Cümle ve metin', alt: tumCumle[0] || '',
      adimlar: [
        { tur: 'cumle', cumleler: tumCumle },
        { tur: 'piramit', satirlar: ek.piramit },
        { tur: 'metin', satirlar: ek.metin },
      ] });
  });
  return dersler;
};

let onbellek: Record<string, OkumaYontemi> | null = null;
export const okumaYontemleri = (): Record<string, OkumaYontemi> => {
  if (onbellek) return onbellek;
  onbellek = {
    elakin: {
      id: 'elakin', ad: 'ELAKİN', emoji: '📘', renk: ['#0f172a', '#ea580c'],
      aciklama: 'Harf harf: e-l, a, k, i, n… Her harfte birleştirme, hece tablosu, kelime ve cümle.',
      gruplar: ['E L A K İ N', 'O M U T Ü Y', 'Ö R I D S B', 'Z Ç G Ş C P', 'H Ğ V F J'],
      dersler: elakinDersleri(),
    },
    anetil: {
      id: 'anetil', ad: 'ANETİL', emoji: '📙', renk: ['#0f172a', '#2563eb'],
      aciklama: 'Grup grup: açık hece (la), ters hece (al), kapalı hece (lal); sonra kelime, cümle ve metin.',
      gruplar: ANETIL_GRUPLAR.map((g) => g.toLocaleUpperCase('tr-TR').split('').join(' ')),
      dersler: anetilDersleri(),
    },
  };
  return onbellek;
};
