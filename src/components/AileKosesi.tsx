// Aile Köşesi (Gökhan Hoca 2026-12-07: "Aile köşesi kısmı olsa? Önerileri orada aileye versek?"; ana sayfada 5N1K ve
// Zihin Kuramı ile yan yana kart). İçerik Hoca'nın "Özel Eğitimde Yöntem ve Teknikler" belgesinin 12. bölümünden
// (aile rehberi, Evde Yapalım, olumlu dil) ve 5.11 doğal öğretim / fırsat yaratma bölümünden. Eski İpuçları sayfası
// (uygulamayı kullanma ipuçları) buradan açılır.
import React, { useState } from 'react';
import ArrowLeftIcon from './icons/ArrowLeftIcon.tsx';
import { lazyGuvenli as lazy } from '../utils/lazyGuvenli.ts';

const ParentTipsScreen = lazy(() => import('./ParentTipsScreen.tsx'));

type Sekme = 'rehber' | 'evde' | 'firsat' | 'dil';
const SEKMELER: { id: Sekme; emoji: string; ad: string }[] = [
  { id: 'rehber', emoji: '🧭', ad: 'Aile Rehberi' },
  { id: 'evde', emoji: '🏠', ad: 'Evde Yapalım' },
  { id: 'firsat', emoji: '🎯', ad: 'Fırsat Yaratma' },
  { id: 'dil', emoji: '💬', ad: 'Olumlu Dil' },
];

const REHBER: { emoji: string; baslik: string; metin: string }[] = [
  { emoji: '🪑', baslik: 'Yanında oturun', metin: 'Kısa süre de olsa birlikte çalışın. Ne yaptığını görün, takıldığı yerde yanında olun.' },
  { emoji: '🪜', baslik: 'Yardımı adım adım azaltın', metin: 'Önce elinden tutun, sonra gösterin, sonra yalnız söyleyin. En sonunda kendisi yapsın. Hep aynı yardımda kalmayın.' },
  { emoji: '👏', baslik: 'Doğruyu hemen övün', metin: 'Neyi doğru yaptığını söyleyin: "Aferin, kırmızıyı buldun!" Övgü hemen gelsin.' },
  { emoji: '😌', baslik: 'Yanlışta sakin kalın', metin: 'Kızmadan, "hayır" demeden doğruyu gösterin ve birlikte yeniden deneyin. Yanlış, öğrenmenin parçasıdır.' },
  { emoji: '⏱️', baslik: 'Süreyi kısa tutun', metin: 'Günde 10–15 dakika yeter. Yorulmadan, iyi giden bir anda bitirin. Gerekirse Mola Köşesi\'ni kullanın.' },
];

const SSS: { soru: string; cevap: string }[] = [
  { soru: 'Ne kadar yardım etmeliyim?', cevap: 'Başarması için gereken kadar, ama her gün biraz daha az. Kendisi yapabildiği adıma hiç karışmayın.' },
  { soru: 'Yanlış yapınca ne demeliyim?', cevap: '"Bak, bu kırmızı" diyerek doğruyu gösterin, sonra yeniden sorun. Doğru yapınca hemen övün.' },
  { soru: 'Ne kadar süre oynasın?', cevap: 'Kısa ve sık çalışmak, uzun ve seyrek çalışmaktan iyidir. Dikkati dağılmadan bitirin.' },
];

// Her alana 2-3 günlük hayat etkinliği (market, mutfak, sokak, oyun)
const EVDE: { emoji: string; alan: string; oneriler: string[] }[] = [
  { emoji: '🍎', alan: 'Kelimeler', oneriler: [
    'Mutfakta nesnelerin adını söyleyin: "Bu kaşık." Sonra sorun: "Kaşık hangisi?"',
    'Markette iki meyve gösterin: "Elma hangisi?"',
    'Banyo vaktinde diş fırçası, havlu, sabun: dokunarak adlarını söyleyin.',
  ] },
  { emoji: '💡', alan: 'Kavramlar', oneriler: [
    'Sofrada büyük tabak ile küçük tabağı gösterin: "Büyük olanı ver."',
    'Oyuncağı masanın üstüne, sonra altına koyun: "Ayıcık nerede?"',
    'Çamaşırları birlikte renklerine göre ayırın.',
  ] },
  { emoji: '🔤', alan: 'Harfler ve Okuma', oneriler: [
    'Çalıştığı heceyi evde bulun: "ka" için mutfakta kaşık, kâse, kavanoz; ilk heceyi birlikte söyleyin.',
    'Sokakta tabelalarda öğrendiği harfi arayın.',
    'Harfi tepsideki un ya da kum üstünde parmakla yazın.',
  ] },
  { emoji: '🔢', alan: 'Matematik', oneriler: [
    'Merdiven çıkarken basamakları sayın.',
    'Sofrayı kurarken: "Herkese bir kaşık. Kaç kaşık lazım?"',
    'Markette elmaları poşete sayarak koyun.',
  ] },
  { emoji: '🧠', alan: 'Düşünme ve Hafıza', oneriler: [
    'Çamaşırdan aynı çorapları eşleştirin.',
    'Bir oyuncağı saklayın, birlikte arayın: "Nerede olabilir?"',
    'Giyinme sırasını konuşun: "Önce çorap, sonra ayakkabı."',
  ] },
  { emoji: '✋', alan: 'El Becerisi', oneriler: [
    'Oyun hamurundan top ve yılan yapın.',
    'Mandalları bir kutunun kenarına takıp çıkarın.',
    'Yazı Defteri kâğıdını yazdırıp birlikte çalışın.',
  ] },
  { emoji: '🗣️', alan: 'Konuşma ve Anlama', oneriler: [
    'Tek adımlı yönerge verin: "Topu getir." Başarınca iki adım: "Topu al, kutuya koy."',
    'Yaptığınız şeyi kısa cümleyle anlatın: "Su içiyorum."',
    'Ayna karşısında ağız hareketlerini birlikte yapın.',
  ] },
  { emoji: '❓', alan: '5N1K', oneriler: [
    'Kitap bakarken sorun: "Kim? Ne yapıyor? Nerede?"',
    'Gün sonunda konuşun: "Bugün ne yedik? Nereye gittik?"',
    'Neden sorusuna kısa cevap verin: "Neden şemsiye aldık? Yağmur yağıyor."',
  ] },
  { emoji: '😊', alan: 'Duygular', oneriler: [
    'Kendi duygunuzu adlandırın: "Ben şimdi mutluyum."',
    'Kitaptaki yüzlere bakıp sorun: "Nasıl hissediyor?"',
    'Ayna karşısında birlikte mutlu ve üzgün yüz yapın.',
  ] },
  { emoji: '💭', alan: 'Zihin Kuramı', oneriler: [
    'Saklambaçta sorun: "Baban seni görüyor mu?"',
    'Bir resmi yalnız ona gösterin: "Ben ne görüyorum, sen ne görüyorsun?"',
    'Kutuya bir şey koyun; odada olmayan kardeşi sorun: "Kardeşin kutuda ne olduğunu biliyor mu?"',
  ] },
  { emoji: '🤝', alan: 'Sosyal Beceriler', oneriler: [
    'Oyunda sıra bekleyin: "Önce ben, sonra sen."',
    'Eve gelen misafire birlikte el sallayıp "Merhaba" deyin.',
    'Atıştırmalığı paylaşın: "Bir sana, bir bana."',
  ] },
  { emoji: '🧼', alan: 'Günlük Yaşam', oneriler: [
    'El yıkamayı her seferinde aynı sırayla yapın; Kendine Bakım\'daki adımları kullanın.',
    'Giyinirken son adımı ona bırakın, sonra son iki adımı (tersine zincirleme).',
    'Çorap katlama, masa toplama gibi küçük ev işleri verin.',
  ] },
  { emoji: '🎵', alan: 'Müzik ve Ritim', oneriler: [
    'Tencere ve kaşıkla ritim tutun, sırayla birbirinizi taklit edin.',
    'Bildiği şarkıda bir kelimede durun, onun tamamlamasını bekleyin.',
  ] },
];

const FIRSAT: { emoji: string; metin: string }[] = [
  { emoji: '✋', metin: 'İstediği şeye uzandığında hemen vermeyin. İfade Kartları\'nı ya da resmi gösterin; söylemesini ya da göstermesini bekleyin.' },
  { emoji: '🫙', metin: 'Sevdiği şeyi görünür ama ulaşamayacağı yere koyun: şeffaf kutu, üst raf.' },
  { emoji: '🍌', metin: 'Seçenek sunun: "Elma mı, muz mu?" Seçme hakkı isteği artırır.' },
  { emoji: '🍪', metin: 'Az verin: bir parça bisküvi. "Daha" demesi için fırsat olur.' },
  { emoji: '⏳', metin: 'Sorduktan sonra 5 saniye sessizce bekleyin. Hemen cevabı siz vermeyin.' },
  { emoji: '🎁', metin: 'Doğru isteğin ödülü istediği şeyin kendisidir: "Aç" dedi, kutu açılır.' },
];

const DIL: { yerine: string; deyin: string }[] = [
  { yerine: 'Yapamıyor.', deyin: 'Henüz yapamıyor; şu adımı çalışıyoruz.' },
  { yerine: 'Hep yanlış yapıyor.', deyin: 'Üç denemenin birinde doğru yaptı; ilerliyor.' },
  { yerine: 'Konuşmuyor.', deyin: 'Şimdilik isteğini resimle gösteriyor.' },
  { yerine: 'Hayır, yanlış!', deyin: 'Bak, bu kırmızı. Hadi yeniden deneyelim.' },
  { yerine: 'Uslu dur.', deyin: 'Ellerini masaya koy.' },
];

const Kart: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 ${className}`}>{children}</div>
);

const AileKosesi: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [sekme, setSekme] = useState<Sekme>('rehber');
  const [alan, setAlan] = useState(0);
  const [ipucu, setIpucu] = useState(false);

  if (ipucu) return <React.Suspense fallback={null}><ParentTipsScreen onBack={() => setIpucu(false)} /></React.Suspense>;

  return (
    <div className="flex h-full w-full flex-col bg-gradient-to-b from-rose-50 to-amber-50">
      <div className="shrink-0 bg-white/90 px-3 pb-2 pt-3 shadow-sm">
        <div className="mx-auto flex max-w-2xl items-center gap-2">
          <button onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100" aria-label="Geri"><ArrowLeftIcon className="h-6 w-6 text-slate-700" /></button>
          <h1 className="flex-1 text-xl font-black text-slate-800">👨‍👩‍👧 Aile Köşesi</h1>
          <button onClick={() => setIpucu(true)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-black text-slate-600">📱 Uygulama ipuçları</button>
        </div>
        <div className="mx-auto mt-2 flex max-w-2xl gap-1.5 overflow-x-auto pb-1">
          {SEKMELER.map((s) => (
            <button key={s.id} onClick={() => setSekme(s.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-black ${sekme === s.id ? 'bg-rose-500 text-white shadow' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
              {s.emoji} {s.ad}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <div className="mx-auto max-w-2xl space-y-3">
          {sekme === 'rehber' && <>
            <p className="text-sm font-semibold text-slate-600">Çocuğunuz uygulamayı çoğunlukla evde kullanır. Bu beş madde, evde nasıl çalışacağınızı özetler.</p>
            {REHBER.map((r, i) => (
              <Kart key={r.baslik} className="flex gap-3">
                <span className="text-3xl" aria-hidden>{r.emoji}</span>
                <div><p className="font-black text-slate-800">{i + 1}. {r.baslik}</p><p className="text-sm text-slate-600">{r.metin}</p></div>
              </Kart>
            ))}
            <p className="pt-2 text-sm font-black text-slate-700">Ailelerin sık sorduğu</p>
            {SSS.map((s) => (
              <Kart key={s.soru}><p className="font-black text-slate-800">{s.soru}</p><p className="text-sm text-slate-600">{s.cevap}</p></Kart>
            ))}
          </>}

          {sekme === 'evde' && <>
            <p className="text-sm font-semibold text-slate-600">Uygulamada öğrendiğini günlük hayatta da kullansın: mutfakta, markette, sokakta, oyunda.</p>
            <div className="flex flex-wrap gap-1.5">
              {EVDE.map((e, i) => (
                <button key={e.alan} onClick={() => setAlan(i)}
                  className={`rounded-xl px-2.5 py-1.5 text-sm font-bold ${alan === i ? 'bg-amber-500 text-white shadow' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
                  {e.emoji} {e.alan}
                </button>
              ))}
            </div>
            <Kart>
              <p className="mb-2 text-lg font-black text-slate-800">{EVDE[alan].emoji} {EVDE[alan].alan}</p>
              <ul className="space-y-2">
                {EVDE[alan].oneriler.map((o) => <li key={o} className="flex gap-2 text-sm text-slate-700"><span aria-hidden>🏠</span><span>{o}</span></li>)}
              </ul>
            </Kart>
          </>}

          {sekme === 'firsat' && <>
            <p className="text-sm font-semibold text-slate-600">Çocuk en iyi, istediği bir şey olduğunda öğrenir. Ortamı küçük değişikliklerle iletişime fırsat verecek biçimde düzenleyin.</p>
            {FIRSAT.map((f) => (
              <Kart key={f.metin} className="flex gap-3"><span className="text-3xl" aria-hidden>{f.emoji}</span><p className="text-sm text-slate-700">{f.metin}</p></Kart>
            ))}
          </>}

          {sekme === 'dil' && <>
            <p className="text-sm font-semibold text-slate-600">Çocuğunuzdan ve onun hakkında konuşurken olumlu, umut veren bir dil kullanın.</p>
            {DIL.map((d) => (
              <Kart key={d.yerine}>
                <p className="text-sm text-slate-500"><span className="font-black text-rose-500">Yerine:</span> <s>{d.yerine}</s></p>
                <p className="text-sm text-slate-800"><span className="font-black text-emerald-600">Deyin:</span> {d.deyin}</p>
              </Kart>
            ))}
          </>}

          <p className="pt-2 text-center text-[11px] text-slate-400">Bu öneriler genel bilgidir; çocuğunuz için en doğru yolu öğretmeninizle birlikte belirleyin.</p>
        </div>
      </div>
    </div>
  );
};

export default AileKosesi;
