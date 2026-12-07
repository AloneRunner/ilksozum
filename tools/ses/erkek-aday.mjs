// Erkek ses adayları (Gökhan Hoca 2026-12-07: "Neresi ağrıyor"da erkek çocuk seçiliyken erkek sesi).
// Kütüphanede Türkçe erkek çocuk sesi yok; genç erkek sesleri denenir. Her ses hesaba sırayla geçici eklenip çıkarılır.
//   node tools/ses/erkek-aday.mjs [--evet]  → tools/ses/aday/erkek-<ad>-<n>.mp3 + tools/ses/dinle/erkek-aday.html
import fs from 'fs';
import path from 'path';
import { temizle } from './temizle.mjs';
import { KOK } from './aday-ortak.mjs';

const ADLAR = ['Tugay Ozay', 'Enes - Warm, Natural', 'Aras - Warm, Clear', 'Can - Warm, Natural'];
const METINLER = ['Başım ağrıyor.', 'Karnım ağrıyor.'];
const evet = process.argv.includes('--evet');
const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.log('ELEVENLABS_API_KEY yok.'); process.exit(1); }
const api = async (yol, govde, yontem = govde ? 'POST' : 'GET') => {
  const r = await fetch(`https://api.elevenlabs.io${yol}`, { method: yontem, headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' }, body: govde ? JSON.stringify(govde) : undefined });
  if (!r.ok) throw new Error(`${yontem} ${yol.split('?')[0]} → ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.json();
};
const kutuphane = [];
for (let s = 0; s < 3; s++) kutuphane.push(...(await api(`/v1/shared-voices?page_size=100&page=${s}&language=tr&gender=male`)).voices);
const sesler = ADLAR.map((a) => kutuphane.find((v) => v.name.startsWith(a))).filter(Boolean);
console.log(sesler.map((v) => `${v.name} (${v.voice_id})`).join('\n'));
console.log(`~${sesler.length * METINLER.join('').length} kredi`);
if (!evet) process.exit(0);
const ADAY = path.join(KOK, 'tools/ses/aday');
fs.mkdirSync(ADAY, { recursive: true });
for (const v of (await api('/v1/voices')).voices || []) if (v.name?.startsWith('ilksozum-')) await api(`/v1/voices/${v.voice_id}`, null, 'DELETE').catch(() => {});
const satirlar = [];
for (const [i, v] of sesler.entries()) {
  const { voice_id: id } = await api(`/v1/voices/add/${v.public_owner_id}/${v.voice_id}`, { new_name: `ilksozum-erkek${i}` });
  try {
    for (const [j, m] of METINLER.entries()) {
      const c = await api(`/v1/text-to-speech/${id}/with-timestamps?output_format=mp3_44100_64`, { text: m, model_id: 'eleven_v3', language_code: 'tr' });
      const dosya = path.join(ADAY, `erkek-${i + 1}-${j + 1}.mp3`);
      fs.writeFileSync(dosya, Buffer.from(c.audio_base64, 'base64'));
      temizle(dosya);
      satirlar.push(`<tr><td>${i + 1}. ${v.name}</td><td>${m}</td><td><audio controls src="../aday/erkek-${i + 1}-${j + 1}.mp3"></audio></td></tr>`);
      console.log(`✓ ${v.name}: ${m}`);
    }
  } finally { await api(`/v1/voices/${id}`, null, 'DELETE').catch(() => {}); }
}
fs.writeFileSync(path.join(KOK, 'tools/ses/dinle/erkek-aday.html'), `<!doctype html><meta charset="utf-8"><title>Erkek ses adayları</title>
<body style="font:18px system-ui;padding:20px"><h2>Neresi ağrıyor? — erkek ses adayları</h2><table cellpadding="8">${satirlar.join('\n')}</table></body>`);
const s = await api('/v1/user/subscription');
console.log('Kalan kredi:', s.character_limit - s.character_count);
