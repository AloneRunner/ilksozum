import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OyunCercevesi, Kutlama, neseliMelodi, useSeviye } from '../oyunKiti/OyunKiti.tsx';
import { speak, playEffect } from '../../services/speechService.ts';

// Boyama (yeniden, Kaan 2026-10-08: "şekil boyama, kurallı boyama kötüydü"). Parmakla sürtmek yerine
// "renk seç → bölgeye dokun → dolsun": küçük ve ince motoru zayıf çocuklar için. Kalın çizgili sade resimler.
// serbest (Şekil Boyama): her renk serbest, renk adı söylenir. kurallı (Kurallı Boyama): örnekteki gibi boya;
// yanlış renk boyamaz (bölge sallanır), iki yanlıştan sonra doğru renk parlar.
const RENK: Record<string, [string, string]> = {
  kirmizi: ['#ef4444', 'Kırmızı'], mavi: ['#3b82f6', 'Mavi'], sari: ['#facc15', 'Sarı'], yesil: ['#22c55e', 'Yeşil'],
  turuncu: ['#f97316', 'Turuncu'], mor: ['#a855f7', 'Mor'], pembe: ['#f472b6', 'Pembe'], kahve: ['#92400e', 'Kahverengi'],
  acikmavi: ['#93c5fd', 'Açık mavi'], siyah: ['#1f2937', 'Siyah'],
};
interface Bolge { d: string; renk: string }
// Boyama bitince resim canlanır (Kaan, 2026-10-08: "boyuyorsun, sonra çizgi film gibi oluyor"):
// tum = bütün resmin hareketi, bolge = tek bölgenin hareketi, ekler = resme gelen emoji (kuş, kelebek, kabarcık)
interface Canlanma { tum?: string; bolge?: Record<number, React.CSSProperties>; ekler?: { e: string; x: string; y: string; anim: string; boy?: string }[] }
interface Resim { ad: string; bolgeler: Bolge[]; cizgi?: string; canlan?: Canlanma } // cizgi: boyanmayan ayrıntılar (göz, ip)
const don = (sn: number, merkez?: string): React.CSSProperties => ({ animation: `ok-don ${sn}s linear infinite`, transformBox: merkez ? 'view-box' : 'fill-box', transformOrigin: merkez || 'center' });

const daire = (cx: number, cy: number, r: number) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
const elips = (cx: number, cy: number, rx: number, ry: number) => `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
const isinlar = (() => { let d = ''; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, b = a + 0.18, c = a - 0.18; d += `M ${100 + Math.cos(c) * 50} ${100 + Math.sin(c) * 50} L ${100 + Math.cos(a) * 80} ${100 + Math.sin(a) * 80} L ${100 + Math.cos(b) * 50} ${100 + Math.sin(b) * 50} Z `; } return d; })();
const yapraklar = [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return daire(100 + Math.cos(a) * 30, 80 + Math.sin(a) * 30, 20); });

const RESIMLER: Resim[] = [
  { ad: 'Güneş', bolgeler: [{ d: 'M0 0 H200 V200 H0 Z', renk: 'acikmavi' }, { d: isinlar, renk: 'turuncu' }, { d: daire(100, 100, 42), renk: 'sari' }],
    cizgi: 'M84 92 v6 M116 92 v6 M82 112 q18 16 36 0', canlan: { bolge: { 1: don(6, '100px 100px') }, ekler: [{ e: '🐦', x: '0%', y: '12%', anim: 'ok-ucus 3.2s ease-in-out' }] } },
  { ad: 'Ev', bolgeler: [{ d: 'M0 0 H200 V160 H0 Z', renk: 'acikmavi' }, { d: 'M0 160 H200 V200 H0 Z', renk: 'yesil' }, { d: 'M45 95 H155 V165 H45 Z', renk: 'sari' },
    { d: 'M33 97 L100 40 L167 97 Z', renk: 'kirmizi' }, { d: 'M88 122 H114 V165 H88 Z', renk: 'kahve' }, { d: 'M56 108 H80 V130 H56 Z', renk: 'mavi' }, { d: 'M122 108 H146 V130 H122 Z', renk: 'mavi' }], canlan: { ekler: [{ e: '🐦', x: '0%', y: '6%', anim: 'ok-ucus 3s ease-in-out' }, { e: '🦋', x: '12%', y: '70%', anim: 'ok-kelebek 3s ease-in-out' }] } },
  { ad: 'Çiçek', bolgeler: [{ d: 'M95 110 H105 V190 H95 Z', renk: 'yesil' }, { d: elips(124, 150, 20, 9), renk: 'yesil' }, ...yapraklar.map((d) => ({ d, renk: 'pembe' })), { d: daire(100, 80, 17), renk: 'sari' }], canlan: { tum: 'ok-ruzgar 1.2s ease-in-out infinite', ekler: [{ e: '🦋', x: '20%', y: '40%', anim: 'ok-kelebek 3s ease-in-out' }, { e: '🐝', x: '65%', y: '15%', anim: 'ok-yuz 1s ease-in-out infinite' }] } },
  { ad: 'Balık', bolgeler: [{ d: 'M0 0 H200 V200 H0 Z', renk: 'mavi' }, { d: 'M150 100 L190 70 L190 130 Z', renk: 'sari' }, { d: elips(95, 100, 60, 38), renk: 'turuncu' }, { d: 'M80 64 L105 40 L115 66 Z', renk: 'sari' }],
    cizgi: `${daire(62, 92, 5)} M70 112 q10 6 18 0`, canlan: { tum: 'ok-yuz 1.4s ease-in-out infinite', ekler: [0, 1, 2].map((i) => ({ e: '🫧', x: `${20 + i * 12}%`, y: '55%', anim: `ok-kabarcik 1.6s ${i * 0.4}s ease-out infinite`, boy: '1.6rem' })) } },
  { ad: 'Araba', bolgeler: [{ d: 'M0 150 H200 V200 H0 Z', renk: 'yesil' }, { d: 'M60 75 H130 L150 105 H45 Z', renk: 'acikmavi' }, { d: 'M20 105 H180 Q190 105 190 115 V140 H10 V115 Q10 105 20 105 Z', renk: 'kirmizi' },
    { d: daire(55, 145, 18), renk: 'siyah' }, { d: daire(145, 145, 18), renk: 'siyah' }], canlan: { bolge: Object.fromEntries([1, 2, 3, 4].map((i) => [i, { animation: 'ok-sur 3s ease-in 0.3s forwards', transformBox: 'view-box' } as React.CSSProperties])), ekler: [{ e: '💨', x: '0%', y: '58%', anim: 'ok-kabarcik 1s ease-out infinite', boy: '2rem' }] } },
  { ad: 'Elma', bolgeler: [{ d: 'M100 60 C60 40 25 75 35 120 C45 165 80 180 100 165 C120 180 155 165 165 120 C175 75 140 40 100 60 Z', renk: 'kirmizi' },
    { d: 'M102 58 C110 35 135 30 145 38 C135 52 118 58 102 58 Z', renk: 'yesil' }, { d: 'M96 62 L94 35 H102 L102 60 Z', renk: 'kahve' }], canlan: { tum: 'ok-zipla .6s ease-in-out infinite', ekler: [{ e: '🐛', x: '62%', y: '42%', anim: 'ok-yuz 1s ease-in-out infinite' }] } },
  { ad: 'Ağaç', bolgeler: [{ d: 'M0 170 H200 V200 H0 Z', renk: 'yesil' }, { d: 'M88 110 H112 V175 H88 Z', renk: 'kahve' },
    { d: `${daire(100, 70, 40)} ${daire(70, 95, 30)} ${daire(130, 95, 30)}`, renk: 'yesil' }, { d: daire(85, 70, 7), renk: 'kirmizi' }, { d: daire(120, 90, 7), renk: 'kirmizi' }], canlan: { tum: 'ok-ruzgar 1.4s ease-in-out infinite', ekler: [{ e: '🐦', x: '0%', y: '5%', anim: 'ok-ucus 3.2s ease-in-out' }, { e: '🐿️', x: '58%', y: '72%', anim: 'ok-zipla .5s ease-in-out infinite' }] } },
  { ad: 'Balonlar', bolgeler: [{ d: elips(60, 70, 30, 38), renk: 'kirmizi' }, { d: elips(110, 55, 30, 38), renk: 'mavi' }, { d: elips(150, 90, 30, 38), renk: 'sari' }],
    cizgi: 'M60 108 Q70 150 100 185 M110 93 Q105 140 100 185 M150 128 Q130 160 100 185', canlan: { tum: 'ok-uc 3.2s ease-in 0.2s forwards' } },
];

// ---- 2026-12-05 (Gökhan Hoca: "boyama çok az"): yeni resimler ve geometrik şekiller ----
const sektor = (cx: number, cy: number, r: number, a1: number, a2: number) => {
  const p = (a: number) => `${(cx + Math.cos((a * Math.PI) / 180) * r).toFixed(1)} ${(cy + Math.sin((a * Math.PI) / 180) * r).toFixed(1)}`;
  return `M ${cx} ${cy} L ${p(a1)} A ${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${p(a2)} Z`;
};
const yildizYol = (cx: number, cy: number, R: number, r: number) => `M ${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r : R; return `${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`; }).join(' L ')} Z`;
const kalpYol = (cx: number, cy: number, k: number) => `M ${cx} ${cy + 30 * k} C ${cx - 40 * k} ${cy + 5 * k} ${cx - 42 * k} ${cy - 30 * k} ${cx - 20 * k} ${cy - 32 * k} C ${cx - 8 * k} ${cy - 33 * k} ${cx} ${cy - 22 * k} ${cx} ${cy - 18 * k} C ${cx} ${cy - 22 * k} ${cx + 8 * k} ${cy - 33 * k} ${cx + 20 * k} ${cy - 32 * k} C ${cx + 42 * k} ${cy - 30 * k} ${cx + 40 * k} ${cy + 5 * k} ${cx} ${cy + 30 * k} Z`;
const dikd = (x: number, y: number, w: number, h: number) => `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
const YENI_RESIMLER: Resim[] = [
  { ad: 'Şekiller', bolgeler: [{ d: daire(55, 60, 38), renk: 'kirmizi' }, { d: dikd(110, 25, 70, 70), renk: 'mavi' }, { d: 'M100 115 L150 185 L50 185 Z', renk: 'sari' }], canlan: { tum: 'ok-zipla .7s ease-in-out infinite' } },
  { ad: 'Şekiller', bolgeler: [{ d: yildizYol(60, 70, 48, 20), renk: 'sari' }, { d: kalpYol(145, 75, 1.2), renk: 'kirmizi' }, { d: dikd(35, 140, 130, 45), renk: 'yesil' }], canlan: { bolge: { 0: don(4) } } },
  { ad: 'Dondurma', bolgeler: [{ d: 'M68 105 L132 105 L100 190 Z', renk: 'turuncu' }, { d: daire(100, 88, 34), renk: 'pembe' }, { d: daire(100, 52, 28), renk: 'kahve' }, { d: daire(104, 22, 10), renk: 'kirmizi' }],
    cizgi: 'M78 120 L118 120 M84 140 L113 140 M90 160 L108 160', canlan: { tum: 'ok-ruzgar 1s ease-in-out infinite' } },
  { ad: 'Salyangoz', bolgeler: [{ d: 'M0 170 H200 V200 H0 Z', renk: 'yesil' }, { d: 'M30 170 Q30 140 70 140 H150 Q175 140 178 118 L186 120 Q186 170 150 170 Z', renk: 'sari' }, { d: daire(95, 110, 42), renk: 'turuncu' }],
    cizgi: 'M95 110 m-6 0 a6 6 0 1 1 12 0 a14 14 0 1 1 -26 0 a22 22 0 1 1 42 0 a30 30 0 1 1 -58 0 M176 118 L170 92 M184 118 L192 94', canlan: { tum: 'ok-yuz 2s ease-in-out infinite' } },
  { ad: 'Ev', bolgeler: [{ d: 'M0 175 H200 V200 H0 Z', renk: 'yesil' }, { d: dikd(45, 95, 110, 80), renk: 'sari' }, { d: 'M35 97 L100 40 L165 97 Z', renk: 'kirmizi' }, { d: dikd(88, 130, 26, 45), renk: 'kahve' }, { d: daire(66, 122, 13), renk: 'mavi' }, { d: daire(170, 30, 18), renk: 'sari' }],
    canlan: { bolge: { 5: don(5) }, ekler: [{ e: '🐦', x: '0%', y: '8%', anim: 'ok-ucus 3s ease-in-out' }] } },
  { ad: 'Kelebek', bolgeler: [{ d: 'M0 0 H200 V200 H0 Z', renk: 'acikmavi' }, { d: elips(62, 70, 40, 34), renk: 'mor' }, { d: elips(138, 70, 40, 34), renk: 'mor' }, { d: elips(68, 130, 30, 26), renk: 'pembe' }, { d: elips(132, 130, 30, 26), renk: 'pembe' },
    { d: daire(60, 68, 12), renk: 'sari' }, { d: daire(140, 68, 12), renk: 'sari' }, { d: elips(100, 100, 10, 52), renk: 'siyah' }],
    cizgi: 'M96 50 Q86 25 76 22 M104 50 Q114 25 124 22', canlan: { tum: 'ok-zipla .5s ease-in-out infinite', ekler: [{ e: '🌸', x: '4%', y: '78%', anim: 'ok-zipla 1s ease-in-out infinite' }] } },
  { ad: 'Gemi', bolgeler: [{ d: 'M0 0 H200 V150 H0 Z', renk: 'acikmavi' }, { d: 'M0 150 Q25 140 50 150 T100 150 T150 150 T200 150 V200 H0 Z', renk: 'mavi' }, { d: 'M30 125 H170 L150 160 H50 Z', renk: 'kahve' },
    { d: 'M98 118 V30 L45 118 Z', renk: 'sari' }, { d: 'M104 118 V40 L150 118 Z', renk: 'kirmizi' }, { d: 'M100 30 L100 16 L124 23 Z', renk: 'turuncu' }, { d: daire(165, 35, 16), renk: 'sari' }],
    cizgi: 'M101 30 V125', canlan: { tum: 'ok-yuz 1.6s ease-in-out infinite', ekler: [{ e: '🐬', x: '70%', y: '72%', anim: 'ok-zipla .8s ease-in-out infinite' }] } },
  { ad: 'Şemsiye', bolgeler: [{ d: 'M0 0 H200 V200 H0 Z', renk: 'acikmavi' }, { d: sektor(100, 100, 80, 180, 240), renk: 'kirmizi' }, { d: sektor(100, 100, 80, 240, 300), renk: 'sari' }, { d: sektor(100, 100, 80, 300, 360), renk: 'kirmizi' }, { d: dikd(96, 100, 8, 70), renk: 'kahve' }],
    cizgi: 'M100 170 q0 14 -13 14 q-11 0 -11 -11', canlan: { ekler: [0, 1, 2, 3].map((i) => ({ e: '💧', x: `${8 + i * 24}%`, y: '0%', anim: `ok-kabarcik 1.2s ${i * 0.3}s ease-in infinite reverse`, boy: '1.4rem' })) } },
  { ad: 'Kedi', bolgeler: [{ d: 'M150 150 Q190 140 180 90 Q176 80 170 92 Q178 130 145 138 Z', renk: 'turuncu' }, { d: elips(110, 150, 50, 36), renk: 'turuncu' }, { d: 'M48 50 L58 18 L78 44 Z', renk: 'turuncu' }, { d: 'M102 44 L122 18 L132 50 Z', renk: 'turuncu' },
    { d: daire(90, 75, 42), renk: 'turuncu' }, { d: 'M84 84 H96 L90 92 Z', renk: 'pembe' }],
    cizgi: `${daire(74, 70, 5)} ${daire(106, 70, 5)} M90 92 q-6 8 -14 4 M90 92 q6 8 14 4 M60 86 L36 82 M60 92 L36 96 M120 86 L144 82 M120 92 L144 96`, canlan: { bolge: { 0: { animation: 'ok-ruzgar .6s ease-in-out infinite', transformBox: 'fill-box', transformOrigin: '0% 100%' } } } },
  { ad: 'Roket', bolgeler: [{ d: 'M0 0 H200 V200 H0 Z', renk: 'siyah' }, { d: 'M75 70 H125 V150 H75 Z', renk: 'kirmizi' }, { d: 'M75 70 Q100 10 125 70 Z', renk: 'sari' }, { d: daire(100, 100, 13), renk: 'acikmavi' },
    { d: 'M75 120 L50 160 L75 150 Z', renk: 'mavi' }, { d: 'M125 120 L150 160 L125 150 Z', renk: 'mavi' }, { d: 'M82 150 H118 L100 190 Z', renk: 'turuncu' }],
    canlan: { tum: 'ok-uc 3s ease-in 0.2s forwards', ekler: [{ e: '⭐', x: '10%', y: '12%', anim: 'ok-zipla 1s ease-in-out infinite', boy: '1.4rem' }, { e: '⭐', x: '78%', y: '30%', anim: 'ok-zipla 1.3s ease-in-out infinite', boy: '1.2rem' }] } },
  { ad: 'Top', bolgeler: [0, 1, 2, 3, 4, 5].map((i) => ({ d: sektor(100, 100, 75, i * 60, i * 60 + 60), renk: ['kirmizi', 'sari', 'mavi', 'kirmizi', 'sari', 'mavi'][i] })).concat([{ d: daire(100, 100, 16), renk: 'yesil' }]),
    canlan: { tum: 'ok-zipla .5s ease-in-out infinite', bolge: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((i) => [i, don(2, '100px 100px')])) } },
  { ad: 'Tren', bolgeler: [{ d: 'M0 172 H200 V200 H0 Z', renk: 'kahve' }, { d: dikd(20, 95, 90, 55), renk: 'kirmizi' }, { d: dikd(70, 60, 40, 35), renk: 'mavi' }, { d: dikd(32, 65, 16, 30), renk: 'siyah' },
    { d: dikd(118, 105, 64, 45), renk: 'sari' }, { d: daire(42, 157, 14), renk: 'siyah' }, { d: daire(88, 157, 14), renk: 'siyah' }, { d: daire(150, 157, 14), renk: 'siyah' }],
    cizgi: 'M110 128 H118 M80 70 H100 V85 H80 Z', canlan: { tum: 'ok-sur 3.2s ease-in 0.3s forwards', ekler: [{ e: '💨', x: '10%', y: '12%', anim: 'ok-kabarcik 1s ease-out infinite', boy: '2rem' }] } },
  { ad: 'Uçurtma', bolgeler: [{ d: 'M0 0 H200 V200 H0 Z', renk: 'acikmavi' }, { d: 'M100 15 L60 70 L100 70 Z', renk: 'kirmizi' }, { d: 'M100 15 L140 70 L100 70 Z', renk: 'sari' }, { d: 'M60 70 L100 130 L100 70 Z', renk: 'mavi' }, { d: 'M140 70 L100 130 L100 70 Z', renk: 'yesil' },
    { d: 'M96 150 L84 142 L84 158 Z M104 150 L116 142 L116 158 Z', renk: 'mor' }, { d: 'M86 172 L74 164 L74 180 Z M94 172 L106 164 L106 180 Z', renk: 'turuncu' }, { d: daire(30, 30, 16), renk: 'sari' }],
    cizgi: 'M100 130 Q110 140 100 150 Q90 162 90 172 Q88 185 70 196', canlan: { tum: 'ok-ruzgar 1.2s ease-in-out infinite' } },
  { ad: 'Robot', bolgeler: [{ d: dikd(65, 20, 70, 50), renk: 'acikmavi' }, { d: daire(85, 45, 9), renk: 'sari' }, { d: daire(115, 45, 9), renk: 'sari' }, { d: dikd(55, 78, 90, 70), renk: 'mavi' }, { d: yildizYol(100, 112, 18, 8), renk: 'kirmizi' },
    { d: dikd(25, 85, 24, 50), renk: 'turuncu' }, { d: dikd(151, 85, 24, 50), renk: 'turuncu' }, { d: dikd(65, 152, 24, 38), renk: 'mor' }, { d: dikd(111, 152, 24, 38), renk: 'mor' }],
    cizgi: 'M100 20 V8 M88 60 H112', canlan: { tum: 'ok-zipla .5s ease-in-out infinite' } },
];
const TUM_RESIMLER = [...RESIMLER, ...YENI_RESIMLER];
// Düzey (useSeviye 'boyama'): bölge sayısına göre 1: en çok 4, 2: 5–7, 3: 8 ve üstü
const DUZEY_RESIMLERI = [0, 1, 2].map((d) => TUM_RESIMLER.filter((r) => { const n = r.bolgeler.length; return d === 0 ? n <= 4 : d === 1 ? n >= 5 && n <= 7 : n >= 8; }));

interface Props { currentCard: number; totalCards: number; onAdvance: (dogru: boolean) => Promise<void> | void; onBack: () => void; kurallı?: boolean }

const BoyamaEkrani: React.FC<Props> = ({ currentCard, totalCards, onAdvance, onBack, kurallı }) => {
  const { seviye, basari, zorlandi } = useSeviye(kurallı ? 'boyamaKurallı' : 'boyama', 2);
  const [elleDuzey, setElleDuzey] = useState<number | null>(null);
  const duzey = elleDuzey ?? seviye;
  const [kayma] = useState(() => Math.floor(Math.random() * 10));
  const liste = DUZEY_RESIMLERI[duzey];
  const resim = liste[(currentCard - 1 + kayma) % liste.length];
  // Sürerek boyama (el becerisi için ikinci mod): parmak sürüldükçe yalnız başladığı bölgenin içi boyanır
  const [surerek, setSurerek] = useState(() => { try { return localStorage.getItem('boyama_surerek') === '1'; } catch { return false; } });
  const surerekSec = (v: boolean) => { setSurerek(v); try { localStorage.setItem('boyama_surerek', v ? '1' : '0'); } catch { /* yok */ } };
  const gerekli = useMemo(() => [...new Set(resim.bolgeler.map((b) => b.renk))], [resim]);
  const palet = useMemo(() => {
    if (!kurallı) return ['kirmizi', 'mavi', 'sari', 'yesil', 'turuncu', 'mor', 'pembe', 'kahve', 'acikmavi', 'siyah'];
    const fazla = Object.keys(RENK).filter((k) => !gerekli.includes(k)).sort(() => Math.random() - 0.5).slice(0, 2);
    return [...gerekli, ...fazla].sort(() => Math.random() - 0.5);
  }, [resim, kurallı, gerekli]);
  const [renk, setRenk] = useState<string | null>(null);
  const [boya, setBoya] = useState<Record<number, string>>({});
  const [sallanan, setSallanan] = useState<number | null>(null);
  const [yanlis, setYanlis] = useState(0);
  const [son, setSon] = useState<number | null>(null);
  const [kutlama, setKutlama] = useState(false);
  const [canli, setCanli] = useState(false);

  useEffect(() => {
    setBoya({}); setRenk(null); setYanlis(0); setSon(null); setCanli(false); setIzler({}); ornekRef.current = {}; kaplananRef.current = {};
    speak(kurallı ? `${resim.ad}. Örnekteki gibi boya.` : `${resim.ad}. Bir renk seç, sonra resme dokun.`);
  }, [resim, kurallı]);

  const bitti = resim.bolgeler.every((_, i) => boya[i]);
  // bitince önce resim canlanır (müzikle), sonra kutlama
  useEffect(() => {
    if (!bitti || kutlama) return;
    const z1 = setTimeout(() => { setCanli(true); neseliMelodi(); }, 350);
    const z2 = setTimeout(() => setKutlama(true), resim.canlan ? 3600 : 500);
    return () => { clearTimeout(z1); clearTimeout(z2); };
  }, [bitti]); // eslint-disable-line react-hooks/exhaustive-deps

  const renkSec = (k: string) => { setRenk(k); speak(RENK[k][1]); };
  const bolgeyeDokun = (i: number) => {
    if (!renk) { speak('Önce bir renk seç.'); return; }
    if (kurallı && resim.bolgeler[i].renk !== renk) {
      setSallanan(i); setTimeout(() => setSallanan(null), 600); setYanlis((n) => n + 1); return;
    }
    setBoya((b) => ({ ...b, [i]: renk })); setSon(i); playEffect('correct', { volume: 0.25 });
  };

  const ipucu = kurallı && yanlis >= 2 ? resim.bolgeler.find((_, i) => !boya[i])?.renk : null;

  // ---- Sürerek boyama ----
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [izler, setIzler] = useState<Record<number, { renk: string; n: [number, number][] }[]>>({});
  const aktifIz = useRef<number | null>(null);
  const ornekRef = useRef<Record<number, [number, number][]>>({}); // bölgenin içinden örnek noktalar (üstteki bölgeler hariç)
  const kaplananRef = useRef<Record<number, Set<number>>>({});
  const FIRCA = 24, KAPLA = 0.8;
  const svgNokta = (e: React.PointerEvent): [number, number] | null => {
    const svg = svgRef.current, m = svg?.getScreenCTM(); if (!svg || !m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y];
  };
  const ornekler = (i: number) => {
    if (ornekRef.current[i]) return ornekRef.current[i];
    const svg = svgRef.current, yollar = svg ? [...svg.querySelectorAll<SVGPathElement>('path[data-bolge]')] : [];
    const el = yollar[i], l: [number, number][] = [];
    if (el) {
      const b = el.getBBox();
      for (let x = b.x + 2; x < b.x + b.width; x += 5) for (let y = b.y + 2; y < b.y + b.height; y += 5) {
        const p = new DOMPoint(x, y);
        if (el.isPointInFill(p) && !yollar.slice(i + 1).some((u) => u.isPointInFill(p))) l.push([x, y]);
      }
    }
    ornekRef.current[i] = l; kaplananRef.current[i] = new Set(); return l;
  };
  const kapla = (i: number, [x, y]: [number, number]) => {
    const l = ornekler(i), k = kaplananRef.current[i];
    l.forEach(([a, b], j) => { if ((a - x) ** 2 + (b - y) ** 2 <= (FIRCA * 0.6) ** 2) k.add(j); });
    if (!boya[i] && (l.length === 0 || k.size / l.length >= KAPLA)) {
      setBoya((bo) => ({ ...bo, [i]: renk! })); setSon(i); playEffect('correct', { volume: 0.25 });
      setIzler((z) => { const y = { ...z }; delete y[i]; return y; }); aktifIz.current = null;
    }
  };
  const surBasla = (e: React.PointerEvent) => {
    if (!surerek || canli) return;
    const el = document.elementFromPoint(e.clientX, e.clientY) as Element | null;
    const i = el?.getAttribute('data-bolge'); if (i == null) return;
    const n = Number(i);
    if (!renk) { speak('Önce bir renk seç.'); return; }
    if (boya[n]) return;
    if (kurallı && resim.bolgeler[n].renk !== renk) { setSallanan(n); setTimeout(() => setSallanan(null), 600); setYanlis((y) => y + 1); return; }
    const p = svgNokta(e); if (!p) return;
    try { (e.currentTarget as Element).setPointerCapture(e.pointerId); } catch { /* yok */ }
    aktifIz.current = n;
    setIzler((z) => ({ ...z, [n]: [...(z[n] || []).filter((x) => x.renk === renk), { renk, n: [p] }] }));
    kapla(n, p);
  };
  const surDevam = (e: React.PointerEvent) => {
    const n = aktifIz.current; if (n === null || !surerek) return;
    const p = svgNokta(e); if (!p) return;
    setIzler((z) => { const l = [...(z[n] || [])]; const son_ = l[l.length - 1]; if (!son_) return z; l[l.length - 1] = { ...son_, n: [...son_.n, p] }; return { ...z, [n]: l }; });
    kapla(n, p);
  };
  const surBit = () => { aktifIz.current = null; };

  const cizim = (kucuk?: boolean) => (
    <svg viewBox="0 0 200 200" className={`w-full h-full ${surerek && !kucuk ? 'touch-none' : ''}`} ref={kucuk ? undefined : svgRef}
      onPointerDown={kucuk ? undefined : surBasla} onPointerMove={kucuk ? undefined : surDevam} onPointerUp={kucuk ? undefined : surBit} onPointerCancel={kucuk ? undefined : surBit}>
      {!kucuk && <defs>{resim.bolgeler.map((b, i) => <clipPath key={i} id={`bk-${i}`}><path d={b.d} /></clipPath>)}</defs>}
      {resim.bolgeler.map((b, i) => (
        <React.Fragment key={i}>
          <path d={b.d} data-bolge={kucuk ? undefined : i}
            fill={kucuk ? RENK[b.renk][0] : boya[i] ? RENK[boya[i]][0] : '#ffffff'}
            stroke="#334155" strokeWidth={kucuk ? 4 : 3} strokeLinejoin="round" fillRule="nonzero"
            onClick={kucuk || surerek ? undefined : () => bolgeyeDokun(i)}
            style={{ transition: 'fill .25s', cursor: 'pointer', transformOrigin: 'center', transformBox: 'fill-box', ...(sallanan === i ? { animation: 'ok-sallan .3s 2' } : {}), ...(!kucuk && canli ? resim.canlan?.bolge?.[i] : {}), filter: !kucuk && son === i && !canli ? 'brightness(1.12)' : undefined }} />
          {!kucuk && izler[i] && (
            <g clipPath={`url(#bk-${i})`} pointerEvents="none">
              {izler[i].map((z, k) => <polyline key={k} points={z.n.map((p) => p.join(',')).join(' ')} fill="none" stroke={RENK[z.renk][0]} strokeWidth={FIRCA} strokeLinecap="round" strokeLinejoin="round" />)}
            </g>
          )}
        </React.Fragment>
      ))}
      {resim.cizgi && <path d={resim.cizgi} fill="none" stroke="#334155" strokeWidth={3} strokeLinecap="round" pointerEvents="none" />}
    </svg>
  );

  return (
    <OyunCercevesi baslik={kurallı ? 'Kurallı Boyama' : 'Boyama'} emoji={kurallı ? '🎨' : '🖍️'} onBack={onBack} adim={currentCard - 1} toplamAdim={totalCards}
      yonerge={kurallı ? 'Örnekteki gibi boya.' : 'Bir renk seç, sonra resme dokun.'}>
      <div className="absolute inset-0 flex flex-col landscape:flex-row sm-landscape:justify-center items-center gap-3 px-3 pb-3 select-none">
        <div className="relative w-full max-w-[min(92vw,62vh)] landscape:max-w-[min(55vw,75vh)] aspect-square rounded-3xl bg-white shadow-xl p-2 overflow-hidden">
          <div className="w-full h-full" style={canli && resim.canlan?.tum ? { animation: resim.canlan.tum, transformOrigin: '50% 90%' } : undefined}>{cizim()}</div>
          {canli && resim.canlan?.ekler?.map((x, i) => (
            <span key={i} className="absolute pointer-events-none" style={{ left: x.x, top: x.y, fontSize: x.boy || '2.6rem', animation: x.anim }}>{x.e}</span>
          ))}
          {kurallı && (
            <div className="absolute -top-2 -right-2 w-[28%] aspect-square rounded-2xl bg-white shadow-lg ring-4 ring-amber-300 p-1" aria-label="Örnek">
              {cizim(true)}
            </div>
          )}
        </div>
        <div className="flex flex-wrap landscape:flex-col sm-landscape:!flex-row justify-center gap-2 max-w-md sm-landscape:max-w-[13rem]">
          {/* Mod ve düzey (öğretmen için küçük): dokun/sür, 1-2-3 */}
          <div className="flex w-full items-center justify-center gap-1 landscape:flex-col sm-landscape:!flex-row">
            <div className="flex rounded-full bg-white/80 p-0.5 shadow" role="radiogroup" aria-label="Boyama biçimi">
              {([[false, '👆', 'Dokunarak boya'], [true, '✍️', 'Sürerek boya']] as const).map(([v, e, ad]) => (
                <button key={ad} role="radio" aria-checked={surerek === v} aria-label={ad} onClick={() => surerekSec(v)}
                  className={`h-8 w-10 rounded-full text-lg ${surerek === v ? 'bg-sky-500 shadow' : ''}`}>{e}</button>
              ))}
            </div>
            <div className="flex gap-0.5" role="radiogroup" aria-label="Düzey">
              {[0, 1, 2].map((d) => (
                <button key={d} role="radio" aria-checked={duzey === d} aria-label={`${d + 1}. düzey`} onClick={() => setElleDuzey(d)}
                  className={`h-8 w-8 rounded-full text-sm font-black shadow ${duzey === d ? 'bg-slate-800 text-white' : 'bg-white/80 text-slate-600'}`}>{d + 1}</button>
              ))}
            </div>
          </div>
          {palet.map((k) => (
            <button key={k} onClick={() => renkSec(k)} aria-label={RENK[k][1]}
              className={`w-14 h-14 rounded-full shadow-md transition active:scale-90 ${renk === k ? 'ring-[6px] ring-slate-800 scale-110' : 'ring-4 ring-white'} ${ipucu === k ? 'animate-pulse ring-amber-400' : ''}`}
              style={{ background: RENK[k][0] }} />
          ))}
        </div>
      </div>
      <Kutlama acik={kutlama} yazi="Çok güzel!" sure={1800} onBitti={() => { setKutlama(false); if (elleDuzey === null) { if (!kurallı || yanlis < 2) basari(); else if (yanlis >= 5) zorlandi(); } void onAdvance(yanlis < 3); }} />
    </OyunCercevesi>
  );
};

export default BoyamaEkrani;
