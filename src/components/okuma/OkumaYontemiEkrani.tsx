// Okuma yöntemi ekranı (Gökhan Hoca, 2026-12-07): ders haritası + ders akışı. ELAKİN ve ANETİL aynı ekranı kullanır.
// Dersler kilitli değil (Hoca: geçiş için süre/doğruluk ölçütü yok); sıradaki ders vurgulanır, bitenler ✓ alır.
import React, { useEffect, useMemo, useState } from 'react';
import { OyunCercevesi, Kutlama } from '../oyunKiti/OyunKiti.tsx';
import { useAppContext } from '../../contexts/AppContext.ts';
import { cancelSpeech } from '../../services/speechService.ts';
import { okumaYontemleri, type OkumaDersi, type OkumaYontemi } from '../../data/okuma/dersler.ts';
import { ADIM_ADI, OkumaAdimi } from './OkumaAdimlari.tsx';
import { OlcumCubugu, olculenKelime, olcumAcikMi, olcumAyarla } from './OkumaOlcum.tsx';

const anahtar = (d: OkumaDersi) => `okuma-${d.id}`;

const DersAkisi: React.FC<{ yontem: OkumaYontemi; ders: OkumaDersi; olcum: boolean; onBitti: () => void; onGeri: () => void }> = ({ yontem, ders, olcum, onBitti, onGeri }) => {
  const [i, setI] = useState(0);
  const [kutlama, setKutlama] = useState(false);
  const adim = ders.adimlar[i];
  const ornekler = useMemo(() => {
    const k = ders.adimlar.find((a) => a.tur === 'kelime');
    return k && k.tur === 'kelime' ? k.kelimeler.filter((w) => ders.yeni.some((h) => w.startsWith(h))).concat(k.kelimeler) : [];
  }, [ders]);
  useEffect(() => () => { try { cancelSpeech(); } catch { /* yok say */ } }, []);
  const devam = () => {
    try { cancelSpeech(); } catch { /* yok say */ }
    if (i + 1 < ders.adimlar.length) setI(i + 1); else setKutlama(true);
  };
  return (
    <OyunCercevesi baslik={`${ders.no}. ders · ${ders.tekrar ? 'Tekrar' : ders.baslik}`} emoji={yontem.emoji} onBack={onGeri} adim={i + 1} toplamAdim={ders.adimlar.length}>
      <div className="absolute inset-0 overflow-y-auto px-3 pb-24 pt-2 flex flex-col items-center">
        <OkumaAdimi key={`${ders.id}-${i}`} adim={adim} renk={yontem.renk} yeni={ders.yeni} ornekler={ornekler} onDevam={devam} />
        {olcum && olculenKelime(adim) !== null && (
          <OlcumCubugu key={`o-${ders.id}-${i}`} anahtar={`${ders.id}:${i}`} toplam={olculenKelime(adim)!}
            ad={`${yontem.ad} ${ders.no}. ders: ${ADIM_ADI[adim.tur]}`} />
        )}
      </div>
      <div className="absolute bottom-0 inset-x-0 p-3 flex justify-center gap-3 bg-gradient-to-t from-white via-white/90 to-transparent">
        {i > 0 && <button onClick={() => setI(i - 1)} className="px-5 py-3 rounded-2xl font-bold bg-slate-100 text-slate-600 active:scale-95">Geri</button>}
        <button onClick={devam} className="px-10 py-3 rounded-2xl text-xl font-black text-white bg-orange-500 shadow-lg active:scale-95">
          {i + 1 < ders.adimlar.length ? (adim.tur === 'yaz' ? 'Geç' : 'Devam') : 'Dersi bitir'}
        </button>
      </div>
      <Kutlama acik={kutlama} yazi="Ders bitti!" onBitti={onBitti} />
    </OyunCercevesi>
  );
};

const OkumaYontemiEkrani: React.FC<{ yontemId: 'elakin' | 'anetil'; onBack: () => void }> = ({ yontemId, onBack }) => {
  const yontem = okumaYontemleri()[yontemId];
  const { profile } = useAppContext();
  const [dersId, setDersId] = useState<string | null>(null);
  const [olcum, setOlcum] = useState(() => olcumAcikMi());
  const bitti = (d: OkumaDersi) => ((profile.activityStats as Record<string, { completions?: number }>)[anahtar(d)]?.completions || 0) > 0;
  const siradaki = yontem.dersler.find((d) => !bitti(d));
  const ders = yontem.dersler.find((d) => d.id === dersId);

  const tamamla = (d: OkumaDersi) => {
    profile.setActivityStats((prev: any) => {
      const cur = prev[anahtar(d)] || { attempts: 0, completions: 0, totalCorrect: 0, totalQuestions: 0, history: [] };
      return { ...prev, [anahtar(d)]: { ...cur, attempts: cur.attempts + 1, completions: (cur.completions || 0) + 1 } };
    });
    setDersId(null);
  };

  if (ders) return <DersAkisi yontem={yontem} ders={ders} olcum={olcum} onGeri={() => setDersId(null)} onBitti={() => tamamla(ders)} />;

  return (
    <OyunCercevesi baslik={yontem.ad} emoji={yontem.emoji} onBack={onBack}>
      <div className="absolute inset-0 overflow-y-auto px-3 pb-6">
        <p className="text-center text-slate-600 font-semibold mb-3 max-w-2xl mx-auto">{yontem.aciklama}</p>
        {/* Hoca 2026-12-07: süre/doğruluk öğretmenin tercihine bağlı; varsayılan kapalı, çocuğa puan gösterilmez */}
        <label className="mb-3 mx-auto flex max-w-2xl cursor-pointer items-center justify-center gap-2 text-sm font-bold text-slate-600">
          <input type="checkbox" checked={olcum} onChange={(e) => { setOlcum(e.target.checked); olcumAyarla(e.target.checked); }} className="h-5 w-5 accent-sky-500" />
          ⏱ Süre ve doğruluk kaydı <span className="font-semibold text-slate-400">(isteğe bağlı, öğretmen için)</span>
        </label>
        {yontem.gruplar.map((g, gi) => (
          <section key={g} className="mb-4 max-w-3xl mx-auto">
            <h2 className="text-lg font-black text-slate-700 mb-2">{gi + 1}. grup: <span className="tracking-wider">{g}</span></h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 landscape:grid-cols-6 gap-2">
              {yontem.dersler.filter((d) => d.grup === gi + 1).map((d) => {
                const tamam = bitti(d);
                const sira = siradaki?.id === d.id;
                return (
                  <button key={d.id} onClick={() => setDersId(d.id)}
                    className={`relative rounded-2xl p-2 shadow-md text-left active:scale-95 border-2 ${d.tekrar ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-100'} ${sira ? 'ring-4 ring-orange-400' : ''}`}>
                    <span className="block text-xs font-bold text-slate-400">{d.no}. ders</span>
                    <span className={`block font-black text-slate-800 leading-tight ${d.baslik.length > 7 || d.tekrar ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'}`}>{d.tekrar ? '🔁 Tekrar' : d.baslik}</span>
                    <span className="block text-xs text-slate-500 truncate">{d.alt}</span>
                    {tamam && <span className="absolute top-1 right-1.5 text-emerald-500 text-lg font-black">✓</span>}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </OyunCercevesi>
  );
};

export default OkumaYontemiEkrani;
