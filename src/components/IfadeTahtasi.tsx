import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ifadeSay } from '../services/sayac.ts';
import ArrowLeftIcon from './icons/ArrowLeftIcon.tsx';
import { CommunicationCard, CommunicationCategory } from '../types.ts';
import { imageData } from '../services/database/imageData.ts';
import { nesneUrl } from '../services/nesneGorsel.ts';
import VucutHaritasi from './VucutHaritasi.tsx';
import { ifadeKartSay } from '../utils/raporKayit.ts';

// İfade Tahtası (2026-10, Kaan: "daha pratik kullanım lazım").
// Tek ekran: üstte büyük cümle şeridi, altında hızlı kelimeler, sonra kategori sekmeleri ve kartlar.
// Karta dokununca söylenir ve cümleye eklenir; şeride dokununca bütün cümle söylenir.
// Sık kullanılanlar kendiliğinden öne çıkar; kart boyutu (büyük/orta/küçük) seçilebilir.
// Kartlarım (2026-12-17, öğretmen: "PECS için 3-4 kartı kendim seçebilsem"): öğretmen/aile kartları kendisi seçer (öğrenci başına);
// Çocuk ekranında yalnız o kartlar çok büyük görünür, dokununca kartın adı söylenir.

interface Props {
  categories: CommunicationCategory[];
  sentence: CommunicationCard[];
  onCardClick: (card: CommunicationCard) => void;
  onSpeakSentence: () => void;
  onClearSentence: () => void;
  onRemoveLast: () => void;
  onBack: () => void;
  isPremium: boolean;
  printPool: CommunicationCard[];
  onTogglePrintPool: (card: CommunicationCard) => void;
  profilId?: string;
}

// Her kategoride ve ekranda hazır temel kelimeler (soyut oldukları için emoji)
const HIZLI: CommunicationCard[] = [
  { id: 'hz_ben', text: 'Ben', audioKey: 'ben', emoji: '🙋' },
  { id: 'hz_istiyorum', text: 'istiyorum', audioKey: 'istiyorum', emoji: '🙏', fiil: true },
  { id: 'hz_istemiyorum', text: 'istemiyorum', audioKey: 'istemiyorum', emoji: '🙅', fiil: true }, // Hoca 2026-11-14
  { id: 'hz_ver', text: 'ver', audioKey: 'ver', emoji: '🤲', fiil: true },
  { id: 'hz_daha', text: 'Daha', audioKey: 'daha', emoji: '➕' },
  { id: 'hz_bitti', text: 'Bitti', audioKey: 'bitti', emoji: '✅' },
  { id: 'hz_mola', text: 'Mola', audioKey: 'mola', emoji: '🛋️' },
  { id: 'hz_bekle', text: 'Bekle', audioKey: 'bekle', emoji: '⏳' },
  { id: 'hz_yardim', text: 'Yardım et', audioKey: 'yardim_et', emoji: '🆘' },
  { id: 'hz_evet', text: 'Evet', audioKey: 'evet', emoji: '👍' },
  { id: 'hz_hayir', text: 'Hayır', audioKey: 'hayir', emoji: '👎' },
  { id: 'hz_dur', text: 'Dur', audioKey: 'dur', emoji: '✋' },
];

const KATEGORI_EMOJI: Record<string, string> = {
  ihtiyaclar: '🍎', eylemler: '🏃', duygular: '😊', kisiler: '👪', yerler: '🏠', esyalar: '🧸', hayvanlar: '🐶', tasitlar: '🚗',
};
// Sık kullanılanlar SABİT ve bizim seçtiğimiz liste (Kaan, 2026-11-14: "sık kullanılanları biz seçelim").
// Kullanıma göre değişmez: AAC'de kart hep aynı yerde durmalı (motor planlama). Üstteki hızlı kelimelerle çakışmaz.
// Sıra: içme-yeme → beden → aile → istekler → duygular (3 sütunda satır satır, 5 sütunda sütun sütun okunur).
const SABIT_SIK = [
  'su', 'süt', 'yemek yemek',
  'tuvalete gitmek', 'uyumak', 'acıyor',
  'anne', 'baba', 'sarılmak',
  'oyun oynamak istiyorum', 'dışarı çıkmak istiyorum', 'mola vermek istiyorum',
  'mutlu', 'üzgün', 'kızgın',
];
const BOYUT = { buyuk: 'grid-cols-2 landscape:grid-cols-4', orta: 'grid-cols-3 landscape:grid-cols-5', kucuk: 'grid-cols-4 landscape:grid-cols-7' } as const;
type Boyut = keyof typeof BOYUT;

const benimAnahtari = (p?: string) => `ifade_benim_v1_${p || 'misafir'}`;
const oku = <T,>(k: string, v: T): T => { try { const x = localStorage.getItem(k); return x ? JSON.parse(x) as T : v; } catch { return v; } };
const yaz = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok say */ } };

const resimHaritasi = new Map(imageData.map((i) => [i.id, i.imageUrl]));
const kartResmi = (c: CommunicationCard) => c.resim || (c.imageId ? nesneUrl(resimHaritasi.get(c.imageId)) : null);

const KartIcerik: React.FC<{ card: CommunicationCard; kucuk?: boolean }> = ({ card, kucuk }) => {
  const url = kartResmi(card);
  const Icon = card.icon;
  return (
    <>
      <div className="flex-1 w-full flex items-center justify-center overflow-hidden rounded-xl bg-white">
        {card.emoji ? <span className={kucuk ? 'text-3xl' : 'text-5xl'}>{card.emoji}</span>
          : url ? <img src={url} alt="" className="w-full h-full object-cover" draggable={false} />
          : Icon ? <Icon className={kucuk ? 'w-8 h-8 text-sky-600' : 'w-12 h-12 text-sky-600'} /> : null}
      </div>
      <span className={`mt-1 w-full text-center font-black leading-tight text-slate-800 line-clamp-2 ${kucuk ? 'text-[11px]' : 'text-sm'}`}>{card.text}</span>
    </>
  );
};

const KartIcerikBuyuk: React.FC<{ card: CommunicationCard; emojiPx: number }> = ({ card, emojiPx }) => {
  const url = kartResmi(card);
  const Icon = card.icon;
  return (
    <>
      <div className="flex-1 w-full min-h-0 flex items-center justify-center overflow-hidden rounded-2xl bg-white">
        {card.emoji ? <span style={{ fontSize: emojiPx, lineHeight: 1 }}>{card.emoji}</span>
          : url ? <img src={url} alt="" className="w-full h-full object-contain" draggable={false} />
          : Icon ? <Icon className="w-2/3 h-2/3 text-sky-600" /> : null}
      </div>
      <span className="mt-2 w-full text-center font-black leading-tight text-slate-800 text-2xl sm:text-3xl line-clamp-1">{card.text}</span>
    </>
  );
};

const IfadeTahtasi: React.FC<Props> = ({ categories, sentence, onCardClick, onSpeakSentence, onClearSentence, onRemoveLast, onBack, isPremium, printPool, onTogglePrintPool, profilId }) => {
  const [boyut, setBoyut] = useState<Boyut>(() => oku('ifade_boyut_v1', 'buyuk'));
  const [benim, setBenim] = useState<string[]>(() => oku(benimAnahtari(profilId), [] as string[]));
  useEffect(() => { setBenim(oku(benimAnahtari(profilId), [] as string[])); }, [profilId]);
  const [secim, setSecim] = useState(false);   // Kartlarım'a kart ekleme/çıkarma
  const [cocuk, setCocuk] = useState(false);   // yalnız Kartlarım, tam ekran
  const [vurgu, setVurgu] = useState<string | null>(null);
  const cikisZamani = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Etkinlik aramasından gelindiyse istenen sekme (bir kez okunur); Kartlarım doluysa oradan açılır
  const [katId, setKatId] = useState<string>(() => { try { return sessionStorage.getItem('ifade_sekme') || (benim.length ? 'benim' : 'sik'); } catch { return 'sik'; } });
  useEffect(() => { try { sessionStorage.removeItem('ifade_sekme'); } catch { /* yok say */ } }, []);
  const [altId, setAltId] = useState<string | null>(null);
  const [yazdirma, setYazdirma] = useState(false);
  const yazdirmaIdleri = useMemo(() => new Set(printPool.map((c) => c.id)), [printPool]);

  // Tüm kartlar (sık kullanılanlar için)
  const tumKartlar = useMemo(() => {
    const m = new Map<string, CommunicationCard & { renk?: string }>();
    for (const k of categories) {
      for (const c of k.cards || []) m.set(c.id, { ...c, renk: k.color });
      for (const a of k.subCategories || []) for (const c of a.cards) m.set(c.id, { ...c, renk: k.color });
    }
    return m;
  }, [categories]);

  const sikKullanilan = useMemo(() => {
    const kartlar = [...tumKartlar.values()];
    return SABIT_SIK.map((v) => kartlar.find((c) => c.text.toLocaleLowerCase('tr-TR') === v)).filter(Boolean) as CommunicationCard[];
  }, [tumKartlar]);

  const benimKartlar = useMemo(() => benim.map((id) => tumKartlar.get(id) || HIZLI.find((h) => h.id === id)).filter(Boolean) as CommunicationCard[], [benim, tumKartlar]);
  const benimIdleri = useMemo(() => new Set(benim), [benim]);
  const benimDegistir = (c: CommunicationCard) => {
    setBenim((once) => { const y = once.includes(c.id) ? once.filter((id) => id !== c.id) : [...once, c.id]; yaz(benimAnahtari(profilId), y); return y; });
  };

  const kategori = categories.find((k) => k.id === katId);
  const altlar = kategori?.subCategories || [];
  const seciliAlt = altlar.find((a) => a.id === altId) || altlar[0];
  const kartlar: CommunicationCard[] = katId === 'benim' ? benimKartlar : katId === 'sik' ? sikKullanilan : seciliAlt ? seciliAlt.cards : (kategori?.cards || []);

  const kartaBas = (c: CommunicationCard) => {
    if (secim) { benimDegistir(c); return; }
    if (yazdirma) { onTogglePrintPool({ ...c, categoryColor: kategori?.color || 'slate' }); return; }
    onCardClick(c);
    ifadeKartSay(c.text); // öğrenci başına kullanım (rapor)
    ifadeSay(katId === 'sik' || katId === 'benim' ? katId : (kategori?.id || katId), c.text); // kimliksiz kart sayacı
  };
  // Çocuk ekranı: yalnız kartın adı söylenir, cümleye eklenmez; kart bir an büyür
  const cocukBas = (c: CommunicationCard) => {
    onCardClick(c); onClearSentence();
    ifadeKartSay(c.text); ifadeSay('benim', c.text);
    setVurgu(c.id); setTimeout(() => setVurgu((v) => (v === c.id ? null : v)), 1200);
  };
  const secimBaslat = () => { setYazdirma(false); setSecim(true); if (katId === 'benim') setKatId('sik'); };
  const secimBitir = () => { setSecim(false); setKatId('benim'); };
  const cikisBasla = () => { cikisZamani.current = setTimeout(() => setCocuk(false), 900); };
  const cikisBirak = () => { if (cikisZamani.current) clearTimeout(cikisZamani.current); };

  const [, yenile] = useState(0); // çocuk ekranında telefon döndürülünce yeniden ölç
  useEffect(() => { if (!cocuk) return; const f = () => yenile((x) => x + 1); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, [cocuk]);

  if (cocuk) {
    const n = Math.max(1, benimKartlar.length);
    // Kartları en büyük gösteren sütun sayısı (dikey telefonda 3 kart alt alta, yatayda yan yana)
    const W = window.innerWidth * 0.92, H = window.innerHeight * 0.86;
    let sutun = 1, en = 0;
    for (let c = 1; c <= Math.min(n, 4); c++) { const b = Math.min(W / c, H / Math.ceil(n / c)); if (b > en + 1) { en = b; sutun = c; } }
    const olcu = `${Math.floor(en - 16)}px`;
    return (
      <div className="fixed inset-0 z-50 bg-sky-50 flex items-center justify-center p-3">
        <button onPointerDown={cikisBasla} onPointerUp={cikisBirak} onPointerLeave={cikisBirak} onContextMenu={(e) => e.preventDefault()}
          className="absolute top-2 right-2 px-3 py-2 rounded-full bg-white/80 text-xs font-black text-slate-500 shadow select-none" aria-label="Çıkmak için basılı tut">
          ✕ basılı tut
        </button>
        <div className="grid gap-4 place-items-center" style={{ gridTemplateColumns: `repeat(${sutun}, auto)` }}>
          {benimKartlar.map((c) => (
            <button key={c.id} onClick={() => cocukBas(c)} style={{ width: olcu, height: olcu }}
              className={`flex flex-col items-center p-3 rounded-[2rem] bg-white shadow-xl border-4 transition-transform duration-300 ${vurgu === c.id ? 'scale-105 border-emerald-400' : 'border-white'}`}>
              <KartIcerikBuyuk card={c} emojiPx={Math.floor(en * 0.45)} />
            </button>
          ))}
        </div>
      </div>
    );
  }

  const boyutDegistir = () => {
    const sira: Boyut[] = ['buyuk', 'orta', 'kucuk'];
    const y = sira[(sira.indexOf(boyut) + 1) % sira.length];
    setBoyut(y); yaz('ifade_boyut_v1', y);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-5xl mx-auto px-3 pt-3 animate-fade-in">
      {/* Başlık */}
      <div className="flex items-center gap-2 mb-2">
        <button onClick={onBack} className="p-2 rounded-full bg-white/80 shadow active:scale-95" aria-label="Geri">
          <ArrowLeftIcon className="w-6 h-6 text-sky-700" />
        </button>
        <h1 className="flex-1 text-xl font-black text-sky-900">İfade Kartları <span className="ml-1 px-2 rounded-lg bg-sky-100 text-sky-700 text-base align-middle">AAC</span></h1>
        <button onClick={boyutDegistir} className="px-3 py-2 rounded-full bg-white/80 shadow text-xs font-black text-sky-800 active:scale-95" aria-label="Kart boyutu">
          🔍 {boyut === 'buyuk' ? 'Büyük' : boyut === 'orta' ? 'Orta' : 'Küçük'}
        </button>
        <button
          onClick={() => isPremium && setYazdirma((v) => !v)}
          className={`px-3 py-2 rounded-full shadow text-xs font-black active:scale-95 ${yazdirma ? 'bg-rose-500 text-white' : 'bg-white/80 text-sky-800'} ${isPremium ? '' : 'opacity-50'}`}
          aria-label="Yazdırmak için kart seç"
        >
          🖨️ {yazdirma ? 'Bitti' : 'Yazdır'}
        </button>
      </div>

      {/* Cümle şeridi */}
      <div className="flex items-stretch gap-2 mb-2">
        <button
          onClick={onSpeakSentence}
          disabled={sentence.length === 0}
          className="flex-1 min-h-[96px] rounded-3xl bg-white shadow-inner border-4 border-sky-200 p-2 flex items-center gap-2 overflow-x-auto text-left"
          aria-label="Cümleyi söyle"
        >
          {sentence.length === 0 ? (
            <span className="w-full text-center text-slate-400 font-semibold">Kartlara dokun, cümle kur. Dinlemek için buraya dokun.</span>
          ) : sentence.map((c, i) => (
            <span key={`${c.id}-${i}`} className="flex-shrink-0 w-[72px] h-[78px] flex flex-col items-center rounded-2xl bg-sky-50 border-2 border-sky-200 p-1">
              <KartIcerik card={c} kucuk />
            </span>
          ))}
        </button>
        <div className="flex flex-col gap-2">
          <button onClick={onSpeakSentence} disabled={sentence.length === 0} className="flex-1 px-3 rounded-2xl bg-green-500 text-white text-2xl shadow disabled:opacity-40 active:scale-95" aria-label="Söyle">🔊</button>
          <div className="flex gap-2">
            <button onClick={onRemoveLast} disabled={sentence.length === 0} className="px-2.5 py-2 rounded-2xl bg-amber-100 text-lg shadow disabled:opacity-40 active:scale-95" aria-label="Son kartı sil">⌫</button>
            <button onClick={onClearSentence} disabled={sentence.length === 0} className="px-2.5 py-2 rounded-2xl bg-rose-100 text-lg shadow disabled:opacity-40 active:scale-95" aria-label="Cümleyi temizle">🗑️</button>
          </div>
        </div>
      </div>

      {/* Hızlı kelimeler */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-1">
        {HIZLI.map((c) => (
          <button key={c.id} onClick={() => kartaBas(c)} className={`flex-shrink-0 w-[68px] h-[72px] flex flex-col items-center justify-center rounded-2xl bg-amber-50 border-2 shadow-sm active:scale-95 ${secim && benimIdleri.has(c.id) ? 'border-emerald-500 ring-4 ring-emerald-200' : 'border-amber-200'}`}>
            <span className="text-2xl" aria-hidden="true">{c.emoji}</span>
            <span className="text-[11px] font-black text-amber-900 leading-tight">{c.text}</span>
          </button>
        ))}
      </div>

      {secim && (
        <div className="flex items-center gap-2 mb-2 rounded-2xl bg-emerald-100 border-2 border-emerald-300 px-3 py-2">
          <span className="flex-1 text-sm font-bold text-emerald-900">✏️ Kartlarım: eklemek ya da çıkarmak için kartlara dokunun. {benim.length} kart seçili.</span>
          <button onClick={secimBitir} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-black shadow active:scale-95">Bitti</button>
        </div>
      )}

      {/* Kategori sekmeleri */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[{ id: 'benim', title: 'Kartlarım', emoji: '🧩' }, { id: 'sik', title: 'Sık kullanılan', emoji: '⭐' }, { id: 'agri', title: 'Neresi ağrıyor?', emoji: '🩹' }, ...categories.map((k) => ({ id: k.id, title: k.title, emoji: KATEGORI_EMOJI[k.id] || '📁' }))].map((k) => (
          <button key={k.id} onClick={() => { setKatId(k.id); setAltId(null); }}
            className={`flex-shrink-0 px-3 py-2 rounded-full text-sm font-black whitespace-nowrap shadow-sm active:scale-95 ${katId === k.id ? 'bg-sky-600 text-white' : 'bg-white/90 text-sky-900'}`}>
            {k.emoji} {k.title}
          </button>
        ))}
      </div>

      {/* Alt kategoriler */}
      {altlar.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-2">
          {altlar.map((a) => (
            <button key={a.id} onClick={() => setAltId(a.id)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap active:scale-95 ${seciliAlt?.id === a.id ? 'bg-amber-400 text-amber-950' : 'bg-white/70 text-slate-700'}`}>
              {a.title}
            </button>
          ))}
        </div>
      )}

      {/* Kartlar */}
      <div className="flex-1 overflow-y-auto pb-24">
        {yazdirma && <p className="text-center text-sm font-bold text-rose-600 mb-2">Yazdırmak istediğin kartlara dokun.</p>}
        {katId === 'benim' && !secim && (benimKartlar.length === 0 ? (
          <div className="mx-auto max-w-md mt-4 rounded-3xl bg-white/90 p-5 text-center shadow">
            <div className="text-4xl mb-2">🧩</div>
            <p className="font-black text-slate-800">Kartları siz seçin</p>
            <p className="text-sm text-slate-600 mt-1">Çocuğun kullanacağı kartları seçin. 2-4 kartla başlamak iyi olur; öğrendikçe ekleyin.</p>
            <button onClick={secimBaslat} className="mt-4 px-6 py-3 rounded-2xl bg-emerald-500 text-white font-black shadow active:scale-95">✏️ Kart seç</button>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-2 mb-3">
            <button onClick={() => setCocuk(true)} className="px-4 py-2 rounded-2xl bg-sky-600 text-white text-sm font-black shadow active:scale-95">⛶ Çocuk ekranı</button>
            <button onClick={secimBaslat} className="px-4 py-2 rounded-2xl bg-white text-sky-800 text-sm font-black shadow active:scale-95">✏️ Kartları değiştir</button>
          </div>
        ))}
        {katId === 'agri' && <VucutHaritasi onSec={(b, cocuk) => kartaBas({ id: `agri_${b.id}`, text: b.cumle, audioKey: b.cumle, emoji: b.emoji, ...(cocuk === 'erkek' ? { ses: 'erkek' as const } : {}) })} />}
        <div className={`grid gap-3 ${katId === 'benim' && benimKartlar.length <= 4 ? BOYUT.buyuk : BOYUT[boyut]} ${katId === 'agri' ? 'hidden' : ''}`}>
          {kartlar.map((c) => (
            <button key={c.id} onClick={() => kartaBas(c)}
              className={`relative aspect-square flex flex-col items-center p-1.5 rounded-3xl bg-white shadow-md border-2 active:scale-95 transition ${secim && benimIdleri.has(c.id) ? 'border-emerald-500 ring-4 ring-emerald-200' : yazdirma && yazdirmaIdleri.has(c.id) ? 'border-rose-500 ring-4 ring-rose-200' : 'border-white'}`}>
              <KartIcerik card={c} kucuk={boyut === 'kucuk'} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(IfadeTahtasi);
