// Etkinlik arama (Kaan 2026-12-14: "çok fazla etkinliğimiz var, bir oyunu bulamadım"). Ana menüdeki kutudan açılır.
// Bütün beceri menülerindeki öğeler ve Kavramlar etkinlikleri adına, açıklamasına ve bölüm adına göre aranır.
// Türkçe harfsiz yazılsa da bulunur ("sira" → "Sıra Beklerim"). Seçilen öğe kendi menüsünden açılmış gibi açılır.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BECERILER, ogeAnahtari } from '../data/beceriMenu.ts';
import { buildTabs } from './ConceptActivitiesMenuScreen.tsx';
import { getCurrentLanguage } from '../i18n/index.ts';

const sade = (s: string) => s.toLocaleLowerCase('tr-TR')
  .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');

// Çalışma Kâğıtları'nın kendi ayar ekranı olan bölümleri (WorksheetCenterScreen OZEL ile aynı kimlikler)
const KAGITLAR: [string, string, string, string][] = [
  ['yazi', '📝', 'Yazı Defteri', 'Çizgi, rakam, harf yazma: örnek, silik, kendin yaz'],
  ['fineMotor', '✏️', 'Çizgi, Makas ve Boyama kâğıtları', 'Çizgi çalışması, makas basamakları, boyama'],
  ['kes', '✂️', 'Kes, Yapıştır, Sırala kâğıtları', 'Resimleri kes, sırayla yapıştır'],
  ['matching', '🧩', 'Eşleştirme kâğıtları', 'Gölge, parça-bütün, yavrusu'],
  ['saat', '🕒', 'Saat kâğıtları', 'Saat kaç, ibreleri çiz'],
  ['okuma', '📖', 'Okuma ders kâğıtları', 'ELAKİN, ANETİL, Hece Okuma'],
  ['kart', '🃏', 'Kart Atölyesi', 'PECS ve kelime kartları, görsel program'],
];

interface Sonuc { anahtar: string; emoji: string; baslik: string; alt: string; yer: string; hedef: string; metin: string }

const sonuclar = (isTr: boolean): Sonuc[] => {
  const l: Sonuc[] = [];
  // Ana kartların kendileri (Kelimeler ve Kavramlar beceri menüsünde değil)
  l.push({ anahtar: 'k:kelimeler', emoji: '🍎', baslik: 'Kelimeler', alt: 'Hayvanlar, meyveler, eşyalar', yer: 'Ana sayfa', hedef: 'objectCategories', metin: '' });
  l.push({ anahtar: 'k:kavramlar', emoji: '💡', baslik: 'Kavramlar', alt: 'Renk, boyut, konum, miktar, zaman', yer: 'Ana sayfa', hedef: 'conceptActivities', metin: '' });
  for (const b of BECERILER) {
    l.push({ anahtar: `b:${b.id}`, emoji: b.emoji, baslik: b.baslik, alt: b.alt, yer: 'Ana sayfa', hedef: b.id, metin: '' });
    for (const g of b.ogeler) {
      if (g.sadeceTr && !isTr) continue;
      const a = ogeAnahtari(g);
      l.push({ anahtar: `${b.id}|${a}`, emoji: g.emoji, baslik: g.baslik, alt: g.alt, yer: g.bolum ? `${b.baslik} › ${g.bolum}` : b.baslik, hedef: `devam|${b.id}|${a}`, metin: '' });
    }
  }
  try {
    for (const tab of buildTabs(getCurrentLanguage())) for (const a of tab.activities) {
      l.push({ anahtar: `kv:${a.type}`, emoji: '💡', baslik: a.title, alt: a.subtitle, yer: `Kavramlar › ${tab.name}`, hedef: `kavram|${a.type}`, metin: '' });
    }
  } catch { /* kavram listesi kurulamazsa yalnız beceriler */ }
  // Ana sayfadaki beceri dışı kartlar
  l.push({ anahtar: 'k:5n1k', emoji: '❓', baslik: '5N1K', alt: 'Kim, ne, nerede, ne zaman, neden, nasıl', yer: 'Ana sayfa', hedef: 'besNBirK', metin: 'soru' });
  l.push({ anahtar: 'k:aile', emoji: '👨‍👩‍👧', baslik: 'Aile Köşesi', alt: 'Aile rehberi, Evde Yapalım, fırsat yaratma', yer: 'Ana sayfa', hedef: 'aile', metin: 'ebeveyn anne baba oneri ipucu' });
  // İfade Kartları sekmeleri ve çalışma kâğıtları (Kaan: "ağrıyor yazdım, çıkmadı"). Açılınca o sekme / kâğıt gelir.
  if (isTr) {
    l.push({ anahtar: 'i:ifade', emoji: '💬', baslik: 'İfade Kartları (AAC)', alt: 'Kartlara dokun, cümle kur', yer: 'Ana sayfa', hedef: 'ifade', metin: 'iletisim konusma' });
    l.push({ anahtar: 'i:agri', emoji: '🩹', baslik: 'Neresi ağrıyor?', alt: 'Vücutta ağrıyan yeri göster: baş, diş, karın…', yer: 'İfade Kartları', hedef: 'ifade|agri', metin: 'agri acimak hasta vucut haritasi' });
    l.push({ anahtar: 'i:sik', emoji: '⭐', baslik: 'Sık kullanılan kartlar', alt: 'En çok kullanılan ifade kartları', yer: 'İfade Kartları', hedef: 'ifade|sik', metin: '' });
    l.push({ anahtar: 'w:merkez', emoji: '🖨️', baslik: 'Çalışma Kâğıtları', alt: 'Yazdırılabilir PDF sayfaları', yer: 'Ana sayfa', hedef: 'kagit|menu', metin: 'pdf yazdir' });
    for (const [id, emoji, baslik, alt] of KAGITLAR) l.push({ anahtar: `w:${id}`, emoji, baslik, alt, yer: 'Çalışma Kâğıtları', hedef: `kagit|${id}`, metin: 'pdf yazdir kagit' });
  }
  // Aynı öğe iki menüde olabilir: ilkini tut
  const gorulen = new Set<string>();
  return l.filter((x) => { const k = `${x.baslik}|${x.yer}`; if (gorulen.has(k)) return false; gorulen.add(k); return true; })
    .map((x) => ({ ...x, metin: sade(`${x.baslik} ${x.alt} ${x.yer} ${x.metin}`) }));
};

const AramaEkrani: React.FC<{ onSec: (hedef: string) => void; onKapat: () => void }> = ({ onSec, onKapat }) => {
  const isTr = getCurrentLanguage() === 'tr';
  const hepsi = useMemo(() => sonuclar(isTr), [isTr]);
  const [q, setQ] = useState('');
  const kutu = useRef<HTMLInputElement>(null);
  useEffect(() => { const z = setTimeout(() => kutu.current?.focus(), 50); return () => clearTimeout(z); }, []);
  const kelimeler = sade(q.trim()).split(/\s+/).filter(Boolean);
  const bulunan = kelimeler.length === 0 ? [] : hepsi
    .filter((x) => kelimeler.every((k) => x.metin.includes(k)))
    .sort((a, b) => Number(!sade(a.baslik).startsWith(kelimeler[0])) - Number(!sade(b.baslik).startsWith(kelimeler[0])))
    .slice(0, 40);
  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-slate-50/95 backdrop-blur-sm" role="dialog" aria-label="Etkinlik ara">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-2 p-3">
        <div className="flex flex-1 items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow ring-2 ring-sky-300">
          <span aria-hidden>🔍</span>
          <input ref={kutu} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Etkinlik ara: sıra, renk, saat, labirent…"
            className="w-full bg-transparent text-lg font-bold text-slate-800 outline-none" enterKeyHint="search"
            onKeyDown={(e) => { if (e.key === 'Enter' && bulunan[0]) onSec(bulunan[0].hedef); if (e.key === 'Escape') onKapat(); }} />
          {q && <button onClick={() => setQ('')} className="text-slate-400" aria-label="Temizle">✕</button>}
        </div>
        <button onClick={onKapat} className="rounded-2xl bg-white px-4 py-2.5 font-black text-slate-600 shadow active:scale-95">Kapat</button>
      </div>
      <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-3 pb-6">
        {kelimeler.length === 0 && <p className="mt-6 text-center text-sm font-semibold text-slate-500">Etkinliğin adından bir kelime yazın. Türkçe harf şart değil.</p>}
        {kelimeler.length > 0 && bulunan.length === 0 && <p className="mt-6 text-center text-sm font-semibold text-slate-500">"{q}" ile eşleşen etkinlik yok. Başka bir kelime deneyin.</p>}
        <ul className="space-y-2">
          {bulunan.map((x) => (
            <li key={x.anahtar}>
              <button onClick={() => onSec(x.hedef)} className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-sm ring-1 ring-slate-100 active:scale-[.99]">
                <span className="text-3xl" aria-hidden>{x.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-black text-slate-800">{x.baslik}</span>
                  <span className="block truncate text-xs text-slate-500">{x.alt}</span>
                  <span className="block text-[11px] font-bold text-sky-600">{x.yer}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AramaEkrani;
