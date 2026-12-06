// Beğenilmeyen kısa kayıtlar için aday üretimi (Kaan, 2026-12-05: Hece Okuma'daki "ah, of, uh, ıh, eh" nefesli,
// uygunsuz duyuluyor). Asıl kayda dokunmaz: her metin için birkaç farklı ayarla aday üretir, dinleme sayfası yazar.
// Seçilen aday `node tools/ses/aday-sec.mjs <metin> <no>` ile asıl kaydın yerine geçer.
//
// Kullanım:
//   node tools/ses/aday-uret.mjs ah oh uh            → kuru çalışma (kaç kredi)
//   node tools/ses/aday-uret.mjs ah oh uh --evet     → üretir: tools/ses/aday/<dosya>-<no>.mp3 + tools/ses/dinle/aday.html
//
// API anahtarı yalnız ELEVENLABS_API_KEY ortam değişkeninden okunur. uret-ses.mjs ile aynı anda çalıştırma
// (ikisi de hesaba geçici ses ekleyip çıkarıyor).
import fs from 'fs';
import path from 'path';
import { temizle, olc } from './temizle.mjs';
import { anahtarDosya, KOK, SES } from './aday-ortak.mjs';

// Adaylar: v3 en kararlı ayarda (duygusuz), v3 "sakin" etiketiyle, eski çok dilli model (düz okur).
let ADAYLAR = [
  { ad: 'v3 kararlı', metin: (m) => `${m}.`, govde: { model_id: 'eleven_v3', language_code: 'tr', voice_settings: { stability: 1.0 } } },
  { ad: 'v3 sakin', metin: (m) => `[calm] ${m}.`, govde: { model_id: 'eleven_v3', language_code: 'tr', voice_settings: { stability: 1.0 } } },
  { ad: 'v2 düz', metin: (m) => `${m}.`, govde: { model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.9, similarity_boost: 0.75, style: 0 } } },
];

const arg = process.argv.slice(2);
const evet = arg.includes('--evet');
// --okunus "Uh!|Uhh." : bu yazılışlarla dene (her biri v3 kararlı + v2 düz); --bas 4 : aday numarası buradan başlar
const deger = (ad) => { const i = arg.indexOf(ad); return i >= 0 ? arg.splice(i, 2)[1] : undefined; };
const okunuslar = deger('--okunus')?.split('|');
const bas = Number(deger('--bas') ?? 1);
const sayfa = deger('--sayfa') ?? 'aday';
if (okunuslar) ADAYLAR = okunuslar.flatMap((o) => [
  { ...ADAYLAR[0], ad: `v3 kararlı "${o}"`, metin: () => o },
  { ...ADAYLAR[2], ad: `v2 düz "${o}"`, metin: () => o },
]);
const metinler = arg.filter((a) => !a.startsWith('--'));
if (!metinler.length) { console.log('Metin verin: node tools/ses/aday-uret.mjs ah oh'); process.exit(1); }
const kredi = metinler.reduce((t, m) => t + ADAYLAR.reduce((u, a) => u + a.metin(m).length, 0), 0);
console.log(`${metinler.length} metin × ${ADAYLAR.length} aday · ~${kredi} kredi`);
if (!evet) { console.log('Kuru çalışma. Üretmek için --evet ekleyin.'); process.exit(0); }

const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.log('ELEVENLABS_API_KEY ortam değişkeni yok.'); process.exit(1); }
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (yol, govde, yontem = govde ? 'POST' : 'GET', deneme = 0) => {
  const r = await fetch(`https://api.elevenlabs.io${yol}`, { method: yontem, headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' }, body: govde ? JSON.stringify(govde) : undefined });
  if (r.status === 429 && deneme < 6) { await bekle(2000 * (deneme + 1)); return api(yol, govde, yontem, deneme + 1); }
  if (!r.ok) throw new Error(`${yontem} ${yol.split('?')[0]} → ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r;
};

const ADAY = path.join(KOK, 'tools/ses/aday');
fs.mkdirSync(ADAY, { recursive: true });
for (const v of (await (await api('/v1/voices')).json()).voices || []) {
  if (v.name?.startsWith('ilksozum-')) await api(`/v1/voices/${v.voice_id}`, null, 'DELETE').catch(() => {});
}
const { voice_id: sesId } = await (await api(`/v1/voices/add/${SES.sahip}/${SES.kutuphaneId}`, { new_name: `ilksozum-${SES.ad}` })).json();
const uretilen = [];
try {
  for (const m of metinler) {
    const dosya = anahtarDosya(m);
    for (const [i, a] of ADAYLAR.entries()) {
      const no = i + bas;
      const hedef = path.join(ADAY, `${dosya}-${no}.mp3`);
      for (let deneme = 1; deneme <= 3; deneme++) {
        try {
          const c = await (await api(`/v1/text-to-speech/${sesId}/with-timestamps?output_format=mp3_44100_64`, { text: a.metin(m), ...a.govde })).json();
          if (!c.audio_base64) throw new Error('boş ses döndü');
          fs.writeFileSync(hedef, Buffer.from(c.audio_base64, 'base64'));
          const [bas, son] = temizle(hedef);
          if (c.alignment) { // uret-ses.mjs ile aynı biçim: harf zamanları temizlenen başa göre kaydırılır
            const kaydir = (t) => Math.max(0, Math.min(son - bas, t - bas));
            const h = c.alignment;
            fs.writeFileSync(hedef.replace(/\.mp3$/, '.json'), JSON.stringify({
              metin: a.metin(m), model: a.govde.model_id, characters: h.characters,
              character_start_times_seconds: h.character_start_times_seconds.map(kaydir),
              character_end_times_seconds: h.character_end_times_seconds.map(kaydir),
            }));
          }
          const { sure, tepe } = olc(hedef);
          if ((tepe < 0.1 || sure < 0.12) && deneme < 3) continue;
          console.log(`✓ ${m} #${no} (${a.ad}) ${sure.toFixed(2)} sn`);
          uretilen.push({ m, i: no, ad: a.ad, dosya: `${dosya}-${no}.mp3`, sure });
          break;
        } catch (e) { console.log(`✗ ${m} #${no}: ${e.message.slice(0, 120)}`); if (deneme === 3) break; }
      }
    }
  }
} finally {
  await api(`/v1/voices/${sesId}`, null, 'DELETE').catch((e) => console.log('Ses hesaptan çıkarılamadı:', e.message));
}

// Dinleme sayfası: her hece için şimdiki kayıt + adaylar
const satir = metinler.map((m) => {
  const d = anahtarDosya(m);
  const adaylar = fs.readdirSync(ADAY).map((f) => f.match(new RegExp(`^${d}-(\\d+)\\.mp3$`))).filter(Boolean)
    .map((x) => ({ no: Number(x[1]), dosya: x[0] })).sort((a, b) => a.no - b.no);
  const ad = adaylar.map((u) => {
    const j = path.join(ADAY, u.dosya.replace(/\.mp3$/, '.json'));
    const bilgi = fs.existsSync(j) ? JSON.parse(fs.readFileSync(j, 'utf8')) : {};
    return `<div class="a"><b>${u.no}</b> <audio controls preload="none" src="../aday/${u.dosya}"></audio> <small>"${bilgi.metin ?? ''}" · ${bilgi.model ?? ''}</small></div>`;
  }).join('');
  return `<section><h2>${m}</h2><div class="a"><b>şimdiki</b> <audio controls preload="none" src="../../../public/audio/ses/${d}.mp3"></audio></div>${ad}</section>`;
}).join('\n');
fs.writeFileSync(path.join(KOK, `tools/ses/dinle/${sayfa}.html`), `<!doctype html><meta charset="utf-8"><title>Hece adayları</title>
<style>body{font:16px system-ui;max-width:720px;margin:20px auto;padding:0 12px}section{border:1px solid #ddd;border-radius:10px;padding:8px 12px;margin:10px 0}
h2{margin:4px 0}.a{display:flex;gap:10px;align-items:center;margin:4px 0}b{width:60px}small{color:#666}</style>
<h1>Hece adayları</h1><p>Her hece için en iyi numarayı not edin. Hiçbiri olmazsa "yok" yazın.</p>
${satir}`);
console.log(`Bitti: ${uretilen.length} aday. Sayfa: tools/ses/dinle/${sayfa}.html`);
