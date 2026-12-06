import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OyunCercevesi, Kutlama } from '../oyunKiti/OyunKiti.tsx';
import { speak, cancelSpeech } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { ogretmenIzni } from '../../ui/OgretmenKilidi.tsx';
import { yeniId } from '../../utils/oduller.ts';
import { fotoKucult, kendiOykuleriOku, kendiOykuSil, kendiOykuYaz, type KendiOyku, type KendiSayfa } from '../../utils/kendiOykum.ts';
import { konus } from './ozelOrtak.tsx';
import OykuSirala from './OykuSirala.tsx';

// Kendi Öykünü Yap (Gökhan Hoca 2026-12-05: "tüm uygulamanın en güçlü özelliği olur"). Veli/öğretmen kendi fotoğrafını
// ekler, cümleyi yazar, isterse kendi sesiyle okur. Çocuk Sosyal Öyküler gibi sayfa sayfa okur; bitince sıralama.
// Düzenleme öğretmen kilidiyle. Ses kaydı yoksa cümle cihaz sesiyle okunur.
const EMOJILER = ['📖', '🏠', '🏫', '🚗', '👨‍👩‍👧', '🎂', '🛒', '🩺', '✂️', '🌳', '🛁', '🍽️'];
const EN_COK = 10;

const sesCal = (b: Blob) => new Promise<void>((res) => {
  const u = URL.createObjectURL(b); const a = new Audio(u);
  const bitir = () => { URL.revokeObjectURL(u); res(); };
  a.onended = bitir; a.onerror = bitir; a.play().catch(bitir);
});
const sayfaOku = (s: KendiSayfa) => (s.ses ? sesCal(s.ses) : speak(s.yazi));

// --- Okuma ---
const Oku: React.FC<{ oyku: KendiOyku; onBack: () => void }> = ({ oyku, onBack }) => {
  const urller = useMemo(() => oyku.sayfalar.map((s) => URL.createObjectURL(s.foto)), [oyku]);
  useEffect(() => () => urller.forEach((u) => URL.revokeObjectURL(u)), [urller]);
  const [sayfa, setSayfa] = useState(0);
  const [kutla, setKutla] = useState(false);
  const [sirala, setSirala] = useState(false);
  useEffect(() => { if (!sirala) void sayfaOku(oyku.sayfalar[sayfa]); }, [sayfa, sirala]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = oyku.sayfalar[sayfa], son = sayfa === oyku.sayfalar.length - 1;
  if (sirala) return <OykuSirala oyku={{ id: oyku.id, emoji: oyku.emoji, ad: oyku.ad, sayfalar: oyku.sayfalar.map((x, i) => ({ url: urller[i], yazi: x.yazi })) }} onBitti={onBack} />;
  const bitir = async () => {
    setKutla(true); etkinlikSay('Kendi Öyküm', 'bitti'); await konus('Öykü bitti. Aferin!'); setKutla(false);
    if (oyku.sayfalar.length >= 3) setSirala(true); else onBack();
  };
  return (
    <OyunCercevesi baslik={oyku.ad} emoji={oyku.emoji} onBack={onBack} adim={sayfa + 1} toplamAdim={oyku.sayfalar.length}>
      <div className="absolute inset-0 flex flex-col landscape:flex-row items-center justify-center gap-4 px-3 pb-3 overflow-y-auto">
        <img key={urller[sayfa]} src={urller[sayfa]} alt="" draggable={false} className="shrink-0 w-[min(100%,50vh)] sm-landscape:w-[min(46vw,66vh)] lg:w-[min(100%,58vh)] aspect-square object-cover rounded-3xl shadow-xl bg-white" style={{ animation: 'ok-yildiz .35s ease-out both' }} />
        <div className="flex flex-col items-center gap-4 max-w-md">
          <button onClick={() => void sayfaOku(s)} className="text-2xl sm-landscape:text-xl lg:text-3xl font-black text-slate-800 text-center leading-snug active:scale-95">{s.yazi} <span className="text-xl">🔊</span></button>
          <div className="flex gap-3 items-center">
            <button onClick={() => setSayfa(sayfa - 1)} disabled={sayfa === 0} className="px-5 py-4 rounded-3xl bg-white shadow text-2xl font-black disabled:opacity-30 active:scale-95">◀</button>
            {son
              ? <button onClick={() => void bitir()} className="px-7 py-4 rounded-3xl bg-emerald-500 text-white shadow-lg text-2xl font-black active:scale-95">Bitti ⭐</button>
              : <button onClick={() => setSayfa(sayfa + 1)} className="px-7 py-4 rounded-3xl bg-sky-500 text-white shadow-lg text-2xl font-black active:scale-95">▶</button>}
          </div>
        </div>
      </div>
      <Kutlama acik={kutla} />
    </OyunCercevesi>
  );
};

// --- Ses kaydı (MediaRecorder). Cihazda mikrofon izni yoksa düğme uyarı verir. ---
const useKayit = () => {
  const [kayitta, setKayitta] = useState<number | null>(null); // hangi sayfa kaydediliyor
  const r = useRef<MediaRecorder | null>(null);
  const basla = async (i: number, bitti: (b: Blob) => void): Promise<string | null> => {
    try {
      const akis = await navigator.mediaDevices.getUserMedia({ audio: true });
      const m = new MediaRecorder(akis); const parca: Blob[] = [];
      m.ondataavailable = (e) => { if (e.data.size) parca.push(e.data); };
      m.onstop = () => { akis.getTracks().forEach((t) => t.stop()); setKayitta(null); if (parca.length) bitti(new Blob(parca, { type: m.mimeType || 'audio/webm' })); };
      r.current = m; m.start(); setKayitta(i);
      return null;
    } catch { return 'Mikrofon izni yok. Telefonun Ayarlar › Uygulamalar › İlk Sözüm › İzinler bölümünden mikrofonu açabilirsiniz. Şimdilik cümle cihaz sesiyle okunacak.'; }
  };
  const durdur = () => { if (r.current?.state === 'recording') r.current.stop(); };
  useEffect(() => () => durdur(), []);
  return { kayitta, basla, durdur };
};

// --- Düzenleme (yetişkin) ---
const Duzenle: React.FC<{ ilk: KendiOyku; onKapat: (degisti: boolean) => void }> = ({ ilk, onKapat }) => {
  const [o, setO] = useState<KendiOyku>(ilk);
  const [uyari, setUyari] = useState('');
  const [silSor, setSilSor] = useState(false);
  const dosya = useRef<HTMLInputElement>(null);
  const hedef = useRef<number>(-1); // fotoğraf hangi sayfaya (-1: yeni sayfa)
  const { kayitta, basla, durdur } = useKayit();
  const urller = useMemo(() => o.sayfalar.map((s) => URL.createObjectURL(s.foto)), [o.sayfalar]);
  useEffect(() => () => urller.forEach((u) => URL.revokeObjectURL(u)), [urller]);
  const sayfaDegis = (i: number, d: Partial<KendiSayfa>) => setO((x) => ({ ...x, sayfalar: x.sayfalar.map((s, k) => (k === i ? { ...s, ...d } : s)) }));
  const tasi = (i: number, y: number) => setO((x) => { const l = [...x.sayfalar]; const [s] = l.splice(i, 1); l.splice(i + y, 0, s); return { ...x, sayfalar: l }; });
  const fotoSec = (i: number) => { hedef.current = i; dosya.current?.click(); };
  const fotoGeldi = async (f?: File | null) => {
    if (!f) return;
    const foto = await fotoKucult(f);
    if (hedef.current < 0) setO((x) => ({ ...x, sayfalar: [...x.sayfalar, { foto, yazi: '' }] }));
    else sayfaDegis(hedef.current, { foto });
    if (dosya.current) dosya.current.value = '';
  };
  const kaydet = async () => {
    const temiz = { ...o, ad: o.ad.trim() || 'Öyküm', sayfalar: o.sayfalar.filter((s) => s.yazi.trim()) };
    if (!temiz.sayfalar.length) { setUyari('En az bir sayfaya cümle yazın.'); return; }
    await kendiOykuYaz(temiz); onKapat(true);
  };
  const sil = async () => { await kendiOykuSil(o.id); onKapat(true); };
  const kayitDugme = async (i: number) => {
    if (kayitta === i) { durdur(); return; }
    void cancelSpeech();
    const h = await basla(i, (b) => sayfaDegis(i, { ses: b }));
    if (h) setUyari(h);
  };

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-slate-50">
      <header className="flex shrink-0 items-center gap-2 bg-white px-3 py-2 shadow">
        <button onClick={() => onKapat(false)} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-black text-slate-600 active:scale-95">Vazgeç</button>
        <h2 className="flex-1 text-center text-lg font-black text-slate-800">✏️ Öykü hazırla</h2>
        <button onClick={() => void kaydet()} className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-black text-white shadow active:scale-95">Kaydet</button>
      </header>
      <div className="flex-1 overflow-y-auto p-3">
        <div className="mx-auto flex max-w-2xl flex-col gap-3">
          <input value={o.ad} onChange={(e) => setO({ ...o, ad: e.target.value.slice(0, 40) })} placeholder="Öykünün adı, ör. Dişçiye Gidiyorum"
            className="rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-base font-black text-slate-800" aria-label="Öykünün adı" />
          <div className="flex flex-wrap gap-1.5">
            {EMOJILER.map((e) => <button key={e} onClick={() => setO({ ...o, emoji: e })} aria-pressed={o.emoji === e} className={`h-10 w-10 rounded-xl bg-white text-2xl shadow-sm ${o.emoji === e ? 'ring-4 ring-sky-400' : ''}`}>{e}</button>)}
          </div>
          <p className="text-xs font-semibold text-slate-500">Her sayfa bir fotoğraf ve bir kısa cümle. Cümleyi çocuğun ağzından yazın: "Dişçiye gidiyorum." İsterseniz 🎤 ile kendi sesinizle okuyun.</p>
          {o.sayfalar.map((s, i) => (
            <div key={i} className="flex gap-2 rounded-2xl bg-white p-2 shadow-sm">
              <button onClick={() => fotoSec(i)} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100" aria-label={`${i + 1}. sayfanın fotoğrafını değiştir`}>
                <img src={urller[i]} alt="" className="h-full w-full object-cover" />
                <span className="absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-xs font-black text-white">{i + 1}</span>
              </button>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <textarea value={s.yazi} onChange={(e) => sayfaDegis(i, { yazi: e.target.value.slice(0, 120) })} rows={2} placeholder="Cümle"
                  className="w-full resize-none rounded-lg border-2 border-slate-200 px-2 py-1 text-sm font-bold text-slate-800" />
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => void kayitDugme(i)} className={`rounded-full px-3 py-1 text-xs font-black ${kayitta === i ? 'animate-pulse bg-rose-500 text-white' : 'bg-rose-50 text-rose-600'}`}>{kayitta === i ? '⏹ Durdur' : s.ses ? '🎤 Yeniden oku' : '🎤 Sesimle oku'}</button>
                  {s.ses && <button onClick={() => void sesCal(s.ses!)} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600">▶ Dinle</button>}
                  {s.ses && <button onClick={() => sayfaDegis(i, { ses: undefined })} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-500">Sesi sil</button>}
                  <span className="flex-1" />
                  <button disabled={i === 0} onClick={() => tasi(i, -1)} className="h-7 w-7 rounded-lg bg-slate-100 font-black text-slate-600 disabled:opacity-30" aria-label="Yukarı">↑</button>
                  <button disabled={i === o.sayfalar.length - 1} onClick={() => tasi(i, 1)} className="h-7 w-7 rounded-lg bg-slate-100 font-black text-slate-600 disabled:opacity-30" aria-label="Aşağı">↓</button>
                  <button onClick={() => setO({ ...o, sayfalar: o.sayfalar.filter((_, k) => k !== i) })} className="h-7 w-7 rounded-lg bg-rose-50 font-black text-rose-500" aria-label="Sayfayı sil">✕</button>
                </div>
              </div>
            </div>
          ))}
          {o.sayfalar.length < EN_COK && (
            <button onClick={() => fotoSec(-1)} className="rounded-2xl border-4 border-dashed border-sky-300 bg-sky-50 py-5 text-lg font-black text-sky-700 active:scale-95">📷 Fotoğraf ekle ({o.sayfalar.length + 1}. sayfa)</button>
          )}
          {uyari && <p className="rounded-xl bg-amber-50 p-2 text-center text-sm font-bold text-amber-800">{uyari}</p>}
          {ilk.sayfalar.length > 0 && (silSor
            ? <div className="flex justify-center gap-2"><button onClick={() => void sil()} className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-black text-white">Evet, öyküyü sil</button><button onClick={() => setSilSor(false)} className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-black text-slate-600">Vazgeç</button></div>
            : <button onClick={() => setSilSor(true)} className="self-center text-sm font-black text-rose-500">🗑️ Öyküyü sil</button>)}
          <p className="text-center text-xs font-semibold text-slate-400">🔒 Fotoğraflar ve sesler yalnız bu cihazda durur, hiçbir yere gönderilmez.</p>
        </div>
      </div>
      <input ref={dosya} type="file" accept="image/*" className="hidden" onChange={(e) => void fotoGeldi(e.target.files?.[0])} />
    </div>
  );
};

// --- Liste ---
const KendiOykum: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [liste, setListe] = useState<KendiOyku[] | null>(null);
  const [okunan, setOkunan] = useState<KendiOyku | null>(null);
  const [duzenlenen, setDuzenlenen] = useState<KendiOyku | null>(null);
  const yukle = () => { void kendiOykuleriOku().then(setListe); };
  useEffect(() => { yukle(); etkinlikSay('Kendi Öyküm', 'acildi'); }, []);
  const kapaklar = useMemo(() => (liste || []).map((o) => (o.sayfalar[0] ? URL.createObjectURL(o.sayfalar[0].foto) : '')), [liste]);
  useEffect(() => () => kapaklar.forEach((u) => u && URL.revokeObjectURL(u)), [kapaklar]);
  const duzenle = async (o?: KendiOyku) => { if (await ogretmenIzni()) setDuzenlenen(o || { id: yeniId(), ad: '', emoji: '📖', sayfalar: [], t: Date.now() }); };

  if (okunan) return <Oku oyku={okunan} onBack={() => setOkunan(null)} />;
  return (
    <OyunCercevesi baslik="Kendi Öykülerim" emoji="📸" onBack={onBack} yonerge={liste?.length ? 'Bir öykü seç.' : undefined}>
      <div className="absolute inset-0 overflow-y-auto px-3 pb-4">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 landscape:grid-cols-4">
          {(liste || []).map((o, i) => (
            <div key={o.id} className="relative">
              <button onClick={() => setOkunan(o)} className="flex w-full flex-col overflow-hidden rounded-3xl bg-white shadow-lg active:scale-95">
                {kapaklar[i] ? <img src={kapaklar[i]} alt="" className="aspect-square w-full object-cover" /> : <span className="py-8 text-6xl">{o.emoji}</span>}
                <span className="truncate px-2 py-2 text-center text-lg font-black text-slate-800">{o.emoji} {o.ad}</span>
              </button>
              <button onClick={() => void duzenle(o)} className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-xs font-black text-slate-600 shadow" aria-label={`${o.ad} düzenle`}>✏️</button>
            </div>
          ))}
          <button onClick={() => void duzenle()} className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-3xl border-4 border-dashed border-sky-300 bg-sky-50 p-3 text-center active:scale-95">
            <span className="text-5xl">➕</span>
            <span className="text-lg font-black text-sky-800">Yeni öykü</span>
            <span className="text-xs font-semibold text-sky-700">Kendi fotoğraflarınızla</span>
          </button>
        </div>
        {liste && !liste.length && <p className="mx-auto mt-4 max-w-md text-center text-sm font-semibold text-slate-500">Çocuğunuzun yaşayacağı yeni bir durumu (dişçi, yeni okul, düğün…) kendi fotoğraflarınızla anlatın. Önceden birlikte birkaç kez okuyun.</p>}
      </div>
      {duzenlenen && <Duzenle ilk={duzenlenen} onKapat={(d) => { setDuzenlenen(null); if (d) yukle(); }} />}
    </OyunCercevesi>
  );
};

export default KendiOykum;
