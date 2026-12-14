import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { lazyGuvenli as lazy } from '../../utils/lazyGuvenli.ts';
import ArrowLeftIcon from '../icons/ArrowLeftIcon.tsx';
import PrintIcon from '../icons/PrintIcon.tsx';
import GenericWorksheetPreview from './GenericWorksheetPreview.tsx';
import FineMotorWorksheetScreen from './FineMotorWorksheetScreen.tsx';
import MatchingWorksheetScreen from './MatchingWorksheetScreen.tsx';
import {
  WORKSHEET_REGISTRY,
  WorksheetDef,
  WorksheetCategory,
} from './worksheetRegistry.ts';
import { ConceptRound } from '../../types.ts';
import { PROGRAM_YAZDIR } from '../../utils/ogretmenProgrami.ts';

// İlk emoji (bütün olarak): split('') çok baytlı emojileri bölüp "�" gösteriyordu
const ilkEmoji = (s: string): string => {
  try {
    const seg = (Intl as any).Segmenter ? new (Intl as any).Segmenter('tr', { granularity: 'grapheme' }) : null;
    if (seg) for (const x of seg.segment(s)) return x.segment;
  } catch { /* yok say */ }
  return Array.from(s)[0] || '';
};

const WhoseIsThisWorksheetPreview = lazy(() => import('./WhoseIsThisWorksheetPreview.tsx'));
const ColorRecognitionWorksheetPreview = lazy(() => import('./ColorRecognitionWorksheetPreview.tsx'));
const WhatsMissingWorksheetPreview = lazy(() => import('./WhatsMissingWorksheetPreview.tsx'));
const KartAtolyesi = lazy(() => import('./KartAtolyesi.tsx'));
const SaatKagidi = lazy(() => import('./SaatKagidi.tsx'));
const OkumaKagidi = lazy(() => import('./OkumaKagidi.tsx')); // ELAKİN, ANETİL, Hece Okuma ders kâğıtları (Gökhan Hoca 2026-12-07)
const KesYapistir = lazy(() => import('./KesYapistir.tsx'));
const YaziDefteri = lazy(() => import('./YaziDefteri.tsx')); // çizgi, rakam, harf yazma: örnek → silik → kendin yaz (Kaan 2026-12-14)

interface WorksheetCenterScreenProps {
  onBack: () => void;
  /** Program Modu'ndan gelince: çocuğun bu hafta çalıştığı konuların kâğıtları (en üstte) */
  onerilen?: string[];
}

type ViewState =
  | { mode: 'menu' }
  | { mode: 'loading'; def: WorksheetDef }
  | { mode: 'preview'; def: WorksheetDef; rounds: any[] }
  | { mode: 'fineMotor' }
  | { mode: 'matching' }
  | { mode: 'kart' }
  | { mode: 'saat' }
  | { mode: 'okuma' }
  | { mode: 'kes' }
  | { mode: 'yazi' };

// Category config
const CATEGORY_META: Record<WorksheetCategory, { icon: string; bg: string; text: string }> = {
  'Zıt Kavramlar':  { icon: '↔️', bg: 'bg-indigo-500',  text: 'Zıt Kavramlar'  },
  'Mekan & Konum':  { icon: '📍', bg: 'bg-teal-500',    text: 'Mekan & Konum'  },
  'Miktar & Sayı':  { icon: '🔢', bg: 'bg-amber-500',   text: 'Miktar & Sayı'  },
  'Akıl Yürütme':   { icon: '💡', bg: 'bg-fuchsia-500', text: 'Akıl Yürütme'   },
  'Zaman & Duyular':{ icon: '⏰', bg: 'bg-cyan-500',    text: 'Zaman & Duyular' },
  'Nesne Tanıma':   { icon: '🔍', bg: 'bg-emerald-500', text: 'Nesne Tanıma'   },
};

// Kendi ayar ekranı olan özel üreticiler (eskiden menü başında büyük afişlerdi)
type OzelId = 'yazi' | 'kart' | 'kes' | 'saat' | 'fineMotor' | 'matching' | 'okuma';
const OZEL: Record<OzelId, { icon: string; baslik: string; alt: string; renk: string }> = {
  yazi:      { icon: '📝', baslik: 'Yazı Defteri', alt: 'Sarı bantlı satırlarda çizgi, rakam ve harf yazma: örnek, silik, kendin yaz', renk: 'linear-gradient(135deg,#eab308,#ca8a04)' },
  fineMotor: { icon: '✏️', baslik: 'Çizgi, Makas ve Boyama', alt: 'Çizgi çalışması, makas basamakları, boyama sayfaları', renk: 'linear-gradient(135deg,#10b981,#0d9488)' },
  kes:       { icon: '✂️', baslik: 'Kes, Yapıştır, Sırala', alt: 'Kendine bakım ve öykü resimlerini kes, sırayla yapıştır', renk: 'linear-gradient(135deg,#f43f5e,#db2777)' },
  matching:  { icon: '🧩', baslik: 'Eşleştirme', alt: 'Gölge, parça-bütün ve yavrusunu bul', renk: 'linear-gradient(135deg,#3b82f6,#4f46e5)' },
  saat:      { icon: '🕒', baslik: 'Saat Kâğıtları', alt: 'Saat kaç? · İbreleri çiz · Eşleştir', renk: 'linear-gradient(135deg,#06b6d4,#0284c7)' },
  okuma:     { icon: '📖', baslik: 'Okuma Ders Kâğıtları', alt: 'ELAKİN, ANETİL, Hece Okuma: her ders için okuma ve yazma sayfası, tüm dersler kitapçık', renk: 'linear-gradient(135deg,#f97316,#dc2626)' },
  kart:      { icon: '🃏', baslik: 'Kart Atölyesi', alt: 'İletişim (PECS) ve kelime kartları, görsel program', renk: 'linear-gradient(135deg,#f59e0b,#f43f5e)' },
};

// Ana sayfa alanları: uygulamanın ana menüsüne benzer gruplar
const ALANLAR: { id: string; icon: string; ad: string; alt: string; renk: string; kategoriler?: WorksheetCategory[]; ozel?: OzelId[]; dogrudan?: OzelId }[] = [
  { id: 'okuma', icon: '📖', ad: 'Okuma', alt: 'ELAKİN, ANETİL, Hece Okuma ders kâğıtları', renk: 'linear-gradient(135deg,#f97316,#dc2626)', dogrudan: 'okuma' },
  { id: 'kavram', icon: '💡', ad: 'Kavramlar', alt: 'Zıt kavramlar, konum, miktar', renk: 'linear-gradient(135deg,#6366f1,#4338ca)', kategoriler: ['Zıt Kavramlar', 'Mekan & Konum', 'Miktar & Sayı'] },
  { id: 'nesne', icon: '🍎', ad: 'Kelimeler', alt: 'Hayvan, meyve, eşya, meslek…', renk: 'linear-gradient(135deg,#f97316,#e11d48)', kategoriler: ['Nesne Tanıma'] },
  { id: 'dusunme', icon: '🧠', ad: 'Düşünme', alt: '5N1K, gruba uymayan, eksik olan', renk: 'linear-gradient(135deg,#c026d3,#7c3aed)', kategoriler: ['Akıl Yürütme'] },
  { id: 'zaman', icon: '⏰', ad: 'Zaman ve Duyular', alt: 'Önce-sonra, gece-gündüz, saat', renk: 'linear-gradient(135deg,#06b6d4,#0369a1)', kategoriler: ['Zaman & Duyular'], ozel: ['saat'] },
  { id: 'el', icon: '✋', ad: 'El Becerisi', alt: 'Yazı defteri, çizgi, makas, boyama, kes-yapıştır', renk: 'linear-gradient(135deg,#10b981,#047857)', ozel: ['yazi', 'fineMotor', 'kes'] },
  { id: 'esle', icon: '🧩', ad: 'Eşleştirme', alt: 'Gölge, parça-bütün, yavrusu', renk: 'linear-gradient(135deg,#3b82f6,#4338ca)', dogrudan: 'matching' },
  { id: 'kart', icon: '🃏', ad: 'Kart Atölyesi', alt: 'PECS, kelime kartı, görsel program', renk: 'linear-gradient(135deg,#f59e0b,#e11d48)', dogrudan: 'kart' },
];

const WorksheetCenterScreen: React.FC<WorksheetCenterScreenProps> = ({ onBack, onerilen }) => {
  const onerilenler = (onerilen || []).map((id) => WORKSHEET_REGISTRY.find((w) => w.id === id)).filter((w): w is WorksheetDef => !!w);
  // Öğrenci kartındaki program "Yazdır" düğmesinden gelindiyse doğrudan Kart Atölyesi; geri de öğrenci kartına
  const [programdan] = useState(() => { try { return !!sessionStorage.getItem(PROGRAM_YAZDIR); } catch { return false; } });
  // Etkinlik aramasından bir kâğıt bölümü seçildiyse doğrudan o açılır (bir kez okunur)
  const [view, setView] = useState<ViewState>(() => {
    if (programdan) return { mode: 'kart' };
    try { const k = sessionStorage.getItem('kagit_ac'); if (k && k in OZEL) return { mode: k } as ViewState; } catch { /* yok say */ }
    return { mode: 'menu' };
  });
  // ilk kurulum atılıp yeniden yapılabilir (Suspense): anahtar ekran gerçekten açılınca silinir
  useEffect(() => { try { sessionStorage.removeItem('kagit_ac'); } catch { /* yok say */ } }, []);
  // Menü (Kaan 2026-12-07 "baskı merkezini baştan düzenleriz"): önce alan, sonra o alanın kâğıtları; arama her şeyde
  const [alanId, setAlanId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const alan = ALANLAR.find((a) => a.id === alanId) || null;

  const aramaSonucu = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr');
    if (!q) return [];
    return WORKSHEET_REGISTRY.filter(w =>
      `${w.title} ${w.subtitle} ${w.category}`.toLocaleLowerCase('tr').includes(q));
  }, [search]);
  const ozelSonuc = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr');
    if (!q) return [];
    return (Object.keys(OZEL) as OzelId[]).filter((k) => `${OZEL[k].baslik} ${OZEL[k].alt}`.toLocaleLowerCase('tr').includes(q));
  }, [search]);

  const handleSelectWorksheet = async (def: WorksheetDef) => {
    setView({ mode: 'loading', def });
    try {
      const rounds = await def.loadData();
      if (!rounds || rounds.length === 0) throw new Error('No data');
      setView({ mode: 'preview', def, rounds });
    } catch (err) {
      console.error('Worksheet load failed:', err);
      alert('Bu çalışma kağıdı yüklenemedi. Veri dosyasını kontrol edin.');
      setView({ mode: 'menu' });
    }
  };

  /* ───── LOADING ─────────────────────────────────── */
  if (view.mode === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-slate-100">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg animate-bounce"
          style={{ backgroundColor: view.def.color + '22', border: `2px solid ${view.def.color}` }}>
          {ilkEmoji(view.def.emoji)}
        </div>
        <p className="mt-4 text-slate-600 font-bold text-sm">{view.def.title}</p>
        <p className="mt-1 text-slate-400 text-xs">Yükleniyor…</p>
      </div>
    );
  }

  /* ───── PREVIEW ─────────────────────────────────── */
  if (view.mode === 'preview') {
    const goBack = () => setView({ mode: 'menu' });

    if (view.def.component === 'whose-is-this') {
      return (
        <Suspense fallback={null}>
          <WhoseIsThisWorksheetPreview rounds={view.rounds} onBack={goBack} />
        </Suspense>
      );
    }
    if (view.def.component === 'color-recognition') {
      return (
        <Suspense fallback={null}>
          <ColorRecognitionWorksheetPreview rounds={view.rounds} onBack={goBack} />
        </Suspense>
      );
    }
    if (view.def.component === 'whats-missing') {
      return (
        <Suspense fallback={null}>
          <WhatsMissingWorksheetPreview rounds={view.rounds} onBack={goBack} />
        </Suspense>
      );
    }

    return (
      <GenericWorksheetPreview
        rounds={view.rounds as ConceptRound[]}
        worksheetTitle={view.def.title}
        worksheetSubtitle={view.def.subtitle === 'Karışık yönler' ? view.def.category : `${view.def.category} — ${view.def.subtitle}`}
        answerLabel={view.def.answerLabel}
        onBack={goBack}
      />
    );
  }

  /* ───── FINE MOTOR PREVIEW ──────────────────────── */
  if (view.mode === 'fineMotor') {
    return (
      <FineMotorWorksheetScreen onBack={() => setView({ mode: 'menu' })} />
    );
  }

  /* ───── KART ATÖLYESİ (iletişim/kelime kartları, görsel program) ───── */
  if (view.mode === 'kart') {
    return (
      <Suspense fallback={null}>
        <KartAtolyesi onBack={() => (programdan ? onBack() : setView({ mode: 'menu' }))} />
      </Suspense>
    );
  }

  /* ───── KES, YAPIŞTIR, SIRALA (rutin ve öykü resimleri) ───── */
  if (view.mode === 'kes') {
    return (
      <Suspense fallback={null}>
        <KesYapistir onBack={() => setView({ mode: 'menu' })} />
      </Suspense>
    );
  }

  /* ───── YAZI DEFTERİ ───── */
  if (view.mode === 'yazi') {
    return (
      <Suspense fallback={null}>
        <YaziDefteri onBack={() => setView({ mode: 'menu' })} />
      </Suspense>
    );
  }

  /* ───── SAAT KÂĞITLARI (saat kaç, ibreleri çiz, eşleştir) ───── */
  if (view.mode === 'saat') {
    return (
      <Suspense fallback={null}>
        <SaatKagidi onBack={() => setView({ mode: 'menu' })} />
      </Suspense>
    );
  }

  /* ───── OKUMA DERS KÂĞITLARI ───── */
  if (view.mode === 'okuma') {
    return (
      <Suspense fallback={null}>
        <OkumaKagidi onBack={() => setView({ mode: 'menu' })} />
      </Suspense>
    );
  }

  /* ───── MATCHING (GÖLGE/ANNE-YAVRU) ─────────────── */
  if (view.mode === 'matching') {
    return (
      <MatchingWorksheetScreen onBack={() => setView({ mode: 'menu' })} />
    );
  }

  /* ───── MENU ─────────────────────────────────────── */
  const totalCount = WORKSHEET_REGISTRY.length + Object.keys(OZEL).length;
  const ozelAc = (k: OzelId) => setView({ mode: k } as ViewState);

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 overflow-hidden print:overflow-visible print:h-auto print:block">

      {/* ── TOP HERO HEADER ── */}
      <div
        className="flex-shrink-0 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4f46e5 100%)' }}
      >
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, white, transparent)', transform: 'translate(30%, -30%)' }} />
        <div className="absolute bottom-0 left-10 w-24 h-24 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #a5b4fc, transparent)', transform: 'translateY(40%)' }} />

        <div className="relative px-4 pt-4 pb-5">
          {/* Back + title row */}
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={() => (alan && !search ? setAlanId(null) : onBack())}
              aria-label="Geri"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors flex-shrink-0"
            >
              <ArrowLeftIcon className="w-5 h-5 text-white" />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="text-white font-black text-lg leading-tight">{alan && !search ? `${alan.icon} ${alan.ad}` : '🖨️ Çalışma Kâğıtları'}</h1>
              <p className="text-indigo-200 text-xs font-medium">{alan && !search ? alan.alt : `${totalCount} çalışma kâğıdı hazır`}</p>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 rounded-xl px-3 py-1.5">
              <PrintIcon className="w-4 h-4 text-white" />
              <span className="text-white text-xs font-bold">PDF</span>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base select-none">🔍</span>
            <input
              type="text"
              placeholder="Kâğıt ara… (ör. makas, ıslak, gölge)"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/15 text-white placeholder-indigo-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-white/40 transition-shadow"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-300 hover:text-white text-lg leading-none"
              >×</button>
            )}
          </div>
        </div>

      </div>

      {/* ── CONTENT ── */}
      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-5">

        {/* Arama: alanlardan bağımsız, düz liste */}
        {search.trim() ? (
          aramaSonucu.length + ozelSonuc.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <span className="text-5xl">🔍</span>
              <p className="text-slate-500 font-semibold text-sm">"{search}" için sonuç bulunamadı</p>
              <button onClick={() => setSearch('')} className="text-indigo-500 text-sm font-bold">Temizle</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ozelSonuc.map((k) => <OzelKart key={k} id={k} onAc={ozelAc} />)}
              {aramaSonucu.map(def => <KagitKarti key={def.id} def={def} onSelect={handleSelectWorksheet} kategori />)}
            </div>
          )
        ) : alan ? (
          /* Alan içi: önce özel üreticiler, sonra kategori kategori kâğıtlar */
          <>
            {alan.ozel && alan.ozel.length > 0 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {alan.ozel.map((k) => <OzelKart key={k} id={k} onAc={ozelAc} />)}
              </div>
            )}
            {(alan.kategoriler || []).map((cat) => {
              const items = WORKSHEET_REGISTRY.filter((w) => w.category === cat);
              if (!items.length) return null;
              return (
                <section key={cat}>
                  {(alan.kategoriler || []).length > 1 && (
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-base">{CATEGORY_META[cat]?.icon ?? '📋'}</span>
                      <h2 className="font-black text-slate-700 text-sm">{cat}</h2>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-200 rounded-full px-2 py-0.5">{items.length}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {items.map(def => <KagitKarti key={def.id} def={def} onSelect={handleSelectWorksheet} />)}
                  </div>
                </section>
              );
            })}
          </>
        ) : (
          /* Ana sayfa: alan kutuları */
          <>
            {onerilenler.length > 0 && (
              <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-3">
                <h3 className="mb-2 text-sm font-black text-amber-900">⭐ Çocuğunuzun bu hafta çalıştığı konular ({onerilenler.length})</h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {onerilenler.map(def => <KagitKarti key={`o-${def.id}`} def={def} onSelect={handleSelectWorksheet} />)}
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ALANLAR.map((a) => {
                const sayi = (a.ozel?.length || 0) + WORKSHEET_REGISTRY.filter((w) => a.kategoriler?.includes(w.category)).length;
                return (
                  <button key={a.id} onClick={() => (a.dogrudan ? ozelAc(a.dogrudan) : setAlanId(a.id))}
                    className="flex flex-col items-start gap-1 rounded-3xl p-4 text-left text-white shadow-md transition active:scale-95"
                    style={{ background: a.renk }}>
                    <span className="text-3xl leading-none drop-shadow" aria-hidden="true">{a.icon}</span>
                    <span className="mt-1 text-base font-black leading-tight">{a.ad}</span>
                    <span className="text-[11px] font-semibold leading-snug text-white/85">{a.alt}</span>
                    {!a.dogrudan && <span className="mt-1 rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-black">{sayi} kâğıt</span>}
                  </button>
                );
              })}
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-indigo-100 bg-indigo-50 px-4 py-3">
              <span className="text-xl flex-shrink-0">💻</span>
              <p className="text-xs leading-relaxed text-indigo-800">
                Bir kâğıt seçin, sorular kendiliğinden hazırlanır; <b>Yazdır / PDF</b> ile yazıcıya gönderin. Bilgisayardan yazdırmak daha kolay:{' '}
                <button className="font-mono font-bold underline" onClick={() => { try { void navigator.clipboard?.writeText('https://ilksozum.ozarik.org'); alert('Bağlantı kopyalandı! Bilgisayarınıza gönderebilirsiniz.'); } catch { /* yok say */ } }}>ilksozum.ozarik.org</button>
              </p>
            </div>
          </>
        )}

        <div className="h-6" />
      </main>
    </div>
  );
};

/* ── Kâğıt kartı (sıkı satır; eskisi büyük kutuydu, 80+ kâğıtta liste çok uzuyordu) ── */
const KagitKarti: React.FC<{ def: WorksheetDef; onSelect: (d: WorksheetDef) => void; kategori?: boolean }> = ({ def, onSelect, kategori }) => (
  <button
    onClick={() => onSelect(def)}
    className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-2.5 text-left shadow-sm transition active:scale-[0.98] hover:shadow-md"
  >
    <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-2xl" style={{ backgroundColor: def.color + '22', border: `2px solid ${def.color}55` }} aria-hidden="true">
      {ilkEmoji(def.emoji)}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-extrabold text-slate-800">{def.title}</span>
      <span className="block truncate text-[11px] font-semibold text-slate-500">{kategori ? `${def.category} · ` : ''}{def.subtitle === 'Karışık yönler' ? 'İki yönden sorular' : def.subtitle}</span>
    </span>
    <PrintIcon className="h-4 w-4 flex-shrink-0 text-slate-300" />
  </button>
);

/* ── Özel üretici kartı (kendi ayarları olan kâğıtlar) ── */
const OzelKart: React.FC<{ id: OzelId; onAc: (k: OzelId) => void }> = ({ id, onAc }) => {
  const o = OZEL[id];
  return (
    <button onClick={() => onAc(id)} className="flex w-full items-center gap-3 rounded-2xl p-3 text-left text-white shadow-md transition active:scale-[0.98]" style={{ background: o.renk }}>
      <span className="text-3xl leading-none" aria-hidden="true">{o.icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-black">{o.baslik}</span>
        <span className="block text-[11px] font-semibold leading-snug text-white/85">{o.alt}</span>
      </span>
      <ArrowLeftIcon className="h-5 w-5 flex-shrink-0 rotate-180 text-white/80" />
    </button>
  );
};

export default WorksheetCenterScreen;
