// Hoca 5 Aralık ikinci liste cümleleri → tools/ses/paketler/hoca-5-aralik-2.json (kredi harcamaz)
// Çalıştır: npx tsx tools/ses/paket-hoca2.ts   Sonra: node tools/ses/uret-ses.mjs tools/ses/paketler/hoca-5-aralik-2.json (--evet)
import fs from 'node:fs';
import { hoca2Cumleler } from '../../src/data/hocaIcerik2.ts';
const l = hoca2Cumleler();
fs.writeFileSync('tools/ses/paketler/hoca-5-aralik-2.json', JSON.stringify(l, null, 1) + '\n');
console.log(l.length, 'cümle,', l.reduce((t, s) => t + s.length, 0), 'karakter (kayıtlı olanlar dahil)');
