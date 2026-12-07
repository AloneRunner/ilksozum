// Şenda Hoca çalışma kitabı cümleleri (+ zihin öykülerinin ek soruları) → tools/ses/paketler/hoca-senda.json (kredi harcamaz)
// Çalıştır: npx tsx tools/ses/paket-hoca3.ts   Sonra: node tools/ses/uret-ses.mjs tools/ses/paketler/hoca-senda.json (--evet)
import fs from 'node:fs';
import { hoca3Cumleler } from '../../src/data/hocaIcerik3.ts';
import { hoca2Cumleler } from '../../src/data/hocaIcerik2.ts';
const l = [...new Set([...hoca3Cumleler(), ...hoca2Cumleler()])];
fs.writeFileSync('tools/ses/paketler/hoca-senda.json', JSON.stringify(l, null, 1) + '\n');
console.log(l.length, 'cümle (kayıtlı olanlar dahil)');
