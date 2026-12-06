// aday-uret.mjs ve aday-sec.mjs ortak parçaları (uret-ses.mjs ile aynı adlandırma)
import path from 'path';

export const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
export const SES = { ad: 'gokce', kutuphaneId: 'oPC5I9GKjMReiaM29gjY', sahip: '991994d44c6bfe4b3978666d09e5539d22ad7a82e1ffc137334d524a61057e0f' };
export const anahtar = (m) => m.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');
const fnv = (s) => { let h = 0x811c9dc5; for (const c of Buffer.from(s, 'utf8')) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
/** Metnin asıl kayıt dosyasının adı (uzantısız), ör. "ah" → "gokce-4324f60c" */
export const anahtarDosya = (m) => `${SES.ad}-${fnv(anahtar(m))}`;
