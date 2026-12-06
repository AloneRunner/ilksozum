import React from 'react';
import { imageData } from '../../services/database/imageData.ts';
import { nesneUrl } from '../../services/nesneGorsel.ts';
import type { Odul } from '../../utils/oduller.ts';

// Ödül görseli: ödülün adı nesne görsellerinden biriyle eşleşirse o görsel (Ayran, Simit, Top, Pizza…); yoksa emoji
let sozluk: Map<string, string> | null = null;
const kucuk = (s: string) => s.toLocaleLowerCase('tr-TR').trim();
export const odulGorseli = (o: Odul): string | undefined => {
  if (o.gorsel) return o.gorsel;
  if (!sozluk) {
    sozluk = new Map();
    for (const i of imageData) {
      const k = kucuk(String(i.word || ''));
      if (!k || sozluk.has(k)) continue;
      const url = nesneUrl(i.imageUrl);
      if (url && url.endsWith('.webp')) sozluk.set(k, url);
    }
  }
  return sozluk.get(kucuk(o.ad));
};

const EMOJI: [RegExp, string][] = [
  [/sinema/i, '🎬'], [/bowling/i, '🎳'], [/bisiklet/i, '🚲'], [/uçurtma/i, '🪁'], [/mangal/i, '🍖'], [/pasta/i, '🎂'], [/top/i, '⚽'],
  [/dondurma/i, '🍦'], [/çikolata/i, '🍫'], [/pizza/i, '🍕'], [/hamburger/i, '🍔'], [/tost/i, '🥪'], [/simit|poğaça/i, '🥯'],
  [/ayran|süt/i, '🥛'], [/suyu/i, '🧃'], [/dürüm|lahmacun|köfte/i, '🌯'], [/park|bahçe/i, '🛝'], [/tablet|oyun/i, '🎮'],
];
export const odulEmoji = (ad: string) => EMOJI.find(([r]) => r.test(ad))?.[1] || '🎁';

export const OdulResmi: React.FC<{ odul: Odul; className?: string; emojiBoy?: string }> = ({ odul, className = '', emojiBoy = 'text-3xl' }) => {
  const url = odulGorseli(odul);
  return url
    ? <img src={url} alt="" draggable={false} className={`object-cover ${className}`} />
    : <span className={`flex items-center justify-center bg-amber-50 ${className}`} aria-hidden><span className={`leading-none ${emojiBoy}`}>{odulEmoji(odul.ad)}</span></span>;
};

/** Yıldız sırası: dolu = kazanılan (en çok gerekli kadar), boş = kalan */
export const YildizSirasi: React.FC<{ var: number; gerekli: number; boy?: string }> = ({ var: v, gerekli, boy = 'text-base' }) => (
  <span className={`inline-flex flex-wrap gap-0.5 ${boy}`} aria-label={`${Math.min(v, gerekli)} / ${gerekli} yıldız`}>
    {Array.from({ length: gerekli }, (_, i) => <span key={i} className={i < v ? '' : 'opacity-25 grayscale'}>⭐</span>)}
  </span>
);
