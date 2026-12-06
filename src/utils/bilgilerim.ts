// Bilgilerim (Güvenlik, Gökhan Hoca 2026-12-05): veli/öğretmen bir kez çocuğun adını, anne-baba adını, telefonu girer;
// çocuk "Adın ne?" sorularıyla çalışır. Yalnız bu cihazda kalır, hiçbir yere gönderilmez.
export interface Bilgiler { ad?: string; soyad?: string; anne?: string; baba?: string; telefon?: string }
const anahtar = (p: string) => `bilgilerim_v1_${p}`;
export const bilgileriOku = (p: string): Bilgiler => { try { return JSON.parse(localStorage.getItem(anahtar(p)) || '{}'); } catch { return {}; } };
export const bilgileriYaz = (p: string, b: Bilgiler) => { try { localStorage.setItem(anahtar(p), JSON.stringify(b)); } catch { /* yok say */ } };
/** Telefonda yalnız rakamlar (0 ile başlayan 11 hane beklenir ama zorlanmaz) */
export const telefonRakam = (t?: string) => (t || '').replace(/\D/g, '').slice(0, 11);
/** Okumak için: 0532 123 45 67 */
export const telefonGoster = (t?: string) => { const r = telefonRakam(t); return r.length === 11 ? `${r.slice(0, 4)} ${r.slice(4, 7)} ${r.slice(7, 9)} ${r.slice(9)}` : r; };
