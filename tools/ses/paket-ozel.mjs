// Özel eğitim etkinliklerinin seslendirilecek cümleleri → tools/ses/paketler/ozel-egitim.json
// Çalıştır (proje kökünde): node --experimental-strip-types tools/ses/paket-ozel.mjs
// Sonra: tools/ses/uret-ses.mjs tools/ses/paketler/ozel-egitim.json (ElevenLabs, Kaan onayıyla)
import fs from 'fs';
const V = await import(new URL('../../src/components/ozel/ozelVeri.ts', import.meta.url).href);

const metinler = [
  'Bir öykü seç.', 'Öykü bitti. Aferin!', 'Ne yapalım? Birini seç.', 'Aferin! Hepsini yaptın.',
  'Kartları sırayla diz. Önce hangisi?', 'Aferin! Sıraladın.', 'Kedi nerede? Bul ve dokun.', 'Resme dokun, dinle.',
  'Tebrikler, oyunu bitirdin!',
];
for (const o of V.OYKULER) for (const s of o.sayfalar) metinler.push(s.yazi);
for (const r of V.RUTINLER) for (const a of r.adimlar) metinler.push(a.soz);
for (const d of V.DURUMLAR) { metinler.push(`${d.durum} Nasıl hisseder?`, d.dogru); }
for (const g of V.ZAMIR_GRUPLARI) for (const z of g) { metinler.push(z.soz, `Evet! ${z.soz}`, V.zamirSoru(z)); }
for (const m of V.MEVSIMLER) { metinler.push(m.ad, `Hangisi ${m.ad.toLocaleLowerCase('tr-TR')}?`, m.agacSoz, m.cocukSoz, `Evet! ${m.agacSoz}`, `Evet! ${m.cocukSoz}`); }
for (const k of V.KEDILER) metinler.push(`Buldun! ${k.yer}`);
for (const h of Object.keys(V.YAKALA_HEDEFLER)) metinler.push(V.yakalaCumle(h));
// Sesin Yeri ve İşlevsel Okuma (sözcüklerin kendisi ve "Evet, bu elma." zaten kayıtlı)
metinler.push('Bir ses seç.', V.OKUMA_SORU, V.YAZI_SORU);
for (const h of V.SES_HARFLERI) metinler.push(V.sesinYeriSoru(h));
for (const y of Object.keys(V.YERLER)) metinler.push(V.sesinYeriDogru(y));
// Ne yapıyor?, Yönerge takibi, Dinle-bul, Toplama, Günler ve aylar
for (const e of V.EYLEMLER) metinler.push(e.soz, e.soru, e.dogru);
for (const [k, y] of V.YONERGE_NESNELER) metinler.push(V.dokunCumle(y), V.onceCumle(y), V.sonraCumle(y), `Evet, bu ${k}.`);
for (const s of V.DINLE_SESLER) metinler.push(V.dinleSoru(s), `Evet, bu ${s.kelime}.`);
metinler.push(V.TOPLAMA_SORU);
// Matematik ekleri, Ritim Taklit, Nefes Al, Bugün Nasılım? (2026-11-29)
metinler.push(V.CIKARMA_SORU, V.KAC_TANE_SORU, V.BUYUK_SORU, V.EN_BUYUK_SORU, ...Object.values(V.RITIM), ...Object.values(V.NEFES), V.NASILIM_SORU);
for (let n = 1; n <= 10; n++) metinler.push(V.cikarmaDogru(n), V.kacTaneDogru(n), V.taneBulSoru(n), V.taneBulDogru(n), V.buyukDogru(n), V.enBuyukDogru(n));
for (const d of V.NASILIM) metinler.push(d.soz, d.cevap);
for (let n = 2; n <= 10; n++) metinler.push(V.toplamaDogru(n));
V.GUNLER.forEach((g, i) => metinler.push(`${g}.`, V.gunSoru(i), V.evetAd(g), V.bugunCumle(i)));
V.AYLAR.forEach((a, i) => metinler.push(`${a}.`, V.aySoru(i), V.evetAd(a), V.buAyCumle(i)));
// Renk Öğren: Tanı'da "Kırmızı araba." (soru, evet ve hayır cümleleri Renkler'den kayıtlı)
const RG = await import(new URL('../../src/data/renkGorselleri.ts', import.meta.url).href);
for (const n of RG.NESNELER) for (const r of RG.RENKLER) metinler.push(RG.renkliAdCumle(n, r), RG.renkSoru(n, r), RG.renkDogru(n, r));
// Rengi Ne? Tanı: "Muz sarı." (veri dosyası enum içe aktardığı için düz metin olarak okunur)
const RT = fs.readFileSync(new URL('../../src/services/database/activities/yeni/renkTanimaData.ts', import.meta.url), 'utf8');
for (const [, kelime, renk] of RT.matchAll(/\['\/images\/\d+\.webp', '([^']+)', '([^']+)'/g)) metinler.push(`${kelime.charAt(0).toLocaleUpperCase('tr-TR')}${kelime.slice(1)} ${renk}.`);
// Büyük / Küçük çalışması
const BK = await import(new URL('../../src/data/buyukKucuk.ts', import.meta.url).href);
for (const [k] of BK.BK_NESNELER) for (const b of [true, false]) metinler.push(BK.bkSoru(k, b), BK.bkDogru(k, b));
// Geniş / Dar: Tanı animasyonu ve sorular
metinler.push('Top geniş kapıdan geçti. Dar kapıdan geçemedi.');
for (const n of ['kapı', 'pencere', 'kaydırak', 'merdiven', 'tünel', 'yol', 'köprü']) for (const k of ['geniş', 'dar']) metinler.push(`Hangi ${n} ${k}?`, `Evet! Bu ${n} ${k}.`);
// Derin / Sığ
metinler.push('Top derin kapta kayboldu. Sığ kapta görünüyor.');
for (const n of ['tabak', 'tencere', 'leğen', 'fırın kabı', 'kase', 'kova', 'kutu']) for (const k of ['derin', 'sığ']) metinler.push(`Hangi ${n} ${k}?`, `Evet! Bu ${n} ${k}.`);
// Üstünde / Altında
const UA = await import(new URL('../../src/data/ustAlt.ts', import.meta.url).href);
for (const s of UA.UST_ALT_SETLER) for (const u of [true, false]) metinler.push(UA.ustAltSoru(s, u), UA.ustAltDogru(s, u));
// Yukarıda / Aşağıda
const YA = await import(new URL('../../src/data/yukariAsagi.ts', import.meta.url).href);
for (const s of YA.YUKARI_SETLER) for (const u of [true, false]) metinler.push(YA.yukariSoru(s, u), YA.yukariDogru(s, u));
// Önünde / Arkasında
const OA = await import(new URL('../../src/data/onArka.ts', import.meta.url).href);
for (const s of OA.ON_ARKA_SETLER) for (const u of [true, false]) metinler.push(OA.onArkaSoru(s, u), OA.onArkaDogru(s, u));
// Yüksek / Alçak, Ters / Düz, İlk / Son
const YK = await import(new URL('../../src/data/yuksekAlcak.ts', import.meta.url).href);
for (const [, ad] of YK.YK_NESNELER) for (const u of [true, false]) metinler.push(YK.ykSoru(ad, u), YK.ykDogru(ad, u));
const TD = await import(new URL('../../src/data/tersDuz.ts', import.meta.url).href);
for (const s of TD.TERS_DUZ_SETLER) for (const u of [true, false]) metinler.push(TD.tdSoru(s, u), TD.tdDogru(s, u));
const IS = await import(new URL('../../src/data/ilkSon.ts', import.meta.url).href);
for (const k of ['ilk', 'son', 'ortada']) metinler.push(IS.isSoru(k), IS.isDogru(k));
for (const s of TD.ICI_DISI_SETLER) metinler.push(s.soru, s.dogru);
// Gökhan Hoca 2026-11-09: Islak/Kuru, Sıcak/Soğuk, Kırışık/Düz, Gürültülü/Sessiz, Acı/Tatlı (bekleyen çiftlerin sesi de)
const CK = await import(new URL('../../src/data/ciftKavramlar.ts', import.meta.url).href);
for (const l of [CK.ISLAK_KURU, CK.SICAK_SOGUK, CK.HAVA_SICAK_SOGUK, CK.KIRISIK_DUZ, CK.GURULTULU_SESSIZ])
  for (const s of l) for (const y of [s.a, s.b]) metinler.push(y.soru, y.dogru, CK.taniSoz(y.dogru));
metinler.push(CK.SES_SORU);
for (const o of CK.ORGANLAR) { metinler.push(o.goster, o.bu, o.eylem, o.cumle, CK.taniSoz(o.bu), CK.taniSoz(o.cumle)); if (o.nesneSoru) metinler.push(o.nesneSoru); }
for (const s of CK.ARASINDA) metinler.push(s.soru, s.dogru, CK.taniSoz(s.dogru));
for (const n of CK.YAKIN_NESNE) for (const y of CK.YAKIN_YER) for (const k of [true, false]) metinler.push(CK.yakinSoru(n.ad, y, k), CK.yakinDogru(n.ad, y, k), CK.taniSoz(CK.yakinDogru(n.ad, y, k)));
metinler.push(CK.SIVRI_UYARI, CK.DIKENLI_UYARI, 'Elimize takılır.', 'Düzdür.');
for (const l of [CK.PURUZLU, CK.SIVRI_KUT, CK.DIKENLI, CK.TEK_CIFT, CK.DOLU_BOS, CK.KALABALIK_TENHA, CK.IC_DIS, CK.YAN_YANA, CK.SAG_SOL, CK.BIZE_YAKIN]) for (const s of l) for (const y of [s.a, s.b]) metinler.push(y.soru, y.dogru, CK.taniSoz(y.dogru));
for (const p of CK.PARCALI) for (const k of ['bütün', 'yarım', 'çeyrek']) metinler.push(CK.parcaSoru(p.ad, k), CK.parcaDogru(p.ad, k), CK.taniSoz(CK.parcaDogru(p.ad, k)));
for (const a of CK.AZ_COK_NESNE) for (const k of ['az', 'çok']) metinler.push(CK.azCokSoru(a, k), CK.azCokDogru(a, k), CK.taniSoz(CK.azCokDogru(a, k)));
metinler.push(CK.KAC_SORU);
// Gökhan Hoca 14 Kasım: Nesnenin Hali, Ben ve Çevrem (src/data/halKavramlar.ts)
const HK = await import(new URL('../../src/data/halKavramlar.ts', import.meta.url).href);
for (const l of [HK.ACIK_KAPALI, HK.SAGLAM_KIRIK, HK.TAZE_CURUK, HK.TAZE_BAYAT, HK.COZUK_DUGUMLU, HK.ESKI_YENI, HK.TEMIZ_KIRLI, HK.DAGINIK_DUZENLI, HK.DUZ_EGRI, HK.CANLI_CANSIZ, HK.CANLI_CANSIZ_ILERI,
  HK.AC_TOK, HK.AC_TOK_HAYVAN, HK.GENC_YASLI, HK.BEBEK_COCUK, HK.COCUK_YETISKIN, HK.YAVRU_YETISKIN, HK.CALISIYOR_DINLENIYOR, HK.YENIR_BENZER, HK.TEHLIKELI_GUVENLI])
  for (const s of l) for (const y of [s.a, s.b]) metinler.push(y.soru, y.dogru, CK.taniSoz(y.dogru));
metinler.push(HK.CANLI_ACIKLAMA, HK.YENMEZ_UYARI, HK.yenirSoru(true), HK.yenirSoru(false));
for (const a of HK.YENIR_BELIRGIN) metinler.push(HK.yenirDogru(a, true), CK.taniSoz(HK.yenirDogru(a, true)));
for (const a of HK.YENMEZ_BELIRGIN) metinler.push(HK.yenirDogru(a, false), CK.taniSoz(HK.yenirDogru(a, false)));
metinler.push(HK.BU_KIMIN_SORU);
// İfade Tahtası: vücut haritası ve yeni hızlı kartlar
const VH = await import(new URL('../../src/data/vucutHaritasi.ts', import.meta.url).href);
for (const b of VH.AGRI_BOLGELER) metinler.push(`${b.cumle}.`);
metinler.push(VH.AGRI_SORU, 'Bekle.', 'İstemiyorum.', 'Mola.');
// Ağzımı İzle, Ailem: hala ve dayı (Kaan 2026-11-10: "dayı yok, ayıp olur")
metinler.push('hala', 'dayı');
for (const s of HK.SAHIPLIK) metinler.push(HK.buKiminDogru(s), CK.taniSoz(HK.buKiminDogru(s)));
for (const d of ['mutlu', 'üzgün', 'kızgın', 'korkmuş', 'şaşkın']) metinler.push(HK.duyguSoru(d), HK.duyguDogru(d), CK.taniSoz(HK.duyguDogru(d)));
for (const a of CK.KAC_NESNE) for (const n of [1, 2, 3, 4, 5]) metinler.push(CK.kacDogru(n, a), CK.taniSoz(CK.kacDogru(n, a)));
metinler.push(CK.DOKUNMA_SORU, CK.DOKUNMA_KURAL, CK.SES_CIKARIYOR, CK.SES_CIKARMIYOR);
for (const s of CK.DOKUNMA_SICAK) metinler.push(CK.dokunmaDogru(s.ad));
for (const t of Object.keys(CK.TATLAR)) { metinler.push(CK.tatSoru(t)); for (const o of CK.TATLAR[t]) metinler.push(CK.tatDogru(o.ad, t), CK.taniSoz(CK.tatDogru(o.ad, t))); }
// Kırışık/Düz'ün Hızlı Sorular cümleleri ("düzgün" yerine "düz")
const KD = fs.readFileSync(new URL('../../src/services/database/activities/yeni/kirisikDuzgunData.ts', import.meta.url), 'utf8');
for (const [, s] of KD.matchAll(/(?:question|correct|wrong|wrongOlumsuz): '([^']+)'/g)) metinler.push(s);
// Paralarımız
metinler.push(V.DAHA_COK_SORU);
for (const p of V.PARALAR) metinler.push(`${p.ad}.`, V.paraSoru(p), V.evetAd(p.ad));
for (const p of V.PARALAR.filter((x) => x.kagit).slice(1)) metinler.push(V.dahaCokDogru(p)); // "daha çok" yalnız banknotlarda; 5 lira hiç kazanmaz

// Uygulamanın arama kuralı (speechService.kayitBul / cumleler)
const liste = fs.readFileSync('src/data/sesListesi.ts', 'utf8');
const var_ = new Set([...liste.matchAll(/^ "((?:[^"\\]|\\.)*)":/gm)].map(m => JSON.parse(`"${m[1]}"`)));
const anahtar = t => t.toLocaleLowerCase('tr-TR').normalize('NFC').trim();
const kayitli = t => { const k = anahtar(t), sade = k.replace(/[.!?,]+$/, ''); return var_.has(k) || var_.has(sade) || var_.has(`${sade}.`); };
const cumleler = t => (t.match(/[^.!?]+[.!?]*/g) || []).map(p => p.trim()).filter(Boolean);

const paket = new Set();
for (const t of metinler) {
  if (kayitli(t)) continue;
  const p = cumleler(t);
  // Tırnaklı cümleler bölününce bozulur ("Bugün olmaz." der): bütün olarak kaydedilir
  if (p.length < 2 || /"[^"]*[.!?][^"]*"/.test(t)) { paket.add(t); continue; }
  for (const c of p) if (!kayitli(c)) paket.add(c);
}
const dizi = [...paket].filter(t => /[.!?]$/.test(t) || !paket.has(t + '.'));
fs.writeFileSync('tools/ses/paketler/ozel-egitim.json', JSON.stringify(dizi, null, 1) + '\n');
console.log(`${metinler.length} metin → ${dizi.length} yeni kayıt, ${dizi.join('').length} karakter`);
