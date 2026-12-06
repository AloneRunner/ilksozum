// Seçilen adayı asıl kaydın yerine koyar. Eski kayıt tools/ses/eski/ altına taşınır (geri almak için).
// Kullanım: node tools/ses/aday-sec.mjs ah 2 [oh 1 ...]
// Adayın harf zamanları (aday/<dosya>-<no>.json) da asıl hizalamanın yerine geçer (ağız hareketi için).
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { anahtarDosya, KOK } from './aday-ortak.mjs';

const arg = process.argv.slice(2);
if (!arg.length || arg.length % 2) { console.log('Kullanım: node tools/ses/aday-sec.mjs <metin> <no> [<metin> <no> ...]'); process.exit(1); }
const ESKI = path.join(KOK, 'tools/ses/eski');
fs.mkdirSync(ESKI, { recursive: true });
let hizaDegisti = false;
for (let i = 0; i < arg.length; i += 2) {
  const [m, no] = [arg[i], arg[i + 1]];
  const d = anahtarDosya(m);
  const aday = path.join(KOK, 'tools/ses/aday', `${d}-${no}.mp3`);
  const asil = path.join(KOK, 'public/audio/ses', `${d}.mp3`);
  if (!fs.existsSync(aday)) { console.log(`✗ ${m} #${no}: aday yok (${aday})`); continue; }
  if (fs.existsSync(asil)) fs.copyFileSync(asil, path.join(ESKI, `${d}.mp3`));
  fs.copyFileSync(aday, asil);
  const hiza = path.join(KOK, 'tools/ses/hizalama', `${d}.json`);
  if (fs.existsSync(hiza)) { fs.copyFileSync(hiza, path.join(ESKI, `${d}.json`)); fs.rmSync(hiza); hizaDegisti = true; }
  const adayHiza = aday.replace(/\.mp3$/, '.json');
  if (fs.existsSync(adayHiza)) { fs.copyFileSync(adayHiza, hiza); hizaDegisti = true; }
  console.log(`✓ ${m} ← aday ${no} (eski: tools/ses/eski/${d}.mp3)`);
}
if (hizaDegisti) execFileSync(process.execPath, [path.join(KOK, 'tools/ses/hizalama-paketle.mjs')], { stdio: 'inherit' });
