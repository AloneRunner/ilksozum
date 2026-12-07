// Nesne turu: eski nesne görsellerinin yeni karşılıklarını bağlar.
// Çalıştır: node tools/gorsel-envanter/uret-nesne.mjs && node tools/gorsel-envanter/gorsel-isle.mjs
// Kaynaklar:
//  1) gorsel-ham/nesne/<eskiId>-<ad>.jpg  → yeni görsel, id = 8000 + eskiId (sabit, takibi kolay)
//  2) nesne-esleme.json { "<eskiId>": "<kavram klasörü>/<dosya>.jpg" } → kavram turundan hazır görsel yeniden kullanılır
// Çıktı: yeni-gorseller.json ('nesne/' kayıtları), src/services/database/nesneYeni.ts (eskiId → yeni adres)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const RAW = path.join(ROOT, 'gorsel-ham');
const LIST = path.join(HERE, 'yeni-gorseller.json');
const OUT = path.join(ROOT, 'src/services/database/nesneYeni.ts');
const ESLEME = path.join(HERE, 'nesne-esleme.json');

const liste = JSON.parse(fs.readFileSync(LIST, 'utf8'));
const nesneler = JSON.parse(fs.readFileSync(path.join(HERE, 'nesne-liste.json'), 'utf8')).kategoriler;
const eskiKayit = Object.fromEntries(Object.values(nesneler).flat().map(e => [e.id, e]));

// Renkli/gri zeminli nesneler (beyaz hayvan gri zeminde, deniz hayvanı mavi zeminde): zemin beyazlatılmaz
const SAHNE = new Set([242, 300, 350, 583, 774, 776, 786, 795, 825, 826, 903, 765, 820, 770, 391, 771, 796, 392, 823, 824, 766, 768, 772, 821, 822, 767, 773, 817, 818, 902, 905, 777, 780, 782, 679, 898, 983, 986, 990, 993, 76, 11, 61, 69, 159, 196, 205, 216, 225, 233, 236, 237, 243, 342, 407, 408, 603, 619, 643, 555, 557, 559, 560, 561, 562, 563, 981, 185, 197, 212, 226, 430, 456, 497, 529, 607, 612, 646, 841, 850, 851, 852, 857, 867, 868, 879, 880, 881, 891, 127, 988, 989, 991, 863, 864, 872, 894, 873, 895, 896, 897, 899, 900, 875, 876, 984, 996, 1000, 678, 387, 313, 231, 386, 716, 683, 833, 834, 832, 837, 877, 836, 835, 869, 711, 878, 830, 838, 999, 260, 687, 367, 849, 569, 26, 460, 491, 921, 948, 257, 258, 381, 480, 985, 987, 997, 95, 169, 251, 301, 422, 423, 424, 708, 798, 799, 815, 855, 933, 929, 211, 302, 941]);
// Kaan (2026-10-06): vücut yakın çekimlerinde "neresi olduğu tam belli olmuyor, eskiler daha iyi".
// Oğlunda denenecek; olmazsa id'yi buraya yaz → o nesne eski çizimine döner (eski dosyalar hiç silinmiyor).
// Aday: 555 kaş, 557 dudak, 559 omuz, 560 kol, 561 ayak, 562 bacak, 563 parmak, 949 ağız, 981 diş, 479 gözler, 597 göz
const ESKI_KALSIN = new Set([]);
const harita = {};
const renkler = {}; // eşlemede renk verilirse (Kaan: eski renge uymak gerekmez) kayıttaki renk etiketi yenisiyle değişir
const yeni = [];
// 1) Yeni nesne görselleri
const klasor = path.join(RAW, 'nesne');
if (fs.existsSync(klasor)) {
  for (const f of fs.readdirSync(klasor).filter(f => f.endsWith('.jpg')).sort()) {
    const eskiId = Number(f.split('-')[0]);
    if (!eskiId || !eskiKayit[eskiId]) { console.log('tanınmayan dosya:', f); continue; }
    const id = 8000 + eskiId;
    yeni.push({ id, kaynak: `nesne/${f}`, word: eskiKayit[eskiId].word, category: 'none', ...(SAHNE.has(eskiId) ? { sahne: true } : {}), tags: { nesneEskiId: eskiId } });
    harita[eskiId] = `/images/${id}.webp`;
  }
}
// 3) Uygulamada hiç olmayan yeni kelimeler (Kaan: "önceden olmayan yeni şeyler de ekle").
//    nesne-yeni-kelimeler.json: [{ ad, word, category, color? }] — sıra sabit, id = 9001 + sıra (yalnız sona ekle).
//    Dosya: gorsel-ham/nesne-yeni/<ad>.jpg. Kendi kategorisinde nesne havuzuna girer (hece/harf gorsel-isle'de).
const YENI_KELIME = path.join(HERE, 'nesne-yeni-kelimeler.json');
const yeniKelimeler = fs.existsSync(YENI_KELIME) ? JSON.parse(fs.readFileSync(YENI_KELIME, 'utf8')) : [];
let yeniKelimeSay = 0;
yeniKelimeler.forEach((k, i) => {
  const dosya = `nesne-yeni/${k.ad}.jpg`;
  if (!fs.existsSync(path.join(RAW, dosya))) return;
  yeni.push({ id: 9001 + i, kaynak: dosya, word: k.word, category: k.category, ...(k.sahne ? { sahne: true } : {}), tags: k.color ? { color: k.color } : {} });
  yeniKelimeSay++;
});

// 2) Kavram turlarından yeniden kullanılanlar (yeni kelimelerden SONRA: eşleme bunlara da işaret edebilir) (kaynak dosyası zaten yeni-gorseller.json'da kayıtlı olmalı)
const esleme = fs.existsSync(ESLEME) ? JSON.parse(fs.readFileSync(ESLEME, 'utf8')) : {};
const kaynaktanId = Object.fromEntries([...liste.gorseller, ...yeni].map(g => [g.kaynak, g.id]));
for (const [eskiId, deger] of Object.entries(esleme)) {
  if (harita[eskiId]) continue; // kendi yeni görseli varsa o öncelikli
  const kaynak = typeof deger === 'string' ? deger : deger.kaynak;
  if (typeof deger === 'object' && deger.renk) renkler[eskiId] = deger.renk;
  const id = kaynaktanId[kaynak];
  if (!id) { console.log('eşleme kaynağı kayıtlı değil:', eskiId, kaynak); continue; }
  harita[eskiId] = `/images/${id}.webp`;
}
// Elle düzeltmeler (kendi yeni görselinin önüne geçer)
// 603 "gece": kendi görseli gündüz gökyüzü çıkmıştı, 604 "gündüz" ile aynı görünüyordu (öğretmen 2026-12-07) → gece gökyüzünde ay
Object.assign(harita, { 603: '/images/8619.webp' });

liste.gorseller = [...liste.gorseller.filter(g => !g.kaynak.startsWith('nesne/') && !g.kaynak.startsWith('nesne-yeni/')), ...yeni].sort((a, b) => a.id - b.id);
fs.writeFileSync(LIST, JSON.stringify(liste, null, 2) + '\n');

for (const id of ESKI_KALSIN) delete harita[id];
const satirlar = Object.entries(harita).sort((a, b) => a[0] - b[0]).map(([k, v]) => `  ${k}: '${v}', // ${eskiKayit[k]?.word ?? ''}`);
fs.writeFileSync(OUT, `// OTOMATİK ÜRETİLDİ: tools/gorsel-envanter/uret-nesne.mjs. Elle düzenleme.
// Eski nesne görseli id → yeni gerçekçi görsel adresi (services/nesneGorsel.ts kullanır).
export const NESNE_YENI: Record<number, string> = {
${satirlar.join('\n')}
};

// Yeni görselin rengi eskisinden farklıysa (renk soruları doğru kalsın)
export const NESNE_RENK: Record<number, string> = ${JSON.stringify(renkler)};
`);
const toplam = Object.keys(eskiKayit).length;
const kategorili = Object.keys(harita).filter(k => eskiKayit[k]).length;
console.log(`nesne: ${yeni.length - yeniKelimeSay} yeni görsel, ${yeniKelimeSay} yeni kelime; kategorili nesne ${kategorili}/${toplam}, kategorisiz eski görsel ${Object.keys(harita).length - kategorili} (sorularda kullanılanlar)`);
