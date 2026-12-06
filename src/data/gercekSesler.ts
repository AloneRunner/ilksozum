// Dinle, Bul'un gerçek sesleri (Gökhan Hoca 2026-12-05: "ses taklit kartlarında sesler gerçekçi değil, özellikle hayvan
// ve araç sesleri"; Kaan: gerçek ses yalnız Dinle, Bul'da). ElevenLabs ses efektleri → public/audio/gercek/<dosya>.mp3
// Üretim: node tools/ses/uret-gercek-ses.mjs [--tek dosya] [--evet]. Var olan dosya yeniden üretilmez.
// [dosya, Dinle-Bul kelimesi, İngilizce tarif]. Gürültülü/Sessiz'in dosyaları (kopek, kedi, inek, horoz, esek, davul) ortak.
export const DINLE_GERCEK: [string, string, string][] = [
  ['kopek', 'köpek', ''], ['kedi', 'kedi', ''], ['inek', 'inek', ''], ['horoz', 'horoz', ''], ['esek', 'eşek', ''], ['davul', 'davul', ''],
  ['koyun', 'koyun', 'a single sheep bleating, baa, close, clean, no background'],
  ['tavuk', 'tavuk', 'a hen clucking several times, close, clean, no background'],
  ['civciv', 'civciv', 'a baby chick peeping, cheep cheep, close, clean, no background'],
  ['at', 'at', 'a single horse neighing, whinny, clean, no background'],
  ['kurbaga', 'kurbağa', 'a frog croaking a few times, ribbit, clean, no background'],
  ['ari', 'arı', 'a bee buzzing close to the microphone, clean, no background'],
  ['baykus', 'baykuş', 'an owl hooting, hoo hoo, at night, clean, no background'],
  ['ordek', 'ördek', 'a duck quacking a few times, clean, no background'],
  ['kurt', 'kurt', 'a single wolf howling, clean, no background'],
  ['maymun', 'maymun', 'a monkey making excited ooh ooh aah aah calls, clean, no background'],
  ['yilan', 'yılan', 'a snake hissing, ssss, close, clean, no background'],
  ['hindi', 'hindi', 'a turkey gobbling, clean, no background'],
  ['domuz', 'domuz', 'a pig oinking and grunting, clean, no background'],
  ['fare', 'fare', 'a small mouse squeaking a few times, clean, no background'],
  ['araba', 'araba', 'a car horn honking twice, beep beep, clean, no background'],
  ['tren', 'tren', 'an old steam train chugging with a whistle, choo choo, clean'],
  ['ucak', 'uçak', 'a jet airplane flying overhead, whoosh, clean'],
  ['polis', 'polis', 'a police car siren wailing, clean, no background'],
  ['itfaiye', 'itfaiye', 'a fire truck siren and horn, clean, no background'],
  ['helikopter', 'helikopter', 'a helicopter flying, rotor blades chopping, clean'],
  ['robot', 'robot', 'a cute toy robot beeping and whirring, bleep bloop, clean, no background'],
  ['bisiklet', 'bisiklet', 'a bicycle bell ringing twice, ring ring, clean, no background'],
  ['marakas', 'marakas', 'maracas shaken in a rhythm, clean, no background'],
  ['keman', 'keman', 'a violin playing a short simple melody, clean, no background'],
  ['cekic', 'çekiç', 'a hammer hitting a nail a few times, tap tap tap, clean, no background'],
  ['makas', 'makas', 'scissors cutting paper, snip snip, close, clean, no background'],
  ['telefon', 'telefon', 'a classic telephone ringing, clean, no background'],
];
