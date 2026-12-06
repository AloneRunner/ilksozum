import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OyunCercevesi, Kutlama, OyunSonu } from '../oyunKiti/OyunKiti.tsx';
import { speak, playEffect } from '../../services/speechService.ts';
import { etkinlikSay } from '../../services/sayac.ts';
import { oturumYaz } from '../../utils/raporKayit.ts';
import { useAppContext } from '../../contexts/AppContext.ts';
import { bilgileriOku, telefonGoster, telefonRakam } from '../../utils/bilgilerim.ts';
import { BILGI_SORULARI as S } from '../../data/hocaIcerik2.ts';
import { karistir, konus, bekle } from './ozelOrtak.tsx';

// Bilgilerim (Güvenlik, Gökhan Hoca 2026-12-05): "Adın ne?" sorularına 3 yazılı seçenekten doğruyu seçer;
// telefon numarası tuş takımıyla tuşlanır (önce numara görünür, ikinci turda gizli). Bilgiyi veli Öğrenci Profili'nde girer.
// Özel adlar kayıtlı değil: cihaz sesiyle okunur. Yanlışta ceza sesi yok, "Bir daha deneyelim."
const ADLAR = ['Ali', 'Ayşe', 'Mehmet', 'Elif', 'Can', 'Zeynep', 'Emre', 'Defne', 'Yusuf', 'Ece', 'Ömer', 'Nil', 'Kerem', 'Asel', 'Berk', 'Duru'];
const KADIN = ['Ayşe', 'Fatma', 'Elif', 'Zeynep', 'Emine', 'Hatice', 'Merve', 'Esra', 'Selin', 'Derya', 'Gül', 'Sevgi'];
const ERKEK = ['Mehmet', 'Ahmet', 'Mustafa', 'Ali', 'Hasan', 'Murat', 'Emre', 'Burak', 'Serkan', 'Kemal', 'Osman', 'Yusuf'];
const SOYADLAR = ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Yıldız', 'Aydın', 'Öztürk', 'Arslan', 'Doğan', 'Kılıç', 'Aslan'];

type Soru = { tur: 'sec'; soru: string; dogru: string; secenekler: string[] } | { tur: 'tel'; soru: string; numara: string; gizli: boolean };
const celdirici = (dogru: string, havuz: string[]) => karistir(havuz.filter((x) => x.toLocaleLowerCase('tr-TR') !== dogru.toLocaleLowerCase('tr-TR'))).slice(0, 2);

const Bilgilerim: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { profile } = useAppContext();
  const ogr = profile.activeProfile;
  const [tur, setTur] = useState(0);
  const sorular = useMemo<Soru[]>(() => {
    const b = bilgileriOku(ogr?.id || 'misafir');
    const ad = b.ad?.trim() || ogr?.name || '';
    const l: Soru[] = [];
    const sec = (soru: string, dogru: string | undefined, havuz: string[]) => { if (dogru?.trim()) l.push({ tur: 'sec', soru, dogru: dogru.trim(), secenekler: karistir([dogru.trim(), ...celdirici(dogru.trim(), havuz)]) }); };
    sec(S.ad, ad, ADLAR);
    sec(S.soyad, b.soyad, SOYADLAR);
    if (ogr?.yas) sec(S.yas, String(ogr.yas), ['3', '4', '5', '6', '7', '8', '9', '10', '11', '12']);
    sec(S.anne, b.anne, KADIN);
    sec(S.baba, b.baba, ERKEK);
    const tel = telefonRakam(b.telefon);
    if (tel.length >= 7) { l.push({ tur: 'tel', soru: S.telefon, numara: tel, gizli: false }); l.push({ tur: 'tel', soru: S.telefon, numara: tel, gizli: true }); }
    return l;
  }, [ogr, tur]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [kutla, setKutla] = useState(false);
  const [bitti, setBitti] = useState(false);
  const [sallanan, setSallanan] = useState<string | null>(null);
  const [yazilan, setYazilan] = useState('');
  const kayit = useRef({ bas: Date.now(), dogru: 0, yanlis: 0, ilk: true });
  const s = sorular[i];

  useEffect(() => { etkinlikSay('Bilgilerim', 'acildi'); }, []);
  useEffect(() => { setYazilan(''); kayit.current.ilk = true; if (s) { const z = setTimeout(() => speak(s.soru), 350); return () => clearTimeout(z); } }, [i, tur]); // eslint-disable-line react-hooks/exhaustive-deps

  const ileri = async (soylenecek: string) => {
    if (kayit.current.ilk) kayit.current.dogru++;
    setKutla(true); await konus(S.dogru); await konus(soylenecek); await bekle(300); setKutla(false);
    if (i + 1 < sorular.length) { setI(i + 1); return; }
    etkinlikSay('Bilgilerim', 'bitti');
    oturumYaz({ ad: 'Bilgilerim', id: 'bilgilerim', sure: Math.round((Date.now() - kayit.current.bas) / 1000), dogru: kayit.current.dogru, toplam: sorular.length, ipucu: 0, yanlis: kayit.current.yanlis, hatalar: [] });
    setBitti(true);
  };
  const yanlis = (k: string) => {
    if (kayit.current.ilk) kayit.current.yanlis++;
    kayit.current.ilk = false; setSallanan(k); setTimeout(() => setSallanan(null), 700); void speak(S.tekrar);
  };
  const secDokun = (x: string) => { if (kutla || s?.tur !== 'sec') return; if (x === s.dogru) void ileri(x); else yanlis(x); };
  const tus = (r: string) => {
    if (kutla || s?.tur !== 'tel') return;
    const beklenen = s.numara[yazilan.length];
    if (r !== beklenen) { yanlis(r); return; }
    void playEffect('correct', { volume: 0.2 });
    const y = yazilan + r; setYazilan(y);
    if (y.length === s.numara.length) void ileri(telefonGoster(s.numara));
  };
  const tekrar = () => { kayit.current = { bas: Date.now(), dogru: 0, yanlis: 0, ilk: true }; setBitti(false); setI(0); setTur((t) => t + 1); };

  if (!sorular.length) return (
    <OyunCercevesi baslik="Bilgilerim" emoji="🪪" onBack={onBack}>
      <div className="absolute inset-0 flex items-center justify-center p-6">
        <div className="max-w-md rounded-3xl bg-white p-6 text-center shadow-lg">
          <span className="text-6xl">🪪</span>
          <p className="mt-3 text-lg font-bold text-slate-700">Bilgiler henüz girilmedi.</p>
          <p className="mt-1 text-sm font-semibold text-slate-500">Veli ya da öğretmen: Öğrenci Profili › Bilgiler › "Bilgilerim" bölümünden ad, anne-baba adı ve telefonu girin.</p>
        </div>
      </div>
    </OyunCercevesi>
  );

  return (
    <OyunCercevesi baslik="Bilgilerim" emoji="🪪" onBack={onBack} adim={i} toplamAdim={sorular.length} yonerge={s?.soru}>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 sm-landscape:gap-2 overflow-y-auto px-3 pb-3">
        {s?.tur === 'sec' && (
          <div className="flex w-full max-w-md flex-col gap-3 sm-landscape:max-w-3xl sm-landscape:flex-row">
            {s.secenekler.map((x) => (
              <button key={x} onClick={() => secDokun(x)}
                className={`flex-1 rounded-3xl bg-white py-5 sm-landscape:py-8 text-4xl font-black text-slate-800 shadow-lg active:scale-95 ${sallanan === x ? 'ok-sallan ring-4 ring-rose-300' : ''}`}>{x}</button>
            ))}
          </div>
        )}
        {s?.tur === 'tel' && (
          <div className="flex flex-col sm-landscape:flex-row items-center gap-3 sm-landscape:gap-6">
            <div className="flex flex-col items-center gap-2">
              {!s.gizli && <span className="rounded-2xl bg-amber-50 px-4 py-1 text-2xl font-black tracking-wider text-amber-900 ring-2 ring-amber-200">{telefonGoster(s.numara)}</span>}
              <div className="flex justify-center gap-1">
                {s.numara.split('').map((_, k) => (
                  <span key={k} className={`flex h-10 w-6 items-center justify-center rounded-lg text-2xl font-black ${k < yazilan.length ? 'bg-emerald-100 text-emerald-800' : k === yazilan.length ? 'bg-sky-100 ring-2 ring-sky-400' : 'bg-slate-100'} ${k === 3 || k === 6 || k === 8 ? 'mr-1.5' : ''}`}>{yazilan[k] ?? ''}</span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''].map((r, k) => r ? (
                <button key={k} onClick={() => tus(r)} className={`h-16 w-16 sm-landscape:h-14 sm-landscape:w-14 rounded-2xl bg-white text-3xl font-black text-slate-800 shadow-lg active:scale-95 ${sallanan === r ? 'ok-sallan ring-4 ring-rose-300' : ''}`}>{r}</button>
              ) : <span key={k} />)}
            </div>
          </div>
        )}
      </div>
      <Kutlama acik={kutla} />
      {bitti && <OyunSonu onTekrar={tekrar} onBack={onBack} />}
    </OyunCercevesi>
  );
};

export default Bilgilerim;
