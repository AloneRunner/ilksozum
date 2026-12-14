import React, { useEffect, useRef, useState } from 'react';
import { OyunCercevesi, Kutlama, OyunSonu } from '../oyunKiti/OyunKiti.tsx';
import { speak, playEffect } from '../../services/speechService.ts';
import { etkinlikSay, basariSay } from '../../services/sayac.ts';
import { oturumYaz } from '../../utils/raporKayit.ts';
import { SAYI_ADLARI, TOPLAMA_SORU, toplamaDogru, taneBulSoru, taneBulDogru } from './ozelVeri.ts';
import { karistir, zar, bekle, konus } from './ozelOrtak.tsx';

// Dokun Say (Gökhan Hoca, yöntem-teknik belgesi): rakamın çizgisi üstünde "dokunma noktaları" var; nokta sayısı
// rakamın değeri kadar. 1–5 tek nokta; 6–9'da halkalı (çift) noktalar var, onlara iki kez dokunulur. 0'da nokta yok.
// Üç aşama: Tanı (1→9 sırayla), Say (noktaları say, o kadar nesneyi bul), Topla (iki rakamın noktalarını art arda say).
// Konuşma: yalnız var olan Gökçe kayıtları ("Bir", "İki"… "Her birine dokun.", "Beş tane olanı bul." …).
// Sayarken her dokunuşun sözü bitmeden yeni dokunuş alınmaz (üst üste binmesin; bire bir sayma).

const OYUN_ID = 'dokunSay';
const SAYAC_ADI = 'Dokun Say';
const BASLIK = 'Dokun Say';
const EMOJI = '👆';
const SORU_SAYISI = 10;
const GECME = 8;
const DOKUN_SOZ = 'Her birine dokun.';
const NESNE_EMOJI = ['🍎', '🍌', '🍓', '🍊', '⚽', '🚗', '🎈', '🦆', '⭐', '🐟'];

const ilkBuyuk = (s: string) => s.replace(/^./, (c) => c.toLocaleUpperCase('tr-TR'));
const sayiSozu = (n: number) => ilkBuyuk(SAYI_ADLARI[n]);

// --- Rakam çizimleri (viewBox 0 0 100 140, çizgi kalınlığı 16) ---
// Noktalar çizginin üstünde; aralarında en az ~30 birim var: dokunma alanı (yarıçap 15) telefonda ≥ 44 px kalır.
// 6 = 3 halkalı · 7 = 3 halkalı + 1 tek · 8 = 4 halkalı · 9 = 4 halkalı + 1 tek
interface Nokta { x: number; y: number; cift?: boolean }
interface Cizim { yol: string; noktalar: Nokta[] }
const RAKAMLAR: Record<number, Cizim> = {
  1: { yol: 'M 34 34 L 56 14 L 56 126', noktalar: [{ x: 56, y: 70 }] },
  2: { yol: 'M 22 42 C 22 6, 80 6, 80 40 C 80 66, 50 86, 20 126 L 84 126', noktalar: [{ x: 22, y: 42 }, { x: 84, y: 126 }] },
  3: {
    yol: 'M 22 30 C 30 6, 80 8, 78 36 C 76 58, 56 66, 44 68 C 62 68, 84 80, 82 102 C 80 132, 30 136, 18 112',
    noktalar: [{ x: 22, y: 30 }, { x: 44, y: 68 }, { x: 18, y: 112 }],
  },
  4: { yol: 'M 64 128 L 64 14 L 16 92 L 88 92', noktalar: [{ x: 64, y: 14 }, { x: 16, y: 92 }, { x: 88, y: 92 }, { x: 64, y: 128 }] },
  5: {
    yol: 'M 80 16 L 32 16 L 28 62 C 44 50, 84 54, 82 92 C 80 132, 30 134, 18 112',
    noktalar: [{ x: 80, y: 16 }, { x: 32, y: 16 }, { x: 28, y: 62 }, { x: 82, y: 92 }, { x: 18, y: 112 }],
  },
  6: {
    yol: 'M 76 20 C 56 6, 22 20, 22 98 A 30 30 0 1 0 82 98 A 30 30 0 1 0 22 98',
    noktalar: [{ x: 76, y: 20, cift: true }, { x: 82, y: 98, cift: true }, { x: 52, y: 128, cift: true }],
  },
  7: {
    yol: 'M 16 16 L 84 16 L 40 128',
    noktalar: [{ x: 16, y: 16 }, { x: 84, y: 16, cift: true }, { x: 62, y: 72, cift: true }, { x: 40, y: 128, cift: true }],
  },
  8: {
    yol: 'M 26 40 A 24 24 0 1 0 74 40 A 24 24 0 1 0 26 40 M 20 95 A 30 30 0 1 0 80 95 A 30 30 0 1 0 20 95',
    noktalar: [{ x: 26, y: 40, cift: true }, { x: 74, y: 40, cift: true }, { x: 20, y: 95, cift: true }, { x: 80, y: 95, cift: true }],
  },
  9: {
    yol: 'M 20 44 A 28 28 0 1 0 76 44 A 28 28 0 1 0 20 44 M 76 44 L 76 128',
    noktalar: [{ x: 48, y: 16, cift: true }, { x: 20, y: 44, cift: true }, { x: 48, y: 72, cift: true }, { x: 76, y: 90, cift: true }, { x: 76, y: 128 }],
  },
};
const gerek = (p: Nokta) => (p.cift ? 2 : 1);

// Tek rakam: çizgi + dokunma noktaları. sayilar[d] = o noktada söylenen sayılar (halkalıda en çok 2)
const RakamCiz: React.FC<{ n: number; sayilar: number[][]; soluk?: boolean; sinif: string; onDokun?: (d: number) => void }> = ({ n, sayilar, soluk, sinif, onDokun }) => {
  const c = RAKAMLAR[n];
  const tamam = c.noktalar.every((p, d) => (sayilar[d]?.length || 0) >= gerek(p));
  return (
    <svg viewBox="-9 -9 118 158" overflow="visible" className={`shrink-0 select-none transition-all duration-500 ${soluk ? 'opacity-40' : ''} ${sinif}`}
      style={{ touchAction: 'manipulation', aspectRatio: '118 / 158' }} role="img" aria-label={`${n} rakamı`}>
      <path d={c.yol} fill="none" stroke={tamam ? '#10b981' : '#0284c7'} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" className="transition-colors duration-500" />
      {c.noktalar.map((p, d) => {
        const s = sayilar[d] || [], dolu = s.length;
        return (
          <g key={d} onPointerDown={(e) => { e.preventDefault(); onDokun?.(d); }} style={{ cursor: onDokun ? 'pointer' : 'default' }}>
            {p.cift && <circle cx={p.x} cy={p.y} r={12.5} fill={dolu >= 2 ? '#6ee7b7' : '#ffffff'} stroke={dolu >= 2 ? '#047857' : '#f59e0b'} strokeWidth={3} />}
            <circle cx={p.x} cy={p.y} r={p.cift ? 7 : 8.5} fill={dolu >= 1 ? '#10b981' : '#ffffff'} stroke={dolu >= 1 ? '#047857' : '#f59e0b'} strokeWidth={3} />
            {dolu > 0 && (
              <text x={p.x} y={p.y} dy="0.36em" textAnchor="middle" fontSize={p.cift ? 8.5 : 10.5} fontWeight={900} fill="#ffffff" pointerEvents="none">{s[dolu - 1]}</text>
            )}
            {/* görünmez dokunma alanı */}
            <circle cx={p.x} cy={p.y} r={15} fill="transparent" pointerEvents="all" />
          </g>
        );
      })}
    </svg>
  );
};

// Bir ya da iki rakamın noktalarını sırayla saydıran alan. İki rakamda önce birincisi biter, sayma ikincide sürer.
// Her dokunuşta sayı söylenir; söz bitmeden (en çok ~1,3 sn) yeni dokunuş alınmaz. Hepsi sayılınca onTamam.
type Boyut = 'tek' | 'tekKucuk' | 'cift' | 'ciftKucuk';
const BOYUT: Record<Boyut, string> = {
  tek: 'w-[min(80vw,40vh)] sm-landscape:w-[min(40vw,52vh)]',
  tekKucuk: 'w-[min(46vw,25vh)] sm-landscape:w-[min(26vw,46vh)]',
  cift: 'w-[min(39vw,32vh)] sm-landscape:w-[min(30vw,52vh)]',
  ciftKucuk: 'w-[min(30vw,20vh)] sm-landscape:w-[min(17vw,40vh)]',
};
const SaymaAlani: React.FC<{ rakamlar: number[]; kucuk?: boolean; onTamam: () => void }> = ({ rakamlar, kucuk, onTamam }) => {
  const [sayilar, setSayilar] = useState<number[][][]>(() => rakamlar.map((r) => RAKAMLAR[r].noktalar.map(() => [])));
  const durum = useRef({ sayilar, kilit: false, canli: true });
  useEffect(() => { durum.current.canli = true; return () => { durum.current.canli = false; }; }, []);
  const hedef = rakamlar.reduce((a, b) => a + b, 0);
  const rakamSayisi = (s: number[][]) => s.reduce((a, x) => a + x.length, 0);
  const aktifBul = (s: number[][][]) => { const i = s.findIndex((x, r) => rakamSayisi(x) < rakamlar[r]); return i < 0 ? rakamlar.length : i; };
  const aktif = aktifBul(sayilar);

  const dokun = async (r: number, d: number) => {
    const st = durum.current;
    if (st.kilit) return;
    const s = st.sayilar;
    if (r !== aktifBul(s)) return;
    const p = RAKAMLAR[rakamlar[r]].noktalar[d];
    if (s[r][d].length >= gerek(p)) return;
    const n = s.reduce((a, x) => a + rakamSayisi(x), 0) + 1;
    const y = s.map((rr, i) => (i !== r ? rr : rr.map((dd, j) => (j !== d ? dd : [...dd, n]))));
    st.sayilar = y; setSayilar(y); st.kilit = true;
    await Promise.race([speak(sayiSozu(n)), bekle(1300)]);
    if (!st.canli) return;
    if (n >= hedef) { onTamam(); return; } // kilit açık kalmaz: sayma bitti
    st.kilit = false;
  };

  const boyut: Boyut = rakamlar.length > 1 ? (kucuk ? 'ciftKucuk' : 'cift') : (kucuk ? 'tekKucuk' : 'tek');
  return (
    <div className="flex items-center justify-center gap-2 rounded-3xl bg-white/80 p-2 shadow-lg">
      {rakamlar.map((r, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className={`font-black text-slate-500 ${kucuk ? 'text-3xl' : 'text-4xl sm-landscape:text-5xl'}`}>+</span>}
          <RakamCiz n={r} sayilar={sayilar[i]} soluk={i > aktif} sinif={BOYUT[boyut]} onDokun={(d) => void dokun(i, d)} />
        </React.Fragment>
      ))}
    </div>
  );
};

// --- Aşama 0: Tanı (1→9 sırayla; kayıt: süreli, sorusuz) ---
const Tani: React.FC<{ onBack: () => void; onBitti: () => void }> = ({ onBack, onBitti }) => {
  const [i, setI] = useState(0);
  const [oyun, setOyun] = useState(0);
  const [kutla, setKutla] = useState(false);
  const [bitti, setBitti] = useState(false);
  const bas = useRef(Date.now());
  const canli = useRef(true);
  const n = i + 1;
  useEffect(() => () => { canli.current = false; }, []);
  useEffect(() => {
    if (i !== 0 || bitti) return;
    const z = setTimeout(() => void speak(DOKUN_SOZ), 350);
    return () => clearTimeout(z);
  }, [i, oyun]); // eslint-disable-line react-hooks/exhaustive-deps

  const tamam = async () => {
    setKutla(true); await bekle(700); // Kutlama tonu çalar, sonra rakamın adı
    await konus(`${sayiSozu(n)}!`);
    if (!canli.current) return;
    setKutla(false);
    if (n < 9) { setI(i + 1); return; }
    etkinlikSay(SAYAC_ADI, 'bitti');
    oturumYaz({ ad: `${BASLIK} · Tanı`, id: OYUN_ID, sure: Math.round((Date.now() - bas.current) / 1000), dogru: 0, toplam: 0, ipucu: 0, yanlis: 0, hatalar: [], sayisiz: true });
    onBitti();
    setBitti(true);
  };

  return (
    <OyunCercevesi baslik={`${BASLIK} · Tanı`} emoji={EMOJI} onBack={onBack} adim={i} toplamAdim={9} yonerge={DOKUN_SOZ}>
      <div className="absolute inset-0 flex items-center justify-center px-3 pb-3 overflow-y-auto">
        <SaymaAlani key={`${oyun}-${i}`} rakamlar={[n]} onTamam={() => void tamam()} />
      </div>
      <Kutlama acik={kutla} />
      {bitti && <OyunSonu onTekrar={() => { setBitti(false); setI(0); setOyun((o) => o + 1); bas.current = Date.now(); }} onBack={onBack} />}
    </OyunCercevesi>
  );
};

// --- Aşama 1–2: Say ve Topla (10 soru; SecimOyunu ile aynı kayıt ve tekrar kuralı) ---
type Tip = 'say' | 'topla';
interface Soru { rakamlar: number[]; dogru: number; secenekler: number[]; emoji: string; tekrar?: boolean }

const sorulariKur = (tip: Tip): Soru[] => {
  if (tip === 'say') {
    // 1–9 hepsi bir kez + bir rastgele; art arda aynı rakam gelmesin
    let sira = karistir([...Array.from({ length: 9 }, (_, k) => k + 1), 1 + zar(9)]);
    for (let deneme = 0; deneme < 20 && sira.some((x, k) => k > 0 && sira[k - 1] === x); deneme++) sira = karistir(sira);
    return sira.map((n) => {
      const yakin = karistir(Array.from({ length: 9 }, (_, k) => k + 1).filter((x) => x !== n && Math.abs(x - n) <= 3)).slice(0, 2);
      return { rakamlar: [n], dogru: n, secenekler: karistir([n, ...yakin]), emoji: NESNE_EMOJI[zar(NESNE_EMOJI.length)] };
    });
  }
  const ciftler: [number, number][] = [];
  for (let a = 1; a <= 9; a++) for (let b = 1; a + b <= 10; b++) ciftler.push([a, b]);
  return karistir(ciftler).slice(0, SORU_SAYISI).map(([a, b]) => {
    const t = a + b;
    const yakin = karistir(Array.from({ length: 10 }, (_, k) => k + 1).filter((x) => x !== t && Math.abs(x - t) <= 2)).slice(0, 2);
    return { rakamlar: [a, b], dogru: t, secenekler: [t, ...yakin].sort((x, y) => x - y), emoji: '' };
  });
};

const soruSozu = (tip: Tip, s: Soru) => (tip === 'say' ? taneBulSoru(s.dogru) : TOPLAMA_SORU);
const dogruSozu = (tip: Tip, s: Soru) => (tip === 'say' ? taneBulDogru(s.dogru) : toplamaDogru(s.dogru));
const soruAdi = (tip: Tip, s: Soru) => (tip === 'say' ? `${s.dogru} (nesne bul)` : `${s.rakamlar[0]} + ${s.rakamlar[1]}`);

const NesneGrubu: React.FC<{ emoji: string; n: number }> = ({ emoji, n }) => (
  <span className="grid grid-cols-3 place-items-center gap-0.5 p-2 min-h-[min(28vw,15vh)] sm-landscape:min-h-[30vh] content-center text-[min(7vw,3.6vh)] sm-landscape:text-[6.5vh] leading-none">
    {Array.from({ length: n }, (_, k) => <span key={k}>{emoji}</span>)}
  </span>
);

const SoruAsamasi: React.FC<{ tip: Tip; onBack: () => void; onBitti: (dogru: number, toplam: number) => void }> = ({ tip, onBack, onBitti }) => {
  const ad = tip === 'say' ? 'Say' : 'Topla';
  const [oyun, setOyun] = useState(0);
  const [sorular, setSorular] = useState<Soru[]>(() => sorulariKur(tip));
  const [i, setI] = useState(0);
  const [faz, setFaz] = useState<'say' | 'cevap'>('say');
  const [sonen, setSonen] = useState<number[]>([]);
  const [sallanan, setSallanan] = useState<number | null>(null);
  const [kilit, setKilit] = useState(false);
  const [kutla, setKutla] = useState(false);
  const [bitti, setBitti] = useState(false);
  const asilSayi = useRef(sorular.length);
  const dogrular = useRef(0);
  const ilkDeneme = useRef(true);
  const ilkDokunus = useRef(true);
  const gosterim = useRef(Date.now());
  const canli = useRef(true);
  const yeniKayit = () => ({ bas: Date.now(), ipucu: 0, yanlis: 0, hatalar: [] as string[], gecikme: [] as number[], konum: [] as number[], karisan: [] as [string, string][], ikinci: 0 });
  const kayit = useRef(yeniKayit());
  const soru = sorular[i];

  useEffect(() => { canli.current = true; return () => { canli.current = false; }; }, []);
  useEffect(() => {
    if (!soru || bitti) return;
    setFaz('say'); setSonen([]); setSallanan(null); setKilit(false); ilkDeneme.current = true; ilkDokunus.current = true;
    if (i !== 0) return; // yönerge yalnız ilk soruda söylenir (az konuş); balona dokununca tekrar
    const z = setTimeout(() => void speak(DOKUN_SOZ), 350);
    return () => clearTimeout(z);
  }, [i, oyun]); // eslint-disable-line react-hooks/exhaustive-deps

  const saymaBitti = async () => {
    await bekle(250);
    if (!canli.current) return;
    setFaz('cevap'); gosterim.current = Date.now();
    void speak(soruSozu(tip, soru));
  };

  const sec = async (x: number) => {
    if (faz !== 'cevap' || kilit || sonen.includes(x)) return;
    if (ilkDokunus.current && !soru.tekrar) {
      ilkDokunus.current = false;
      const k = kayit.current;
      k.gecikme.push((Date.now() - gosterim.current) / 1000);
      k.konum.push(soru.secenekler.indexOf(x));
      if (x !== soru.dogru) k.karisan.push([String(soru.dogru), String(x)]);
    }
    if (x !== soru.dogru) {
      ilkDeneme.current = false;
      if (!soru.tekrar) kayit.current.yanlis++;
      setSallanan(x); void playEffect('softincorrect', { volume: 0.4 });
      setTimeout(() => { setSallanan(null); setSonen((s) => [...s, x]); }, 700);
      return;
    }
    setKilit(true);
    let sira = sorular;
    if (!soru.tekrar) {
      if (ilkDeneme.current) dogrular.current++;
      else {
        const k = kayit.current;
        k.hatalar.push(soruAdi(tip, soru)); if (sonen.length >= 2) k.ipucu++; else k.ikinci++;
        const yer = Math.min(i + 3 + zar(2), sorular.length); // 2 ya da 3 soru sonra bir kez daha (puana sayılmaz)
        sira = [...sorular.slice(0, yer), { ...soru, tekrar: true, secenekler: tip === 'say' ? karistir(soru.secenekler) : soru.secenekler }, ...sorular.slice(yer)];
        setSorular(sira);
      }
    }
    setKutla(true); await bekle(700);
    await konus(dogruSozu(tip, soru));
    if (!canli.current) return;
    setKutla(false);
    if (i + 1 < sira.length) { setI(i + 1); return; }
    etkinlikSay(SAYAC_ADI, 'bitti'); basariSay(SAYAC_ADI, dogrular.current, asilSayi.current);
    const k = kayit.current;
    oturumYaz({ ad: `${BASLIK} · ${ad}`, id: OYUN_ID, sure: Math.round((Date.now() - k.bas) / 1000), dogru: dogrular.current, toplam: asilSayi.current,
      ipucu: k.ipucu, yanlis: k.yanlis, hatalar: k.hatalar,
      gecikme: k.gecikme.length ? Math.round((k.gecikme.reduce((a, b) => a + b, 0) / k.gecikme.length) * 10) / 10 : undefined,
      karisan: k.karisan, konum: k.konum, sikSay: 3, ikinci: k.ikinci });
    onBitti(dogrular.current, asilSayi.current);
    setBitti(true);
  };

  const tekrar = () => {
    const yeni = sorulariKur(tip);
    asilSayi.current = yeni.length; dogrular.current = 0; kayit.current = yeniKayit();
    setSorular(yeni); setBitti(false); setI(0); setOyun((o) => o + 1);
  };

  if (!soru) return null;
  const ipucu = sonen.length >= 2;
  const cevap = faz === 'cevap';
  return (
    <OyunCercevesi baslik={`${BASLIK} · ${ad}`} emoji={EMOJI} onBack={onBack} adim={i} toplamAdim={sorular.length} yonerge={cevap ? soruSozu(tip, soru) : DOKUN_SOZ}>
      <div className="absolute inset-0 flex flex-col landscape:flex-row items-center justify-center gap-4 sm-landscape:gap-3 px-3 pb-3 overflow-y-auto">
        <SaymaAlani key={`${oyun}-${i}`} rakamlar={soru.rakamlar} kucuk={cevap} onTamam={() => void saymaBitti()} />
        {cevap && (
          <div className="grid w-full max-w-md landscape:max-w-[50%] grid-cols-3 gap-3 sm-landscape:gap-2">
            {soru.secenekler.map((x) => {
              const soldu = sonen.includes(x), parla = ipucu && x === soru.dogru;
              return (
                <button key={x} onClick={() => void sec(x)} disabled={soldu}
                  className={`relative flex items-center justify-center rounded-3xl bg-white shadow-lg overflow-hidden transition-all active:scale-95 ${soldu ? 'opacity-25' : ''} ${parla ? 'ring-8 ring-amber-300 animate-pulse' : ''} ${sallanan === x ? 'ok-sallan ring-4 ring-rose-300' : ''}`}>
                  {tip === 'say'
                    ? <NesneGrubu emoji={soru.emoji} n={x} />
                    : <span className="py-4 sm-landscape:py-3 text-6xl sm-landscape:text-5xl font-black text-sky-700">{x}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <Kutlama acik={kutla} />
      {bitti && <OyunSonu onTekrar={tekrar} onBack={onBack} />}
    </OyunCercevesi>
  );
};

// --- Giriş: aşama seçimi ---
const OrnekNokta: React.FC<{ cift?: boolean }> = ({ cift }) => (
  <svg viewBox="0 0 30 30" className="inline-block h-7 w-7 align-middle" aria-hidden>
    {cift && <circle cx={15} cy={15} r={12.5} fill="#ffffff" stroke="#f59e0b" strokeWidth={3} />}
    <circle cx={15} cy={15} r={cift ? 7 : 8.5} fill="#ffffff" stroke="#f59e0b" strokeWidth={3} />
  </svg>
);

export const DokunSay: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [ekran, setEkran] = useState<'giris' | 'tani' | Tip>('giris');
  const [sonuc, setSonuc] = useState<string | null>(null);
  const giris = () => setEkran('giris');
  useEffect(() => { etkinlikSay(SAYAC_ADI, 'acildi'); }, []);

  if (ekran === 'tani') return <Tani onBack={giris} onBitti={() => setSonuc('✅ Tanı bitti: 1’den 9’a bütün rakamlar sayıldı.')} />;
  if (ekran === 'say' || ekran === 'topla') {
    const ad = ekran === 'say' ? 'Say' : 'Topla';
    return (
      <SoruAsamasi key={ekran} tip={ekran} onBack={giris}
        onBitti={(d, t) => setSonuc(d >= GECME ? `✅ ${ad}: ${d}/${t}. Aferin!` : `${ad}: ${d}/${t}. Bir daha çalışalım.`)} />
    );
  }

  const kart = 'w-full flex items-center gap-3 rounded-3xl bg-white p-4 shadow-md text-left active:scale-[.98] transition-transform';
  return (
    <OyunCercevesi baslik={BASLIK} emoji={EMOJI} onBack={onBack}>
      <div className="absolute inset-0 overflow-y-auto px-3 pb-6 space-y-3 pt-2 max-w-xl mx-auto">
        <p className="px-2 text-sm text-slate-600">
          Rakamdaki noktalara dokunarak say ve topla. Her rakamda, değeri kadar dokunma var.
          <span className="block mt-1"><OrnekNokta /> Tek nokta: bir kez dokun. <OrnekNokta cift /> Halkalı nokta: iki kez dokun (6, 7, 8, 9).</span>
        </p>
        {sonuc && <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 px-4 py-2 text-center font-bold text-amber-900">{sonuc}</div>}
        <button className={kart} onClick={() => { setSonuc(null); setEkran('tani'); }}>
          <span className="text-4xl">📖</span>
          <span><span className="block text-xl font-black text-slate-800">Tanı</span><span className="text-sm text-slate-500">1’den 9’a: noktalara dokun, say</span></span>
        </button>
        <button className={kart} onClick={() => { setSonuc(null); setEkran('say'); }}>
          <span className="w-10 shrink-0 text-center text-2xl font-black text-sky-600">1</span>
          <span><span className="block text-xl font-black text-slate-800">Say</span><span className="text-sm text-slate-500">Noktaları say, o kadar nesneyi bul</span></span>
        </button>
        <button className={kart} onClick={() => { setSonuc(null); setEkran('topla'); }}>
          <span className="w-10 shrink-0 text-center text-2xl font-black text-sky-600">2</span>
          <span><span className="block text-xl font-black text-slate-800">Topla</span><span className="text-sm text-slate-500">İki rakamın noktalarını art arda say (toplam en çok 10)</span></span>
        </button>
        <p className="px-2 text-xs text-slate-500">Say ve Topla {SORU_SAYISI}’ar soru; {GECME}’i ilk denemede doğru olunca “Aferin!” yazar.</p>
      </div>
    </OyunCercevesi>
  );
};

export default DokunSay;
