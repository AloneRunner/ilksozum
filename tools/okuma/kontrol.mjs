// Okuma yöntemleri denetleyicisi: her dersteki kelime, cümle, piramit ve metin yalnız o derse kadar öğretilen harflerle mi?
// Çalıştır: node tools/okuma/kontrol.mjs        (hataları ve ders özetlerini yazar)
//           node tools/okuma/kontrol.mjs ayrinti (her dersin tüm içeriğini yazar)
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const { build } = await import(pathToFileURL(path.join(ROOT, 'node_modules/esbuild/lib/main.js')).href);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'okuma-'));
await build({ entryPoints: [path.join(ROOT, 'src/data/okuma/dersler.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'o.mjs'), logLevel: 'error' });
const { okumaYontemleri } = await import(pathToFileURL(path.join(tmp, 'o.mjs')).href);
fs.rmSync(tmp, { recursive: true, force: true });

const ayrinti = process.argv[2] === 'ayrinti';
const kucuk = (s) => s.toLocaleLowerCase('tr-TR');
const harfler = (s) => [...kucuk(s).replace(/[^a-zçğıöşü]/g, '')];
let hata = 0;

for (const y of Object.values(okumaYontemleri())) {
  console.log(`\n=== ${y.ad} (${y.dersler.length} ders)`);
  const bilinen = new Set();
  for (const d of y.dersler) {
    d.yeni.forEach((h) => bilinen.add(h));
    const metinler = [];
    for (const a of d.adimlar) {
      if (a.tur === 'kelime') metinler.push(...a.kelimeler, ...a.isimler);
      if (a.tur === 'cumle') metinler.push(...a.cumleler);
      if (a.tur === 'piramit' || a.tur === 'metin') metinler.push(...a.satirlar);
      if (a.tur === 'merdiven') metinler.push(...a.basamaklar.flat());
      if (a.tur === 'farkli') metinler.push(...a.setler.flat());
      if (a.tur === 'boya' || a.tur === 'say' || a.tur === 'labirent' || a.tur === 'cark') metinler.push(...a.ogeler);
      if (a.tur === 'tablo') metinler.push(...a.satirlar.flat());
    }
    for (const m of metinler) {
      const yabanci = harfler(m).filter((h) => !bilinen.has(h));
      if (yabanci.length) { hata++; console.log(`  ✗ ${d.no}. ${d.baslik}: "${m}" → bilinmeyen: ${[...new Set(yabanci)].join(' ')}`); }
    }
    const say = (t) => d.adimlar.filter((a) => a.tur === t).map((a) => (a.kelimeler || a.cumleler || a.satirlar || a.ogeler || a.ornekler || a.basamaklar || a.setler || []).length)[0] ?? '-';
    console.log(`  ${String(d.no).padStart(2)}. ${d.baslik.padEnd(16)} adım:${d.adimlar.map((a) => a.tur).join(',')}  kelime:${say('kelime')} cümle:${say('cumle')}`);
    if (ayrinti) for (const a of d.adimlar) console.log(`        ${a.tur}: ${JSON.stringify(a).slice(0, 400)}`);
  }
}
console.log(hata ? `\n${hata} hata` : '\nHata yok.');
process.exitCode = hata ? 1 : 0;
