// Görsel bekleyen ekranlar için hazır görsel listesi: src/data/hazirGorseller.ts
// ozel-isle.mjs sonunda kendiliğinden çalışır; tek başına da çalışır:  node tools/gorsel-envanter/hazir-liste.mjs
// Bir rutin / öykü / taklit hareketi, bütün görselleri bu listede olunca menüde görünür (src/data/hocaIcerik2.ts).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const KLASORLER = ['oz-bakim', 'oz-bakim2', 'guvenlik', 'taklit', 'sosyal-oyku', 'zihin', 'dusunme'];
const liste = [];
for (const k of KLASORLER) {
  const d = path.join(ROOT, 'public/images/ozel', k);
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter((f) => f.endsWith('.webp')).sort()) liste.push(`${k}/${f.slice(0, -5)}`);
}
const icerik = `// Bu dosyayı tools/gorsel-envanter/hazir-liste.mjs yazar (ozel-isle.mjs sonunda); elle değiştirmeyin.
// public/images/ozel altındaki ${KLASORLER.join(', ')} görselleri (uzantısız).
export const HAZIR_GORSELLER: readonly string[] = ${JSON.stringify(liste, null, 0).replace(/","/g, '", "')};
`;
const hedef = path.join(ROOT, 'src/data/hazirGorseller.ts');
if (!fs.existsSync(hedef) || fs.readFileSync(hedef, 'utf8') !== icerik) fs.writeFileSync(hedef, icerik);
console.log(`hazır görsel listesi: ${liste.length} görsel → src/data/hazirGorseller.ts`);
