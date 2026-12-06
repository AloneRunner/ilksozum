import React from 'react';
import { SecimOyunu, karistir, type Tur } from './ozelOrtak.tsx';
import { kelimeGorseli } from '../../services/kelimeGorseli.ts';
import { TEHLIKE_SORU, TEHLIKE_TEKRAR, TEHLIKELILER } from '../../data/hocaIcerik2.ts';

// Güvenlik (Gökhan Hoca 2026-12-05). Bu Tehlikeli mi?: iki (üst düzeyde üç) resim, tehlikeli olana dokun.
// Yanlışta ceza sesi yok, yalnız "Tekrar bak." Resmi olmayan eşya çıkmaz (balkon resmi tehlikeyi anlatmıyor).
// Kelime görseli olmayan kibrit ve deterjan için Tehlikeli/Güvenli kavramının çizimleri kullanılır.
const GOSTERME = new Set(['balkon']);
const EK_GORSEL: Record<string, string> = { kibrit: '/images/ozel/cift/tg-kibrit.webp', deterjan: '/images/ozel/cift/tg-deterjan.webp',
  'açık pencere': '/images/ozel/cift/acik-pencere-a.webp', 'sıcak çorba': '/images/ozel/cift/sicak-corba-a.webp', 'sıcak çay': '/images/ozel/cift/sicak-cay-a.webp' };
const GUVENLI = ['top', 'kitap', 'elma', 'yastık', 'çorap', 'balon', 'oyuncak ayı', 'şapka', 'muz', 'havlu', 'kalem', 'bardak'];

export const BuTehlikeliMi: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <SecimOyunu oyunId="tehlikeli" sayacAdi="Bu Tehlikeli mi?" baslik="Bu Tehlikeli mi?" emoji="⚠️" onBack={onBack}
    secenekSayilari={[2, 3]} yanlisSoz={TEHLIKE_TEKRAR}
    turlariKur={(n) => {
      const tehlike = TEHLIKELILER.filter((t) => !GOSTERME.has(t.kelime)).map((t) => ({ ...t, url: EK_GORSEL[t.kelime] || kelimeGorseli(t.kelime) })).filter((t) => t.url);
      const guvenli = GUVENLI.map((k) => ({ k, url: kelimeGorseli(k) })).filter((x) => x.url);
      return karistir(tehlike).map((t): Tur => {
        const diger = karistir(guvenli).slice(0, n - 1).map((x) => ({ id: x.k, url: x.url! }));
        return { soru: TEHLIKE_SORU, secenekler: karistir([{ id: t.kelime, url: t.url! }, ...diger]), dogruId: t.kelime, dogruSoz: t.dogru };
      });
    }} />
);
