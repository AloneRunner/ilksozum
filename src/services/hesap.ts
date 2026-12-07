// Kurum hesabı (isteğe bağlı; Kaan 2026-12-07: "birden fazla öğrencisi olan kurumlar için, kayıt için").
// E-posta + şifreyle giriş yapan öğretmenin öğrencileri Firebase'de saklanır; başka cihazda aynı hesapla girince gelir.
// Hesap açmayan kullanıcı için hiçbir şey değişmez (veri yalnız cihazda). Ayar boşsa (hesapAyar.ts) özellik görünmez.
//
// SDK yok, yalnız REST (sayaç gibi): Kimlik = identitytoolkit/securetoken, veri = Realtime Database ?auth=<idToken>.
// Veri yeri: /kullanicilar/<uid>/ogrenciler/<öğrenciId> = { v: JSON({profil, kayitlar}), t }  (kayıtlar yedek.ts ile aynı kural)
//            /kullanicilar/<uid>/ozet/<öğrenciId>       = { h: özet, t }  (küçük; her eşitlemede yalnız bu okunur)
//            /kullanicilar/<uid>/onay                    = { t, metin }   (KVKK açık rıza kaydı)
// Eşitleme öğrenci başınadır. Son eşitlemedeki özet (S), cihazdaki (L), buluttaki (C) karşılaştırılır:
//   yalnız cihaz değiştiyse yükle · yalnız bulut değiştiyse indir · ikisi de değiştiyse cihazdaki kazanır (yüklenir).
// İndirme yalnız açılışta ve "Şimdi eşitle"de yapılır (sonra sayfa yenilenir); arada yalnız yükleme olur.
// Kendi Öykülerim (fotoğraf/ses) buluta gitmez; dosya yedeği ile taşınır.
import type { Profile } from '../types.ts';
import { HESAP_AYAR, hesapAcik } from './hesapAyar.ts';
import { ogrenciAnahtarlari, ogrenciVerisiniSil } from '../utils/ogrenciVeri.ts';

export { hesapAcik };

interface Oturum { uid: string; email: string; idToken: string; refreshToken: string; exp: number }
export interface HesapDurumu { oturum: { email: string } | null; sonEsitleme: number; mesgul: boolean; hata: string; bekleyen: boolean }

const OTURUM = 'hesap_v1', ESIT = 'hesap_esit_v1', SON = 'hesap_son_v1';
const AZAMI = 4_000_000; // bir öğrencinin verisi (karakter)

// ---------- durum ve dinleyiciler ----------
const oku = <T,>(k: string, v: T): T => { try { const s = localStorage.getItem(k); return s ? (JSON.parse(s) as T) : v; } catch { return v; } };
let oturum: Oturum | null = oku<Oturum | null>(OTURUM, null);
let mesgul = false, hata = '', bekleyen = false;
const dinleyiciler = new Set<() => void>();
const haber = () => dinleyiciler.forEach((f) => f());
export const hesapDinle = (f: () => void) => { dinleyiciler.add(f); return () => { dinleyiciler.delete(f); }; };
export const hesapDurumu = (): HesapDurumu => ({ oturum: oturum ? { email: oturum.email } : null, sonEsitleme: Number(localStorage.getItem(SON) || 0), mesgul, hata, bekleyen });
const oturumYaz = (o: Oturum | null) => { oturum = o; if (o) localStorage.setItem(OTURUM, JSON.stringify(o)); else localStorage.removeItem(OTURUM); haber(); };

// ---------- kimlik (REST) ----------
const HATALAR: Record<string, string> = {
  EMAIL_EXISTS: 'Bu e-postayla zaten bir hesap var. "Giriş yap"ı deneyin.',
  INVALID_EMAIL: 'E-posta adresi geçerli değil.',
  WEAK_PASSWORD: 'Şifre en az 6 karakter olmalı.',
  MISSING_PASSWORD: 'Şifreyi yazın.',
  INVALID_LOGIN_CREDENTIALS: 'E-posta ya da şifre yanlış.',
  INVALID_PASSWORD: 'E-posta ya da şifre yanlış.',
  EMAIL_NOT_FOUND: 'Bu e-postayla bir hesap yok.',
  USER_DISABLED: 'Bu hesap kapatılmış.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Çok fazla deneme yapıldı. Biraz sonra yeniden deneyin.',
  OPERATION_NOT_ALLOWED: 'Hesap açma şu an kapalı.',
  CREDENTIAL_TOO_OLD_LOGIN_AGAIN: 'Güvenlik için yeniden giriş yapın.',
};
const hataMetni = (kod: string) => HATALAR[kod.split(' ')[0].split(':')[0]] || 'Bir sorun oldu. İnternet bağlantısını kontrol edip yeniden deneyin.';

const istek = async (url: string, init: RequestInit = {}, sure = 20_000) => {
  const ac = new AbortController(); const z = setTimeout(() => ac.abort(), sure);
  try { return await fetch(url, { ...init, signal: ac.signal }); } finally { clearTimeout(z); }
};

const kimlik = async (yol: string, govde: object) => {
  let r: Response;
  try { r = await istek(`https://identitytoolkit.googleapis.com/v1/accounts:${yol}?key=${HESAP_AYAR.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(govde) }); }
  catch { throw new Error(hataMetni('')); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(hataMetni(j?.error?.message || ''));
  return j;
};
const oturumKur = (j: { localId: string; email: string; idToken: string; refreshToken: string; expiresIn: string }) =>
  oturumYaz({ uid: j.localId, email: j.email, idToken: j.idToken, refreshToken: j.refreshToken, exp: Date.now() + Number(j.expiresIn || 3600) * 1000 });

let yenileniyor: Promise<string> | null = null;
/** Geçerli kimlik jetonu (süresi dolmak üzereyse yenilenir). Yenileme reddedilirse oturum kapanır. */
const jeton = async (zorla = false): Promise<string> => {
  if (!oturum) throw new Error('oturum yok');
  if (!zorla && oturum.exp - Date.now() > 120_000) return oturum.idToken;
  if (!yenileniyor) yenileniyor = (async () => {
    try {
      const r = await istek(`https://securetoken.googleapis.com/v1/token?key=${HESAP_AYAR.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(oturum!.refreshToken)}` });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { if (r.status === 400) { oturumYaz(null); } throw new Error(hataMetni(j?.error?.message || '')); }
      oturumYaz({ ...oturum!, idToken: j.id_token, refreshToken: j.refresh_token, exp: Date.now() + Number(j.expires_in || 3600) * 1000 });
      return j.id_token as string;
    } finally { yenileniyor = null; }
  })();
  return yenileniyor;
};

// ---------- veritabanı (REST) ----------
const db = async (yol: string, init: RequestInit = {}) => {
  const git = async (t: string) => istek(`${HESAP_AYAR.dbUrl}/kullanicilar/${oturum!.uid}${yol}.json?auth=${t}`, init, 60_000);
  let r = await git(await jeton());
  if (r.status === 401) r = await git(await jeton(true));
  if (!r.ok) throw new Error(`veritabanı ${r.status}`);
  return r.json();
};

// ---------- öğrenci verisi ----------
const profiller = (): Profile[] => oku<Profile[]>('profiles_v1', []);
// İlk açılışta kendiliğinden oluşan, adı değiştirilmemiş "Misafir" buluta gitmez (her cihazda bir tane çoğalmasın)
// Kimlik veritabanı kuralına uymalı (tools/hesap/database.rules.json); uymayan tek öğrenci bütün yamayı düşürmesin
const esitlenir = (p: Profile) => /^[A-Za-z0-9_-]{4,40}$/.test(p.id) && !(p.id.startsWith('guest_') && p.name === 'Misafir');

// Bilgilerim kartı (soyadı, anne-baba adı, veli telefonu) buluta gitmez, yalnız cihazda kalır (Kaan 2026-12-07);
// dosya yedeği taşır. Buluttan inen öğrenci yazılırken cihazdaki bu kayıt korunur.
const BULUTA_GITMEZ = ['bilgilerim_v1_'];
const bulutaGider = (k: string) => !BULUTA_GITMEZ.some((on) => k.startsWith(on));
const ogrenciVerisi = (p: Profile) => {
  const kayitlar: Record<string, string> = {};
  for (const k of ogrenciAnahtarlari(p.id).filter(bulutaGider).sort()) { const v = localStorage.getItem(k); if (v !== null) kayitlar[k] = v; }
  return JSON.stringify({ profil: p, kayitlar });
};
const ozet = (s: string) => { // FNV-1a 32 + uzunluk
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return `${(h >>> 0).toString(36)}.${s.length.toString(36)}`;
};
const ogrenciYaz = (v: string) => {
  const { profil, kayitlar } = JSON.parse(v) as { profil: Profile; kayitlar: Record<string, string> };
  ogrenciAnahtarlari(profil.id).filter(bulutaGider).forEach((k) => localStorage.removeItem(k));
  for (const [k, d] of Object.entries(kayitlar)) if (bulutaGider(k)) localStorage.setItem(k, d);
  const l = profiller(); const i = l.findIndex((x) => x.id === profil.id);
  if (i >= 0) l[i] = profil; else l.push(profil);
  localStorage.setItem('profiles_v1', JSON.stringify(l));
};
const ogrenciKaldir = (id: string) => {
  ogrenciVerisiniSil(id);
  localStorage.setItem('profiles_v1', JSON.stringify(profiller().filter((p) => p.id !== id)));
};

// Son eşitlemedeki özetler; hesaba bağlı (başka hesapla girilince sıfırdan başlar)
const esitOku = (): Record<string, string> => { const e = oku<{ uid?: string; h?: Record<string, string> }>(ESIT, {}); return oturum && e.uid === oturum.uid ? e.h || {} : {}; };
const esitYaz = (h: Record<string, string>) => localStorage.setItem(ESIT, JSON.stringify({ uid: oturum!.uid, h }));

// ---------- eşitleme ----------
let suren: Promise<number> | null = null;
/** Eşitler. indir=false iken buluttan gelen değişiklik uygulanmaz (bekleyen işaretlenir). Dönen: cihazda değişen öğrenci sayısı. */
export const esitle = (indir: boolean): Promise<number> => {
  if (!hesapAcik() || !oturum) return Promise.resolve(0);
  if (suren) return suren;
  suren = (async () => {
    mesgul = true; haber();
    let degisen = 0;
    try {
      const bulut = ((await db('/ozet')) || {}) as Record<string, { h: string }>;
      const S = esitOku();
      const yerel = new Map(profiller().filter(esitlenir).map((p) => { const v = ogrenciVerisi(p); return [p.id, { v, h: ozet(v) }]; }));
      const yamalar: Record<string, unknown> = {};
      const yeniS: Record<string, string> = { ...S };
      let gelecek = false;
      for (const id of new Set([...yerel.keys(), ...Object.keys(bulut), ...Object.keys(S)])) {
        const L = yerel.get(id), C = bulut[id]?.h, s = S[id];
        if (L && C === L.h) { yeniS[id] = L.h; continue; } // aynı
        const bulutDegisti = C !== s, yerelDegisti = !L ? s !== undefined : L.h !== s;
        if (L && (!bulutDegisti || yerelDegisti)) {
          // cihazdaki yeni ya da değişmiş (çakışmada cihaz kazanır)
          if (L.v.length > AZAMI) continue;
          yamalar[`ogrenciler/${id}`] = { v: L.v, t: { '.sv': 'timestamp' } };
          yamalar[`ozet/${id}`] = { h: L.h, t: { '.sv': 'timestamp' } };
          yeniS[id] = L.h;
        } else if (!L && C !== undefined && s !== undefined && !bulutDegisti) {
          // bu cihazda silindi → buluttan da sil
          yamalar[`ogrenciler/${id}`] = null; yamalar[`ozet/${id}`] = null; delete yeniS[id];
        } else if (C === undefined && s !== undefined && L && !yerelDegisti) {
          // başka cihazda silindi
          if (indir) { ogrenciKaldir(id); delete yeniS[id]; degisen++; } else gelecek = true;
        } else if (C !== undefined) {
          // bulutta yeni ya da değişmiş
          if (indir) {
            const o = (await db(`/ogrenciler/${id}`)) as { v?: string } | null;
            if (o?.v) { ogrenciYaz(o.v); yeniS[id] = C; degisen++; }
          } else gelecek = true;
        } else delete yeniS[id];
      }
      if (Object.keys(yamalar).length) await db('', { method: 'PATCH', body: JSON.stringify(yamalar) });
      esitYaz(yeniS);
      localStorage.setItem(SON, String(Date.now()));
      bekleyen = gelecek; hata = '';
    } catch (e) {
      hata = oturum ? 'Eşitlenemedi. İnternet bağlantısını kontrol edin.' : 'Oturum kapandı. Yeniden giriş yapın.';
      console.warn('hesap eşitleme', e);
    } finally { mesgul = false; suren = null; haber(); }
    return degisen;
  })();
  return suren;
};

// ---------- hesap işlemleri ----------
export const ONAY_METNI = 'Öğrencilerimin adı, yaşı ve uygulamadaki çalışma kayıtlarının, hesabım aracılığıyla Google Firebase sunucularında (Avrupa Birliği, Belçika) saklanmasına ve cihazlarım arasında aktarılmasına açık rıza veriyorum. Hesabımı sildiğimde bu bilgiler de silinir.';

export const hesapAc = async (email: string, sifre: string) => {
  oturumKur(await kimlik('signUp', { email: email.trim(), password: sifre, returnSecureToken: true }));
  await db('/onay', { method: 'PUT', body: JSON.stringify({ t: { '.sv': 'timestamp' }, metin: ONAY_METNI }) }).catch(() => {});
  return esitle(true);
};
export const girisYap = async (email: string, sifre: string) => {
  oturumKur(await kimlik('signInWithPassword', { email: email.trim(), password: sifre, returnSecureToken: true }));
  return esitle(true);
};
export const sifreSifirla = async (email: string) => { await kimlik('sendOobCode', { requestType: 'PASSWORD_RESET', email: email.trim() }); };
/** Çıkış: bu cihazdaki öğrenciler kalır, yalnız eşitleme durur */
export const cikisYap = () => { oturumYaz(null); bekleyen = false; hata = ''; haber(); };
/** Hesabı ve buluttaki bütün öğrenci verisini siler (cihazdaki öğrenciler kalır). Şifre yeniden sorulur. */
export const hesabiSil = async (sifre: string) => {
  if (!oturum) return;
  oturumKur(await kimlik('signInWithPassword', { email: oturum.email, password: sifre, returnSecureToken: true }));
  await db('', { method: 'DELETE' });
  await kimlik('delete', { idToken: oturum!.idToken });
  localStorage.removeItem(ESIT); localStorage.removeItem(SON);
  cikisYap();
};

// ---------- açılış ----------
let kuruldu = false;
/** main.tsx: açılışta buluttan çeker (değişen varsa sayfa yenilenir), sonra dakikada bir ve uygulama arka plana geçince yükler */
export const hesapBaslat = () => {
  if (kuruldu || !hesapAcik()) return; kuruldu = true;
  if (oturum) void esitle(true).then((n) => { if (n > 0) location.reload(); });
  setInterval(() => { if (oturum && document.visibilityState === 'visible') void esitle(false); }, 60_000);
  const arkaPlan = () => { if (oturum) void esitle(false); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') arkaPlan(); });
  window.addEventListener('pagehide', arkaPlan);
};
