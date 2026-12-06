import React, { useEffect, useState } from 'react';
import type { Profile } from '../../types.ts';
import { odulOku, odulVerildi, type Odul, type OdulVeri } from '../../utils/oduller.ts';
import { OdulResmi, YildizSirasi } from './odulOrtak.tsx';
import { speak } from '../../services/speechService.ts';
import { ogretmenIzni } from '../../ui/OgretmenKilidi.tsx';
import { Kutlama, OYUN_STILI } from '../oyunKiti/OyunKiti.tsx';

// Ödül Panosu (çocuk görünümü, kilitsiz). Çocuk yıldızlarını ve ödülleri görür; yeten ödülü seçer, "Öğretmenine göster";
// öğretmen kilidi açıp "Verildi" der, yıldızlar düşer (Hoca 2026-12-05). Az konuşulur: yalnız seçimde ad ve kısa yönerge.
const OdulPanosu: React.FC<{ ogr: Profile; onKapat: () => void }> = ({ ogr, onKapat }) => {
  const [v, setV] = useState<OdulVeri>(() => odulOku(ogr.id));
  const [secili, setSecili] = useState<Odul | null>(null);
  const [kutla, setKutla] = useState<string | null>(null);
  const liste = [...v.liste].sort((a, b) => a.yildiz - b.yildiz);
  const yeter = (o: Odul) => v.yildiz >= o.yildiz;

  useEffect(() => { if (liste.some(yeter)) void speak('Ödülünü seçebilirsin!'); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const sec = async (o: Odul) => {
    setSecili(o);
    await speak(o.ad);
    await speak(yeter(o) ? 'Öğretmenine göster.' : 'Biraz daha yıldız topla.');
  };
  const verildi = async () => {
    if (!secili || !(await ogretmenIzni())) return;
    const y = odulVerildi(ogr.id, secili);
    if (!y) return;
    setV(y); setSecili(null); setKutla(secili.ad);
    setTimeout(() => setKutla(null), 1800);
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-gradient-to-b from-amber-100 via-white to-sky-100" role="dialog" aria-label="Ödül panosu">
      <style>{OYUN_STILI}</style>
      <div className="flex shrink-0 items-center gap-3 px-4 pt-4 pb-2 sm-landscape:pt-2 sm-landscape:pb-1">
        <button onClick={onKapat} className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl font-black text-slate-600 shadow active:scale-95" aria-label="Kapat">✕</button>
        <div className="flex-1 text-center text-2xl font-black text-slate-800 sm-landscape:text-xl">{ogr.name}</div>
        <div className="rounded-full bg-white px-4 py-2 text-3xl font-black text-amber-500 shadow sm-landscape:text-2xl" aria-label={`${v.yildiz} yıldız`}>⭐ {v.yildiz}</div>
      </div>
      {liste.length === 0 ? (
        <p className="m-auto max-w-sm p-6 text-center text-lg font-bold text-slate-500">Ödül listesi boş. Öğretmen, Öğrenci Profili › Ödüller'den ödül ekleyebilir.</p>
      ) : (
        <div className="flex-1 overflow-y-auto px-3 pb-6">
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-3 landscape:grid-cols-4">
            {liste.map((o) => {
              const ok = yeter(o);
              return (
                <button key={o.id} onClick={() => void sec(o)}
                  className={`relative flex flex-col items-center gap-1 rounded-3xl bg-white p-2 shadow-lg transition active:scale-95 ${ok ? 'ring-4 ring-amber-300' : 'opacity-80'}`}>
                  <OdulResmi odul={o} className="aspect-square w-full rounded-2xl" emojiBoy="text-7xl" />
                  <span className="text-base font-black leading-tight text-slate-800">{o.ad}</span>
                  <YildizSirasi var={v.yildiz} gerekli={o.yildiz} boy={o.yildiz > 10 ? 'text-[10px]' : 'text-sm'} />
                  {ok && <span className="absolute -top-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-xl font-black text-white shadow">✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
      {secili && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/40 p-4" onClick={() => setSecili(null)}>
          <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-3xl bg-white p-5 shadow-2xl sm-landscape:max-w-xl sm-landscape:flex-row sm-landscape:p-3" onClick={(e) => e.stopPropagation()}>
            <OdulResmi odul={secili} className="aspect-square w-48 rounded-2xl sm-landscape:w-40" emojiBoy="text-8xl" />
            <div className="flex flex-1 flex-col items-center gap-3">
              <div className="text-3xl font-black text-slate-800">{secili.ad}</div>
              <YildizSirasi var={v.yildiz} gerekli={secili.yildiz} boy="text-xl" />
              {yeter(secili) ? (
                <>
                  <div className="text-lg font-black text-emerald-600">👩‍🏫 Öğretmenine göster</div>
                  <button onClick={() => void verildi()} className="w-full rounded-2xl bg-emerald-500 py-3 text-lg font-black text-white shadow active:scale-95">✓ Verildi (öğretmen)</button>
                </>
              ) : <div className="text-lg font-black text-slate-500">{secili.yildiz - v.yildiz} yıldız daha</div>}
              <button onClick={() => setSecili(null)} className="text-sm font-black text-slate-500">Geri</button>
            </div>
          </div>
        </div>
      )}
      <Kutlama acik={!!kutla} yazi={kutla || 'Aferin!'} />
    </div>
  );
};

export default OdulPanosu;
