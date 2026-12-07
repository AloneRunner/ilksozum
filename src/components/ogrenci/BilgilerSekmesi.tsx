import React from 'react';
import type { Profile } from '../../types.ts';
import { Kart } from './OgrenciProfili.tsx';
import { neZaman, sonCalismaOku } from '../../utils/sonCalisma.ts';
import { oturumlariOku } from '../../utils/raporKayit.ts';
import { odulOku } from '../../utils/oduller.ts';
import { etkinHedefler } from '../../utils/hedefler.ts';
import { oyunSeviyeleri, seviyeKilitle } from '../../utils/seviyeKilit.ts';
import { bilgileriOku, bilgileriYaz, telefonRakam, type Bilgiler } from '../../utils/bilgilerim.ts';
import YedekPenceresi from './YedekPenceresi.tsx';

const CIZIM = { kolay: 'Kolay (ince motor güçlüğü)', normal: 'Normal', titiz: 'Titiz (düzgün çizmeli)' } as const;
const YARDIM: [NonNullable<Profile['yardimKaydi']>, string, string][] = [
  ['kapali', 'Kapalı', 'Çocuk tek başına oynarken soru çıkmaz'],
  ['sonda', 'Etkinlik sonunda', 'Her etkinlik bitince "Nasıl yaptı?" sorulur'],
  ['herAsama', 'Her aşamada', 'Ayrıca etkinlik sırasında köşedeki ✋ ile istediğiniz an işaretlersiniz'],
];

const ETKILESIM: [NonNullable<Profile['etkilesim']>, string, string][] = [
  ['ikisi', 'İkisi de', 'Sürükleyerek ya da dokunarak (önerilen)'],
  ['dokun', 'Dokunarak', 'Önce nesneye, sonra yerine dokunur; sürükleme kapalı'],
  ['surukle', 'Sürükleyerek', 'Yalnız sürükle-bırak; dokun-dokun kapalı'],
];

// Duyusal hassasiyet (Hoca 2026-12-05): ses, kutlama ve hareket zorunlu olmasın
type Duyusal = NonNullable<Profile['duyusal']>;
const DUYUSAL: { alan: keyof Duyusal; ad: string; alt: string; secenek: [string, string][] }[] = [
  { alan: 'efekt', ad: 'Efekt sesleri', alt: 'Doğru/yanlış ve bitiş sesleri. Gökçe’nin konuşması sürer.', secenek: [['acik', 'Açık'], ['kisik', 'Kısık'], ['kapali', 'Kapalı']] },
  { alan: 'kutlama', ad: 'Kutlama', alt: 'Doğru cevaptaki yıldız ve konfeti.', secenek: [['acik', 'Konfetili'], ['sade', 'Sade (yalnız yıldız)'], ['kapali', 'Kapalı']] },
  { alan: 'hareket', ad: 'Ekran hareketi', alt: 'Zıplayan, dönen süsler ve geçişler. Nefes balonu gibi öğreten hareketler kalır.', secenek: [['normal', 'Normal'], ['az', 'Az hareket']] },
];

const Satir: React.FC<{ ad: string; deger: React.ReactNode }> = ({ ad, deger }) => (
  <div className="flex items-baseline gap-2 border-b border-slate-100 py-1.5 last:border-0">
    <span className="w-36 shrink-0 text-sm font-bold text-slate-500">{ad}</span><span className="text-sm font-bold text-slate-800">{deger}</span>
  </div>
);

// Oyun içi seviyeler (Hoca D5): otomatik ayarlanır; öğretmen sabitleyebilir
const OyunZorluklari: React.FC<{ profil: string }> = ({ profil }) => {
  const [l, setL] = React.useState(() => oyunSeviyeleri(profil));
  if (!l.length) return null;
  const sec = (oyun: string, kilit: number) => { seviyeKilitle(oyun, profil, kilit); setL(oyunSeviyeleri(profil)); };
  return (
    <Kart baslik="Oyun zorlukları">
      <p className="mb-2 text-xs font-semibold text-slate-500">Bu oyunlar zorluğu kendiliğinden ayarlar: iki kez üst üste başarı bir seviye zorlaştırır, zorlanınca kolaylaşır. İsterseniz bir seviyede sabitleyin.</p>
      <div className="flex flex-col">
        {l.map((o) => (
          <div key={o.oyun} className="flex flex-wrap items-center gap-2 border-b border-slate-100 py-1.5 last:border-0">
            <span className="min-w-[8rem] flex-1 text-sm font-bold text-slate-800">{o.ad}<span className="ml-1.5 text-xs font-semibold text-slate-400">şimdi {(o.kilit ? o.kilit - 1 : o.seviye) + 1}. seviye</span></span>
            <div className="flex gap-1" role="group" aria-label={`${o.ad} seviyesi`}>
              {[0, ...Array.from({ length: o.maks + 1 }, (_, k) => k + 1)].map((k) => (
                <button key={k} onClick={() => sec(o.oyun, k)} aria-pressed={o.kilit === k}
                  className={`rounded-full px-2.5 py-1 text-xs font-black ${o.kilit === k ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {k === 0 ? 'Otomatik' : `${k}`}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Kart>
  );
};

// Güvenlik › Bilgilerim için (Hoca 2026-12-05): çocuğun ezberleyeceği bilgiler. Yalnız öğretmen/veli görür (Öğrenci Profili kilitli).
const ALANLAR: [keyof Bilgiler, string, string][] = [
  ['ad', 'Adı', 'Ali'], ['soyad', 'Soyadı', 'Yılmaz'], ['anne', 'Annesinin adı', 'Ayşe'], ['baba', 'Babasının adı', 'Mehmet'], ['telefon', 'Telefon (anne/baba)', '0532 123 45 67'],
];
const BilgilerimKarti: React.FC<{ ogr: Profile }> = ({ ogr }) => {
  const [b, setB] = React.useState<Bilgiler>(() => { const x = bilgileriOku(ogr.id); return { ad: ogr.name, ...x }; });
  const [kayit, setKayit] = React.useState(false);
  const yaz = (k: keyof Bilgiler, v: string) => { const y = { ...b, [k]: k === 'telefon' ? v.replace(/[^\d ]/g, '').slice(0, 15) : v.slice(0, 30) }; setB(y); bilgileriYaz(ogr.id, y); setKayit(true); };
  const tel = telefonRakam(b.telefon);
  return (
    <Kart baslik="🪪 Bilgilerim (Güvenlik)" sag={kayit && <span className="text-xs font-black text-emerald-600">Kaydedildi</span>}>
      <p className="mb-2 text-xs font-semibold text-slate-500">Çocuk Günlük Yaşam › Güvenlik › Bilgilerim'de "Adın ne?", "Annenin adı ne?" sorularıyla bunları çalışır. Boş bırakılan sorulmaz.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {ALANLAR.map(([k, ad, ornek]) => (
          <label key={k} className="flex flex-col gap-0.5">
            <span className="text-xs font-bold text-slate-500">{ad}</span>
            <input value={b[k] || ''} onChange={(e) => yaz(k, e.target.value)} placeholder={ornek} inputMode={k === 'telefon' ? 'tel' : 'text'}
              className="rounded-xl border-2 border-slate-200 px-3 py-1.5 text-sm font-bold text-slate-800 placeholder:text-slate-300" />
          </label>
        ))}
      </div>
      {b.telefon && tel.length !== 11 && <p className="mt-1 text-xs font-bold text-amber-600">Telefon 11 haneli olmalı (0 ile başlayan).</p>}
    </Kart>
  );
};

const BilgilerSekmesi: React.FC<{ ogr: Profile; onDuzenle: () => void; onGuncelle: (d: Partial<Profile>) => void }> = ({ ogr, onDuzenle, onGuncelle }) => {
  const son = sonCalismaOku(ogr.id);
  const oturumlar = oturumlariOku(ogr.id);
  const yardim = ogr.yardimKaydi || 'kapali';
  const [aktar, setAktar] = React.useState(false);
  return (
    <>
      <Kart baslik="Öğrenci bilgileri" sag={<button onClick={onDuzenle} className="rounded-full bg-sky-500 px-3 py-1.5 text-sm font-black text-white shadow active:scale-95">✏️ Düzenle</button>}>
        <Satir ad="Ad" deger={ogr.name} />
        <Satir ad="Yaş" deger={ogr.yas ?? '—'} />
        <Satir ad="Seviye" deger={ogr.seviye || '—'} />
        <Satir ad="Harf çizerken kabul" deger={CIZIM[ogr.cizim || 'normal']} />
        <Satir ad="Kaldığı yer" deger={son ? `${son.ad} · ${neZaman(son.t)}` : 'Henüz çalışma yok'} />
        <Satir ad="Kayıtlı oturum" deger={oturumlar.length} />
        <Satir ad="Etkin hedef" deger={etkinHedefler(ogr.id).length} />
        <Satir ad="Yıldız" deger={`⭐ ${odulOku(ogr.id).yildiz}`} />
      </Kart>
      <Kart baslik="Yardım düzeyi kaydı">
        <p className="mb-2 text-xs font-semibold text-slate-500">Öğrenci etkinliği nasıl yaptı: bağımsız, sözel ipucu, görsel ipucu, model olma, fiziksel yardım. Raporda ve hedeflerde kullanılır.</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {YARDIM.map(([id, ad, alt]) => (
            <button key={id} onClick={() => onGuncelle({ yardimKaydi: id })} aria-pressed={yardim === id}
              className={`rounded-xl border-2 p-2 text-left ${yardim === id ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-white'}`}>
              <span className="block text-sm font-black">{yardim === id ? '● ' : '○ '}{ad}</span>
              <span className="block text-[11px] font-semibold text-slate-500">{alt}</span>
            </button>
          ))}
        </div>
      </Kart>
      <Kart baslik="Taşıma oyunlarında">
        <p className="mb-2 text-xs font-semibold text-slate-500">Yapboz, Oda Toplama, kutunun içi/dışı, konum ve tabağa koyma gibi nesne taşınan oyunlar.</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {ETKILESIM.map(([id, ad, alt]) => (
            <button key={id} onClick={() => onGuncelle({ etkilesim: id })} aria-pressed={(ogr.etkilesim || 'ikisi') === id}
              className={`rounded-xl border-2 p-2 text-left ${(ogr.etkilesim || 'ikisi') === id ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-white'}`}>
              <span className="block text-sm font-black">{(ogr.etkilesim || 'ikisi') === id ? '● ' : '○ '}{ad}</span>
              <span className="block text-[11px] font-semibold text-slate-500">{alt}</span>
            </button>
          ))}
        </div>
      </Kart>
      <Kart baslik="Duyusal hassasiyet">
        <p className="mb-2 text-xs font-semibold text-slate-500">Sese, ışığa ya da harekete hassas öğrenciler için. Yalnız bu öğrencide geçerli.</p>
        <div className="flex flex-col gap-2">
          {DUYUSAL.map((d) => {
            const deger = (ogr.duyusal?.[d.alan] as string | undefined) ?? d.secenek[0][0];
            return (
              <div key={d.alan} className="border-b border-slate-100 pb-2 last:border-0">
                <span className="block text-sm font-black text-slate-700">{d.ad}</span>
                <span className="block text-[11px] font-semibold text-slate-500">{d.alt}</span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {d.secenek.map(([id, ad]) => (
                    <button key={id} onClick={() => onGuncelle({ duyusal: { ...(ogr.duyusal ?? {}), [d.alan]: id } as Duyusal })} aria-pressed={deger === id}
                      className={`rounded-full border-2 px-3 py-1 text-sm font-black ${deger === id ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-200 bg-white text-slate-600'}`}>{ad}</button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Kart>
      <OyunZorluklari profil={ogr.id} />
      <BilgilerimKarti ogr={ogr} />
      <Kart baslik="📦 Başka cihaza aktar">
        <p className="mb-2 text-xs font-semibold text-slate-500">Telefon değişince ya da öğretmen ile veli aynı öğrenciyle çalışınca: bu öğrencinin bütün kayıtları tek dosya olur, öbür cihazda Öğrenci Profilleri › Yedekten Yükle ile açılır.</p>
        <button onClick={() => setAktar(true)} className="rounded-full bg-sky-500 px-4 py-2 text-sm font-black text-white shadow active:scale-95">Bu öğrenciyi dosyaya aktar</button>
      </Kart>
      {aktar && <YedekPenceresi kip="disa" profiller={[ogr]} seciliIdler={[ogr.id]} onKapat={() => setAktar(false)} />}
      <p className="px-1 text-center text-xs font-semibold text-slate-400">🔒 Bu bilgiler yalnız bu cihazda durur, hiçbir yere gönderilmez. Başka cihaza yalnız siz dosyayla aktarabilirsiniz.</p>
    </>
  );
};

export default BilgilerSekmesi;
