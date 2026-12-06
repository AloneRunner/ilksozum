// Gerçek sesler: ElevenLabs Ses Efektleri → public/audio/gercek/<ad>.mp3 (Kaan onayıyla çalıştırılır).
// Listeler: Gürültülü/Sessiz (ciftKavramlar SES_DOSYALARI) + Dinle, Bul (gercekSesler DINLE_GERCEK).
// Kullanım: node tools/ses/uret-gercek-ses.mjs                → kuru çalışma (kaç ses, kaç kredi)
//           node tools/ses/uret-gercek-ses.mjs --tek koyun    → yalnız bir ses (deneme)
//           node tools/ses/uret-gercek-ses.mjs --evet         → üretir (var olan dosya yeniden üretilmez)
// Her çalışmanın sonunda src/data/gercekHazir.ts yeniden yazılır (uygulama yalnız var olan dosyaları kullanır).
import fs from 'fs';
import { execFileSync } from 'child_process';
import { SES_DOSYALARI } from '../../src/data/ciftKavramlar.ts';
import { DINLE_GERCEK } from '../../src/data/gercekSesler.ts';

const KOK = 'public/audio/gercek', SURE = 2.5, FF = 'node_modules/ffmpeg-static/ffmpeg.exe';
const evet = process.argv.includes('--evet'), key = process.env.ELEVENLABS_API_KEY;
const tekI = process.argv.indexOf('--tek'), tek = tekI > 0 ? process.argv[tekI + 1] : null;
fs.mkdirSync(KOK, { recursive: true });

const hazirYaz = () => {
  const l = fs.readdirSync(KOK).filter((f) => f.endsWith('.mp3') && !f.includes('.ham.')).map((f) => f.replace(/\.mp3$/, '')).sort();
  fs.writeFileSync('src/data/gercekHazir.ts', `// tools/ses/uret-gercek-ses.mjs yazar; elle değiştirmeyin. public/audio/gercek içindeki dosyalar.\nexport const GERCEK_HAZIR: string[] = ${JSON.stringify(l)};\n`);
};

const tum = [...SES_DOSYALARI, ...DINLE_GERCEK.filter(([, , t]) => t).map(([ad, , t]) => [ad, t])];
let kalan = tum.filter(([ad]) => !fs.existsSync(`${KOK}/${ad}.mp3`));
if (tek) kalan = kalan.filter(([ad]) => ad === tek);
console.log(`${kalan.length} ses, tahmini ${Math.round(kalan.length * SURE * 40)} kredi${tek ? ` (yalnız ${tek})` : ''}`);
hazirYaz();
if (!evet && !tek) process.exit(0);
if (!key) throw new Error('ELEVENLABS_API_KEY yok');

for (const [ad, text] of kalan) {
  const r = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
    method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, duration_seconds: SURE, prompt_influence: 0.6 }),
  });
  if (!r.ok) { console.error(ad, r.status, (await r.text()).slice(0, 300)); process.exit(1); }
  const ham = `${KOK}/${ad}.ham.mp3`;
  fs.writeFileSync(ham, Buffer.from(await r.arrayBuffer()));
  // Sesler aynı yükseklikte olsun, baştaki/sondaki kesilme tıklamasın, dosya küçük kalsın
  execFileSync(FF, ['-y', '-loglevel', 'error', '-i', ham, '-af', `loudnorm=I=-20:TP=-3,afade=t=out:st=${SURE - 0.3}:d=0.3`, '-ac', '1', '-b:a', '64k', `${KOK}/${ad}.mp3`]);
  fs.unlinkSync(ham);
  console.log('✓', ad, fs.statSync(`${KOK}/${ad}.mp3`).size);
}
hazirYaz();
