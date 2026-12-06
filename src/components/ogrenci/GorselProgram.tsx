import React, { useEffect, useRef, useState } from 'react';
import ArrowLeftIcon from '../icons/ArrowLeftIcon.tsx';
import { useAppContext } from '../../contexts/AppContext.ts';
import { BECERILER } from '../../data/beceriMenu.ts';
import { speak } from '../../services/speechService.ts';
import { Kutlama, OYUN_STILI } from '../oyunKiti/OyunKiti.tsx';
import { odulOku } from '../../utils/oduller.ts';
import { GUN_ADLARI, bitenleriOku, bittiIsaretle, gunListesi, haftaGunu, programOku, type ProgOge } from '../../utils/ogretmenProgrami.ts';
import OdulPanosu from './OdulPanosu.tsx';

// Bugünün Programı (öğrenci görünümü, Paket C): öğretmenin hazırladığı program kart şeridi olarak.
// Dikeyde yukarıdan aşağı, yatayda soldan sağa. Biten ✓ ve soluk, sıradaki büyük ve "Şimdi", ondan sonraki "Sonra".
// "Sırayla yapılsın" açıksa yalnız sıradaki karta dokunulur. Az konuşulur.
const renk = (b?: string) => BECERILER.find((x) => x.id === b)?.renk || 'from-amber-300 to-orange-400';
const GUNLER = ['1', '2', '3', '4', '5', '6', '7'];

const GorselProgram: React.FC<{ onBack: () => void; onAc: (o: ProgOge) => void; onProgramModu: () => void }> = ({ onBack, onAc, onProgramModu }) => {
  const { profile } = useAppContext();
  const ogr = profile.activeProfile;
  const pid = ogr?.id || 'misafir';
  const [prog] = useState(() => programOku(pid));
  const liste = gunListesi(prog, haftaGunu());
  const [bitenler, setBitenler] = useState(() => bitenleriOku(pid));
  const [hafta, setHafta] = useState(false);
  const [pano, setPano] = useState(false);
  const [kutla, setKutla] = useState(false);
  const sira = liste.findIndex((o) => !bitenler.includes(o.id));
  const hepsi = liste.length > 0 && sira === -1;
  const simdiRef = useRef<HTMLButtonElement>(null);
  const odulVar = odulOku(pid).liste.length > 0;
  const bitenSay = liste.filter((o) => bitenler.includes(o.id)).length;
  const yuzde = liste.length ? Math.round((bitenSay / liste.length) * 100) : 0;

  useEffect(() => {
    simdiRef.current?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
    if (hepsi) { setKutla(true); void speak('Program bitti, aferin!'); }
    else if (liste.length) void speak(bitenler.length ? 'Sıradaki etkinlik.' : 'Bugün bunları yapacağız.');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const dokun = async (o: ProgOge, i: number) => {
    if (bitenler.includes(o.id)) return;
    if (prog.sirayla && i !== sira) return;
    if (o.tur === 'serbest') {
      bittiIsaretle(pid, o.id);
      const yeni = bitenleriOku(pid); setBitenler(yeni);
      await speak(o.ad);
      if (liste.every((x) => yeni.includes(x.id))) { setKutla(true); await speak('Program bitti, aferin!'); }
      return;
    }
    onAc(o);
  };
  // Öğretmen elle "bitti" sayabilir (oyun bitiş ekranı olmayan etkinlikler için)
  const elleBitti = (o: ProgOge) => { bittiIsaretle(pid, o.id); setBitenler(bitenleriOku(pid)); };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-sky-100 via-white to-amber-50">
      <style>{OYUN_STILI}</style>
      <header className="flex shrink-0 items-center gap-2 px-3 pt-3 pb-1 sm-landscape:pt-1.5">
        <button onClick={onBack} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow active:scale-95 sm-landscape:h-10 sm-landscape:w-10" aria-label="Geri dön"><ArrowLeftIcon className="h-7 w-7 text-slate-700" /></button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-black text-slate-800 sm-landscape:text-xl">🗓️ {prog.ad?.trim() || 'Bugünün Programı'}</h1>
          <div className="text-xs font-bold text-slate-500">{ogr?.name} · {GUN_ADLARI[haftaGunu()]}</div>
        </div>
        {prog.tur === 'haftalik' && <button onClick={() => setHafta((x) => !x)} className="rounded-full bg-white px-3 py-2 text-sm font-black text-slate-600 shadow active:scale-95">{hafta ? 'Bugün' : '📅 Hafta'}</button>}
        {odulVar && <button onClick={() => setPano(true)} className="rounded-full bg-amber-400 px-3 py-2 text-sm font-black text-amber-950 shadow active:scale-95" aria-label="Ödül panosu">⭐ {odulOku(pid).yildiz}</button>}
      </header>

      {!hafta && liste.length > 0 && (
        <div className="mx-auto flex w-full max-w-xl shrink-0 items-center gap-2 px-4 pb-1 sm-landscape:max-w-3xl" aria-label={`Bugünkü ilerlemem yüzde ${yuzde}`}>
          <span className="text-xs font-black text-slate-500">Bugünkü ilerlemem</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-green-500 transition-all duration-500" style={{ width: `${yuzde}%` }} /></div>
          <span className="w-16 text-right text-sm font-black text-emerald-600">{bitenSay}/{liste.length}</span>
        </div>
      )}
      {hafta ? (
        <div className="flex-1 overflow-auto p-3">
          <div className="grid min-w-[700px] grid-cols-7 gap-2">
            {GUNLER.map((g) => (
              <div key={g} className={`rounded-2xl p-2 ${g === haftaGunu() ? 'bg-sky-100 ring-4 ring-sky-300' : 'bg-white/80'}`}>
                <div className="mb-1 text-center text-sm font-black text-slate-700">{GUN_ADLARI[g]}</div>
                {gunListesi(prog, g).map((o) => (
                  <div key={o.id} className="mb-1 flex items-center gap-1 rounded-lg bg-white p-1 text-[11px] font-bold text-slate-700 shadow-sm"><span aria-hidden>{o.emoji}</span><span className="leading-tight">{o.ad}</span></div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : liste.length === 0 ? (
        <div className="m-auto flex max-w-sm flex-col items-center gap-3 p-6 text-center">
          <span className="text-6xl">🗓️</span>
          <p className="text-lg font-bold text-slate-600">Bugün için program yok. Öğretmen, Öğrenci Profili › Program'dan hazırlayabilir.</p>
          <button onClick={onProgramModu} className="rounded-2xl bg-emerald-500 px-5 py-3 font-black text-white shadow active:scale-95">🎓 Program Modu</button>
        </div>
      ) : (
        <div className="flex-1 overflow-auto px-3 pb-4 pt-2">
          <ol className="mx-auto flex max-w-xl flex-col gap-3 sm-landscape:max-w-none sm-landscape:h-full sm-landscape:flex-row sm-landscape:items-center landscape:max-w-none landscape:flex-row landscape:items-center landscape:min-h-full">
            {liste.map((o, i) => {
              const bitti = bitenler.includes(o.id), simdi = i === sira, sonra = sira >= 0 && i === sira + 1;
              const kilitli = prog.sirayla && !simdi && !bitti;
              return (
                <li key={o.id} className="relative shrink-0 landscape:w-44 sm-landscape:!w-40">
                  <button ref={simdi ? simdiRef : undefined} onClick={() => void dokun(o, i)} disabled={bitti || kilitli}
                    aria-label={`${i + 1}. ${o.ad}${bitti ? ', bitti' : simdi ? ', şimdi' : ''}`}
                    className={`flex w-full items-center gap-3 rounded-3xl bg-white p-2 text-left shadow-lg transition landscape:flex-col landscape:text-center ${simdi ? 'ring-8 ring-amber-300 scale-[1.02]' : ''} ${bitti ? 'opacity-50' : ''} ${kilitli ? 'opacity-70' : 'active:scale-95'}`}>
                    <span className={`flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${o.tur === 'serbest' ? 'from-amber-200 to-orange-300' : renk(o.beceri)} ${simdi ? 'h-24 w-24 text-6xl landscape:h-32 landscape:w-32 sm-landscape:!h-24 sm-landscape:!w-24' : 'h-16 w-16 text-4xl landscape:h-24 landscape:w-24 sm-landscape:!h-20 sm-landscape:!w-20'}`} aria-hidden>{o.emoji}</span>
                    <span className="min-w-0 flex-1">
                      {simdi && <span className="mb-0.5 inline-block rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-black text-amber-950">▶ Şimdi</span>}
                      {sonra && <span className="mb-0.5 inline-block rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-black text-slate-600">Sonra</span>}
                      <span className={`block font-black leading-tight text-slate-800 ${simdi ? 'text-2xl landscape:text-xl' : 'text-lg landscape:text-base'}`}>{o.ad}</span>
                      {o.sure && !bitti && <span className="mt-0.5 block text-xs font-bold text-slate-500">⏱ {o.sure} dakika</span>}
                    </span>
                  </button>
                  {bitti && <span className="absolute -top-2 -right-1 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-2xl font-black text-white shadow" aria-hidden>✓</span>}
                  {simdi && o.tur === 'oge' && <button onClick={() => elleBitti(o)} className="absolute -bottom-2 right-3 rounded-full bg-white px-2 py-0.5 text-[10px] font-black text-slate-400 shadow ring-1 ring-slate-200" aria-label={`${o.ad} bitti say (öğretmen)`}>✓ bitti say</button>}
                </li>
              );
            })}
          </ol>
          {hepsi && (
            <div className="mx-auto mt-4 flex max-w-md flex-col items-center gap-2 rounded-3xl bg-white/90 p-4 text-center shadow">
              <span className="text-5xl ok-zipla">🏆</span>
              <span className="text-2xl font-black text-slate-800">Program bitti, aferin!</span>
              {odulVar && <button onClick={() => setPano(true)} className="rounded-2xl bg-amber-400 px-5 py-2 font-black text-amber-950 shadow active:scale-95">⭐ Ödül Panosu</button>}
            </div>
          )}
        </div>
      )}
      <Kutlama acik={kutla} onBitti={() => setKutla(false)} />
      {pano && ogr && <OdulPanosu ogr={ogr} onKapat={() => setPano(false)} />}
    </div>
  );
};

export default GorselProgram;
