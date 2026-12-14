import { molaDurumu, molaBitir } from '../utils/molaSayaci.ts';
import { ImzaSatirlari } from './ImzaSatirlari.tsx';
import React from "react";
import { createPortal } from "react-dom";
import { useAppContext } from '../contexts/AppContext.ts';
import { tasarimAl } from './ui/tasarim.ts';
import TemaliAnaMenu from './TemaliAnaMenu.tsx';
import { Capacitor } from "@capacitor/core";
import { getCurrentLanguage } from "../i18n/index.ts";
import { turkceSesVarMi } from "../services/speechService.ts";
import { t } from "../i18n/index.ts";
// import MenuOrb from "./ui/MenuOrb.tsx";
// import CosmicOrb from "./ui/CosmicOrb.tsx";
// GalacticPlanet removed - deneme2 theme simplified
// import ShootingStars from "./ui/ShootingStars.tsx"; // sadeleştirildi
// Heavy animations removed: WanderingMeteors, UFOFlyby
import OtherAppsSection from "./OtherAppsSection.tsx";
import YenilikPenceresi from "./YenilikPenceresi.tsx";
import StoryIcon from "./icons/StoryIcon.tsx";
import BasketIcon from "./icons/BasketIcon.tsx";
import SparklesIcon from "./icons/SparklesIcon.tsx";
import SpeakerIcon from "./icons/SpeakerIcon.tsx";
import BrainIcon from "./icons/BrainIcon.tsx";
import HandIcon from "./icons/HandIcon.tsx";
import NumberIcon from "./icons/NumberIcon.tsx";
import GameIcon from "./icons/GameIcon.tsx";
import OgrenciKarti from "./OgrenciKarti.tsx";
import HesapPenceresi, { useHesap } from './ogrenci/HesapPenceresi.tsx';
import { hesapAcik } from '../services/hesapAyar.ts';
// Etkinlik arama (Kaan 2026-12-14): kutuya dokununca açılır, ilk açılışta yüklenir
const AramaEkrani = React.lazy(() => import('./AramaEkrani.tsx'));
type MainMenuCategory =
  | `devam|${string}`
  | "gorselProgram"
  | "letterSound"
  | "objectCategories"
  | "objectCategoriesIntl"
  | "conceptActivities"
  | "reasoningActivities"
  | "fiveWOneH"
  | "fineMotor"
  | "relativeComparison"
  | "programMode"
  | "soundImitation"
  | "miniGames"
  // Beceri kartları (2026-10): Harfler, Sayılar, Düşünme, El, Konuşma, Oyun Odası
  | "harfler"
  | "sayilar"
  | "dusunme"
  | "el"
  | "konusma"
  | "duygular"
  | `kavram|${string}` | `ifade|${string}` | `kagit|${string}`
  | "zihin"
  | "besNBirK" // Gökhan Hoca 2026-12-07: 5N1K Konuşma ve Anlama'dan ayrı ana kart
  | "aile" // Aile Köşesi kartı (AileKosesi.tsx)
  | "sosyal"
  | "muzik"
  | "sosyalOyku"
  | "gunluk"
  | "ifade"
  | "oyunOdasi"
  | "reports";

interface MainMenuScreenProps {
  onSelectCategory: (category: MainMenuCategory) => void;
  onStartRandomMode: () => void;
  onSelectParentTips: () => void;
  onSelectWorksheets?: () => void;
  onSelectSettings?: () => void;
  onOgrenciler?: () => void;
  theme: string;
}

const AudioIssueNote: React.FC<{ theme: string }> = ({ theme }) => {
  const isDark = ['koyu', 'dark', 'geceorman', 'ay', 'yagmur', 'deneme2'].includes(theme);
  const isSimple = theme === 'simple';
  const cardClass = isDark
    ? 'bg-white/10 border border-white/15 text-white'
    : isSimple
      ? 'bg-white/90 border border-purple-200 text-purple-900'
      : 'bg-white/80 border border-slate-200 text-slate-900';
  const subTextClass = isDark
    ? 'text-white/80'
    : isSimple
      ? 'text-purple-700'
      : 'text-slate-700';
  const buttonClass = isDark
    ? 'bg-white/15 hover:bg-white/20 text-white'
    : isSimple
      ? 'bg-purple-600/90 hover:bg-purple-700 text-white'
      : 'bg-slate-900/90 hover:bg-slate-900 text-white';

  const handleOpenGoogleTts = async () => {
    const webUrl = 'https://play.google.com/store/apps/details?id=com.google.android.tts';
    if (typeof window !== 'undefined') {
      window.open(webUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className={`w-full rounded-2xl px-4 py-3 shadow-sm ${cardClass}`}>
      <h3 className="font-bold text-sm sm:text-base">
        {t('menu.audioIssue.title', 'Seslendirme sorunu yaşıyorsanız')}
      </h3>
      {t('menu.audioIssue.line4', '') ? (
        <div className={`mt-1 text-[11px] sm:text-xs ${subTextClass}`}>
          {t('menu.audioIssue.line4', '')}
        </div>
      ) : null}
      <ul className={`mt-3 text-[11px] sm:text-xs space-y-2 ${subTextClass} font-medium`}>
        <li className="font-semibold text-[10px] sm:text-[11px] mb-2 bg-white/20 p-2 rounded leading-relaxed border border-white/10">
          Not: Eski Samsung / Android modellerinde Google TTS kapanabiliyor. Türkçe dil paketi inmediği durumlarda İngilizce aksan çıkabilir veya ses gelmeyebilir. Aşağıdaki ayarları deneyin:
        </li>
        <li className="flex gap-2"><span>1.</span><span>Cihazınızda <b>Ayarlar</b> uygulamasına girin ve arama çubuğuna <b className="bg-white/20 px-1 rounded">Metin</b> yazın.</span></li>
        <li className="flex gap-2"><span>2.</span><span>Çıkan sonuçlardan <b>Metin-Okuma (TTS)</b> veya <b>Metin-Konuşma Çıktısı</b> (Talkback ayarları altında da olabilir) menüsüne girin.</span></li>
        <li className="flex gap-2"><span>3.</span><span>Tercih Edilen Motor olarak <b>Google Ses Tanıma ve Sentez Hizmeti</b> (Google TTS) seçili olduğundan emin olun.</span></li>
        <li className="flex gap-2"><span>4.</span><span>Aynı ekrandan Dil'i <b>Türkçe</b> yapın. Varsa ses seçeneklerinden 4. sesi seçmeyi deneyin.</span></li>
      </ul>
      <button
        type="button"
        onClick={handleOpenGoogleTts}
        className={`mt-2 inline-flex items-center justify-center rounded-lg px-3 py-1.5 text-xs font-bold shadow-sm transition ${buttonClass}`}
        style={{ touchAction: 'manipulation' }}
      >
        {t('menu.audioIssue.cta', "Google TTS'yi Ac / Yukle")}
      </button>
    </div>
  );
};

const SystemAnnouncementsCard: React.FC<{ theme: string }> = ({ theme }) => {
  const isDark = ['koyu', 'dark', 'geceorman', 'ay', 'yagmur', 'deneme2'].includes(theme);
  const isSimple = theme === 'simple';
  const cardClass = isDark
    ? 'bg-sky-500/15 border border-sky-300/30 text-sky-50'
    : isSimple
      ? 'bg-sky-50 border border-sky-200 text-sky-900'
      : 'bg-sky-50 border border-sky-200 text-sky-900';
  const subTextClass = isDark ? 'text-sky-100/85' : 'text-sky-800';

  const lang = getCurrentLanguage();
  const isTr = lang === 'tr';
  // Bağış yalnızca Google Play üzerinden alınabildiği için destek satırı sadece Android uygulamasında görünür.
  const androidUygulama = Capacitor.getPlatform() === 'android';
  const destekKartiAdi = t('settingsEx.donate.title', isTr ? 'Geliştiriciye Destek Ol' : 'Support the Developer');

  return (
    <div className={`w-full rounded-2xl px-4 py-3 shadow-sm flex items-start gap-3 ${cardClass}`}>
      <span className="text-xl flex-shrink-0 mt-0.5" role="img" aria-label="duyuru">📢</span>
      <div className="flex flex-col gap-2 w-full">
        <h3 className="font-bold text-sm sm:text-base leading-tight">
          {isTr ? 'Güncellemeler & Duyurular' : t('menu.announcements', 'Announcements')}
        </h3>
        
        {isTr ? (
          <>
            {/* Duyurular 9.8.2 (2026-12-14): her sürümde baştan yazılır, YenilikPenceresi ile aynı */}
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>YENİ — Etkinlik arama:</b> ana sayfadaki <b>Etkinlik ara</b> kutusuna adını yazın; etkinlik, İfade Kartları sekmesi ya da çalışma kâğıdı doğrudan açılır.
            </p>
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>YENİ — 5N1K ve Aile Köşesi ana sayfada:</b> Gökhan Hoca’nın önerisiyle 5N1K ayrı kart; yanında Zihin Kuramı ve <b>Aile Köşesi</b> (aile rehberi, Evde Yapalım, fırsat yaratma, olumlu dil).
            </p>
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>YENİ — Dokun Say:</b> Matematik’te rakamdaki noktalara dokunarak sayma ve toplama.
            </p>
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>YENİ — Yazı Defteri:</b> Çalışma Kâğıtları › El Becerisi’nde sarı bantlı satırlarda çizgi, rakam ve harf yazma: örnek, silik, kendin yaz.
            </p>
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>İyileştirmeler:</b> Neresi ağrıyor?’da başa dokununca yüz büyür; ⚠️ Sorun bildir artık gönderiyor.
            </p>
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>9.8’de gelenler:</b> ELAKİN, ANETİL ve Hece Okuma; okuma ders kâğıtları; Söyle Bakalım; ileri ve geri zincirleme; gelişim raporunda yeni veriler; isteğe bağlı Kurum Hesabı.
            </p>
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>Özel eğitimcilerin önerisi:</b> <b>Ayarlar › Yanlışta kavramı olumsuzla</b> açılınca yanlışta "Hayır, bu atkı kısa." yerine "Hayır, bu atkı uzun değil." denir.
            </p>
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>Gerçek insan sesi:</b> Soruların, kelimelerin, hikâyelerin ve oyun yönergelerinin neredeyse tamamı gerçek bir insan sesiyle. <b>Ağzımı İzle</b>’de konuşan yüz sesleri ve kelimeleri dudak hareketiyle gösteriyor.
            </p>
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              İlk Sözüm <b>tamamen ücretsiz ve reklamsızdır.</b> Hiçbir özellik için ödeme gerekmez.
            </p>
            {androidUygulama && (
              <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
                <b>DESTEK 💛:</b> Seslendirmeler (ses kredisi), yeni gerçek fotoğraflar ve iPhone/iPad sürümü (Apple geliştirici hesabı) için desteğe ihtiyacımız var. <b>Aile Köşesi › Destek Ol</b> ya da <b>Ayarlar › {destekKartiAdi}</b> bölümünden gönüllü bağış yapabilirsiniz. Bağış hiçbir özelliği açmaz.
              </p>
            )}
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>DİL:</b> Uygulamayı Türkçe dışında bir dilde kullanmak isterseniz lütfen mağaza yorumuna yazın; istek gelirse çoklu dil desteği ekleyeceğiz.
            </p>
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>YAKINDA:</b> Windows Store sürümü; destek gelirse iPhone/iPad sürümü.
            </p>
            <div className="bg-white/20 p-2 rounded-lg mt-1 border border-sky-500/20">
              <p className={`text-xs leading-relaxed font-semibold ${subTextClass}`}>
                🎓 Diğer eğitim uygulamalarımız:
              </p>
              <p className={`text-[10px] leading-relaxed ${subTextClass} mt-0.5`}>
                TAZOF turnuvaları için <b>Zeka Ustası</b>; idareciler, sınıflar ve öğretmenler için <b>DersTimeTable</b>. Bağlantıları aşağıdaki uygulama kartlarından inceleyebilirsiniz.
              </p>
            </div>
            <p className={`text-xs sm:text-sm leading-relaxed mt-1 ${subTextClass}`}>
              Tüm uygulamalar ve eğitim projeleri hakkında daha fazla bilgi için <b>ozarik.org</b> adresini ziyaret edebilirsiniz.
            </p>
          </>
        ) : (
          <>
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>NEW:</b> Word Book (no questions: tap a picture and the talking face says the word), drag-and-place games (Box Game, Place the Object, Move the Objects), a choice between the classic and the new Program Mode, and a real human voice almost everywhere. İlk Sözüm is <b>completely free and ad-free.</b>
            </p>
            {androidUygulama && (
              <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
                <b>SUPPORT:</b> If you would like to help the app grow, you can make a voluntary donation from <b>Settings › {destekKartiAdi}</b>. Donations do not unlock anything; everything is already free. 💛
              </p>
            )}
            <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
              <b>LANGUAGE:</b> Would you like to use the app in another language? Please tell us in a store review. <b>COMING SOON:</b> Windows Store and iPhone/iPad.
            </p>
            <p className={`text-xs sm:text-sm leading-relaxed mt-1 ${subTextClass}`}>
              Explore our other educational apps at <b>ozarik.org</b>, including Zeka Ustası for TAZOF tournaments and DersTimeTable for school scheduling.
            </p>
          </>
        )}
      </div>
    </div>
  );
};



// Duyurular ve ses yardımı ana ekranı kalabalıklaştırıyordu (Kaan, 2026-10-06): en altta iki küçük düğme,
// içerik pencerede açılır. Cihazda Türkçe ses yoksa ses düğmesi sarı uyarıya dönüşür.
// Teşekkür (Kaan, 2026-10-29; soyadını hoca doğruladı: Laçin) ve geliştiren. Bütün temalarda; altındaki boşluk gezinme
// çubuğu ve tema süsleri (dalga, çayır) son satırı örtmesin diye.
const TesekkurNotu: React.FC = () => getCurrentLanguage() !== 'tr' ? null : (
  <>
    <p className="relative z-10 mx-auto w-fit max-w-full rounded-2xl bg-white/90 px-3 py-1 text-center text-[11px] font-semibold leading-snug text-slate-600 shadow-sm"><ImzaSatirlari /></p>
    <div className="h-16 shrink-0" aria-hidden="true" />
  </>
);

const BilgiDugmeleri: React.FC<{ theme?: string }> = () => {
  const [acik, setAcik] = React.useState<null | 'duyuru' | 'ses'>(null);
  const [sesYok, setSesYok] = React.useState(false);
  React.useEffect(() => { if (molaDurumu().suresiz) molaBitir(); }, []); // süresiz mola ana menüye dönünce biter, sonraki molada süre yeniden sorulur
  React.useEffect(() => { let iptal = false; turkceSesVarMi().then((v) => { if (!iptal) setSesYok(!v); }); return () => { iptal = true; }; }, []);
  return (
    <>
      <div className="w-full flex flex-wrap justify-center gap-2">
        {sesYok && (
          <button onClick={() => setAcik('ses')} className="w-full rounded-2xl bg-amber-100 border-2 border-amber-300 px-4 py-2 text-sm font-black text-amber-900 shadow-sm active:scale-95">
            🔈 Cihazınızda Türkçe okuma sesi yok. Kayıtlı sesler çalışır, birkaç cümle sessiz kalabilir. Nasıl düzeltilir?
          </button>
        )}
        <button onClick={() => setAcik('duyuru')} className="rounded-full bg-white/80 border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 shadow-sm active:scale-95">📢 Duyurular</button>
        {!sesYok && <button onClick={() => setAcik('ses')} className="rounded-full bg-white/80 border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 shadow-sm active:scale-95">🔈 Ses gelmiyor mu?</button>}
      </div>
      {acik && createPortal(
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/40 p-3" onClick={() => setAcik(null)}>
          <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl bg-white p-3 shadow-2xl space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end"><button onClick={() => setAcik(null)} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700" aria-label="Kapat">✕ Kapat</button></div>
            {acik === 'duyuru' ? (<><SystemAnnouncementsCard theme="simple" /><OtherAppsSection theme="simple" /></>) : <AudioIssueNote theme="simple" />}
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  onSelectCategory,
  onStartRandomMode,
  onSelectParentTips,
  onSelectWorksheets,
  onSelectSettings,
  onOgrenciler,
  theme,
}) => {
  // Gökhan Hoca 2026-11-14: Rastgele varsayılan kapalı (Ayarlar'dan açılır); üstte öğrenci kartı, Program Modu kartların altında
  const rastgeleGoster = (() => { try { return localStorage.getItem('rastgeleGoster_v2') === 'true'; } catch { return false; } })();
  const { settings: ayarlar } = useAppContext();
  // Ebeveyn Köşesi "💛 Destek Ol" (Kaan, 2026-10-08: "seslendirme ve Apple için lazım"): bağış Google Play ile, yalnız Android
  const destekGoster = Capacitor.getPlatform() === 'android' && !!onSelectSettings;
  // Kurum hesabı kartı (Kaan 2026-12-07: "daha göz önüne, ana ekrana koy"); Firebase ayarı yoksa görünmez
  const hesap = useHesap();
  const [hesapPencere, setHesapPencere] = React.useState(false);
  const hesapKarti = hesapAcik() ? [{ id: 'hesap', emoji: '☁️', label: hesap.oturum ? 'Hesabım' : 'Kurum Hesabı', onClick: () => setHesapPencere(true) }] : [];
  const hesapPenceresi = hesapPencere && createPortal(<HesapPenceresi onKapat={() => setHesapPencere(false)} />, document.body);
  const [aramaAcik, setAramaAcik] = React.useState(false);
  const aramaPenceresi = aramaAcik && createPortal(
    <React.Suspense fallback={null}><AramaEkrani onKapat={() => setAramaAcik(false)} onSec={(h) => { setAramaAcik(false); onSelectCategory(h as MainMenuCategory); }} /></React.Suspense>, document.body);
  const aramaDugmesi = (
    <button onClick={() => setAramaAcik(true)} className="w-full flex items-center gap-2 rounded-2xl bg-white/90 border border-white px-4 py-2.5 shadow-[0_4px_12px_rgba(15,23,42,0.08)] text-left active:scale-[.99]">
      <span aria-hidden>🔍</span><span className="text-sm font-bold text-slate-400">Etkinlik ara…</span>
    </button>
  );
  const destegeGit = () => { try { localStorage.setItem('ayarHedef', 'destek'); } catch { /* yok say */ } onSelectSettings?.(); };
  const tas = tasarimAl(ayarlar.sahne);
  const lang = getCurrentLanguage();
  const showObjectsIntl = lang !== "tr";
  const isSimpleTheme = theme === "simple";
  const isFoxTheme = theme === "tilki";
  const specialPalette = isSimpleTheme
    ? {
      titleColor: "text-purple-900 drop-shadow-[0_14px_32px_rgba(147,51,234,0.15)]",
      subtitleColor: "text-pink-700 drop-shadow-[0_8px_18px_rgba(236,72,153,0.12)]",
      headerWrapper:
        "px-6 py-4 rounded-3xl border border-purple-200/50 bg-white/85 shadow-[0_32px_70px_rgba(147,51,234,0.12)] backdrop-blur-xl",
      titleWrapper:
        "px-6 py-6 rounded-3xl border border-purple-200/60 bg-white/90 shadow-[0_40px_90px_rgba(147,51,234,0.15)] backdrop-blur-2xl",
      subtitleExtras: "tracking-tight",
      titleExtras: "tracking-tight sm:tracking-normal",
      greetingEmoji: "💖",
      greetingAnimation: "animate-pulse drop-shadow-[0_8px_22px_rgba(236,72,153,0.28)]",
      overlayGradient:
        "bg-gradient-to-br from-white/70 via-purple-50/30 to-pink-50/20 ring-1 ring-inset ring-purple-200/40 shadow-[0_48px_110px_rgba(147,51,234,0.12)] backdrop-blur-3xl",
      overlayTopEmoji: "🦋",
      overlayTopClass:
        "hidden sm:block absolute -top-8 left-6 text-4xl opacity-70 drop-shadow-[0_16px_32px_rgba(147,51,234,0.25)]",
      overlayBottomEmoji: "✨",
      overlayBottomClass:
        "hidden sm:block absolute bottom-6 right-6 text-4xl opacity-60 drop-shadow-[0_18px_36px_rgba(236,72,153,0.28)]",
      gridPadding: "px-2 pb-6 sm:px-4",
    }
    : null;
  const isSpecialTheme = Boolean(specialPalette);

  // Ana menü kartları (2026-10, Kaan onayı): "ne öğretiyor"a göre 8 kart. Tüm temalar bu listeyi kullanır.
  type KartId = Exclude<MainMenuCategory, "programMode">;
  const anaKartlar: Array<{ id: KartId; emoji: string; label: string; icon: React.FC<{ className?: string }>; title: string; subtitle: string; color: 'amber' | 'teal' | 'sky' | 'lime' | 'indigo' | 'rose' | 'cyan' | 'fuchsia'; grad: string; hex: string }> = [
    showObjectsIntl
      ? { id: "objectCategoriesIntl", emoji: "🍎", label: t("categories.objectsIntl.title") || "Objects", icon: BasketIcon, title: t("categories.objectsIntl.title") || "Objects", subtitle: t("categories.objectsIntl.subtitle") || "Animals, fruits and more", color: "amber", grad: "from-amber-300 to-orange-400", hex: "#f59e0b" }
      : { id: "objectCategories", emoji: "🍎", label: "Kelimeler", icon: BasketIcon, title: "Kelimeler", subtitle: "Hayvanlar, meyveler, eşyalar: nesneleri tanı", color: "amber", grad: "from-amber-300 to-orange-400", hex: "#f59e0b" },
    { id: "conceptActivities", emoji: "💡", label: "Kavramlar", icon: SparklesIcon, title: "Kavramlar", subtitle: "Renk, boyut, konum, miktar, zaman ve daha fazlası", color: "teal", grad: "from-teal-300 to-emerald-400", hex: "#14b8a6" },
    { id: "harfler", emoji: "🔤", label: "Harfler ve Okuma", icon: StoryIcon, title: "Harfler ve Okuma", subtitle: "Harf, ses, hece, okuma", color: "sky", grad: "from-sky-300 to-blue-400", hex: "#3b82f6" },
    { id: "sayilar", emoji: "🔢", label: "Matematik", icon: NumberIcon, title: "Matematik", subtitle: "Say, eşle, topla, karşılaştır", color: "lime", grad: "from-lime-300 to-green-400", hex: "#22c55e" },
    { id: "dusunme", emoji: "🧠", label: "Düşünme ve Hafıza", icon: BrainIcon, title: "Düşünme ve Hafıza", subtitle: "Hangisi farklı, hafıza, sıralama, örüntü", color: "indigo", grad: "from-indigo-300 to-violet-400", hex: "#6366f1" },
    { id: "el", emoji: "✋", label: "El Becerisi", icon: HandIcon, title: "El Becerisi", subtitle: "Çizgi, boyama, labirent, yapboz", color: "rose", grad: "from-rose-300 to-pink-400", hex: "#f43f5e" },
    { id: "konusma", emoji: "🗣️", label: "Konuşma ve Anlama", icon: SpeakerIcon, title: "Konuşma ve Anlama", subtitle: "Ağzımı izle, yönergeler, taklit", color: "cyan", grad: "from-cyan-300 to-teal-400", hex: "#06b6d4" },
    // Gökhan Hoca 2026-11-23: Duygular, Sosyal Beceriler, Müzik ve Ritim, Sosyal Öyküler, Günlük Yaşam ayrı kart
    { id: "duygular", emoji: "😊", label: "Duygular", icon: SparklesIcon, title: "Duygular", subtitle: "Mutlu, üzgün, kızgın, korkmuş", color: "amber", grad: "from-yellow-300 to-amber-400", hex: "#f59e0b" },
    { id: "sosyal", emoji: "🤝", label: "Sosyal Beceriler", icon: SpeakerIcon, title: "Sosyal Beceriler", subtitle: "Selamlaşma, sıra bekleme, paylaşma", color: "indigo", grad: "from-blue-300 to-indigo-400", hex: "#6366f1" },
    { id: "muzik", emoji: "🎵", label: "Müzik ve Ritim", icon: GameIcon, title: "Müzik ve Ritim", subtitle: "Ritim, müzik, hayvan sesleri", color: "rose", grad: "from-red-300 to-rose-400", hex: "#f43f5e" },
    { id: "sosyalOyku", emoji: "📖", label: "Sosyal Öyküler", icon: StoryIcon, title: "Sosyal Öyküler", subtitle: "Berber, doktor, market", color: "amber", grad: "from-orange-200 to-amber-400", hex: "#f97316" },
    { id: "gunluk", emoji: "🧼", label: "Günlük Yaşam", icon: HandIcon, title: "Günlük Yaşam", subtitle: "Kendine bakım, tuvalet, giyinme", color: "sky", grad: "from-cyan-200 to-sky-400", hex: "#0ea5e9" },
    // Gökhan Hoca 2026-12-07: son satırda yan yana 5N1K, Zihin Kuramı, Aile Köşesi
    { id: "besNBirK", emoji: "❓", label: "5N1K", icon: SpeakerIcon, title: "5N1K", subtitle: "Kim, ne, nerede, ne zaman, neden, nasıl", color: "sky", grad: "from-sky-300 to-cyan-400", hex: "#0ea5e9" },
    { id: "zihin", emoji: "💭", label: "Zihin Kuramı", icon: BrainIcon, title: "Zihin Kuramı", subtitle: "Ne görür, ne bilir, ne sanır?", color: "indigo", grad: "from-purple-300 to-indigo-400", hex: "#8b5cf6" },
    { id: "aile", emoji: "👨‍👩‍👧", label: "Aile Köşesi", icon: SparklesIcon, title: "Aile Köşesi", subtitle: "Evde yapalım, aile rehberi", color: "rose", grad: "from-rose-200 to-pink-400", hex: "#f43f5e" },
    { id: "oyunOdasi", emoji: "🎈", label: "Mola Köşesi", icon: GameIcon, title: "Mola Köşesi", subtitle: "Mola ve rahatlama oyunları", color: "fuchsia", grad: "from-fuchsia-300 to-purple-400", hex: "#a855f7" },
  ];
  // Izgarada 12 kart; Mola Köşesi Program Modu'nun yanında geniş düğme
  const menuItems = anaKartlar.filter((k) => k.id !== "oyunOdasi");
  const mola = anaKartlar.find((k) => k.id === "oyunOdasi")!;
  const kartSec = (id: KartId) => onSelectCategory(id);

  const textColorClass = specialPalette
    ? specialPalette.titleColor
    : "text-white text-shadow-soft";
  const subtitleColorClass = specialPalette
    ? specialPalette.subtitleColor
    : "text-white text-shadow-soft";
  const titleWrapperClass = specialPalette?.titleWrapper ?? "";
  const titleWrapperOpacityClass =
    isFoxTheme && specialPalette ? "bg-white/65" : "";
  const subtitleExtras = specialPalette?.subtitleExtras ?? "";
  const titleExtras = specialPalette?.titleExtras ?? "";
  const greetingEmoji = specialPalette?.greetingEmoji ?? "\uD83D\uDC4B";
  const greetingAnimation = specialPalette?.greetingAnimation ?? "";
  const gridPadding = specialPalette?.gridPadding ?? "";

  // === Temalı arayüz (Orman, Deniz, Gökkuşağı, Konfeti) ===
  if (tas) {
    return (
      <TemaliAnaMenu
        tas={tas}
        kartlar={menuItems}
        onKart={(id) => kartSec(id as KartId)}
        onProgram={() => onSelectCategory('programMode')}
        onRastgele={rastgeleGoster ? onStartRandomMode : undefined}
        onMola={() => kartSec(mola.id)}
        onIfade={() => onSelectCategory("ifade")}
        ara={aramaDugmesi}
        ogrenci={onOgrenciler ? <OgrenciKarti onOgrenciler={onOgrenciler} onProgram={() => onSelectCategory('programMode')} onDevam={(b, g) => onSelectCategory(`devam|${b}|${g}`)} onGorselProgram={() => onSelectCategory('gorselProgram')} /> : undefined}
        ebeveyn={[
          { id: 'tips', emoji: '💡', label: 'Öneriler', onClick: onSelectParentTips },
          ...(onSelectWorksheets ? [{ id: 'sheets', emoji: '🖨️', label: 'Çalışma Kâğıtları', onClick: onSelectWorksheets }] : []),
          { id: 'reports', emoji: '📊', label: 'Raporlar', onClick: () => onSelectCategory('reports') },
          ...hesapKarti,
          ...(destekGoster ? [{ id: 'destek', emoji: '💛', label: 'Destek Ol', onClick: destegeGit }] : []),
        ]}
        selam={`${t("menu.hello", "Merhaba")} 👋`}
        baslik={t("menu.appTitle", "İlk Sözüm: Otizm & Özel Eğitim")}
      >
        <BilgiDugmeleri theme={theme} />
        <TesekkurNotu />
        <YenilikPenceresi onDestek={onSelectSettings ? destegeGit : undefined} />
        {hesapPenceresi}
        {aramaPenceresi}
      </TemaliAnaMenu>
    );
  }


  return (
    <div className="flex flex-col items-center justify-start h-full max-w-lg landscape:max-w-5xl mx-auto p-4 sm-landscape:p-2 animate-fade-in">
      <div
        className={`w-full text-center mb-4 landscape:mb-2 sm-landscape:!py-1 ${titleWrapperClass} ${titleWrapperOpacityClass}`}
      >
        <p
          className={`text-lg landscape:text-base sm-landscape:hidden font-semibold mb-1 ${subtitleColorClass} ${subtitleExtras}`}
        >
          {t("menu.hello", "Merhaba")}
          <span
            className={`ml-1 ${greetingAnimation}`}
            aria-hidden="true"
          >
            {greetingEmoji}
          </span>
        </p>
        <h1
          className={`text-base sm:text-lg landscape:text-base sm-landscape:text-sm font-black ${textColorClass} ${titleExtras}`}
        >
          {t("menu.appTitle", "İlk Sözüm: Otizm & Özel Eğitim")}
        </h1>
      </div>

      <div
        className={`w-full flex-grow overflow-y-auto pr-2 animate-fade-in relative ${isSpecialTheme ? "pt-2" : ""
          }`}
      >
        {isSpecialTheme && specialPalette && (
          <>
            <div className={`absolute inset-0 rounded-[32px] ${specialPalette.overlayGradient}`} />
            <span className={specialPalette.overlayTopClass}>
              {specialPalette.overlayTopEmoji}
            </span>
            <span className={specialPalette.overlayBottomClass}>
              {specialPalette.overlayBottomEmoji}
            </span>
          </>
        )}
        <div className={`relative space-y-4 ${gridPadding}`}>
          {/* yatay telefonda öğrenci ve İfade Kartları yan yana; 12 kart ekranda görünsün (2026-12-03) */}
          <div className="space-y-4 sm-landscape:space-y-0 sm-landscape:grid sm-landscape:grid-cols-[3fr_2fr] sm-landscape:items-start sm-landscape:gap-2">
          {onOgrenciler && <OgrenciKarti onOgrenciler={onOgrenciler} onProgram={() => onSelectCategory('programMode')} onDevam={(b, g) => onSelectCategory(`devam|${b}|${g}`)} onGorselProgram={() => onSelectCategory('gorselProgram')} />}

          {/* İfade Kartları: kartların başında tam genişlikte (Gökhan Hoca 2026-11-29: "normal kartlar kısmına alınsın") */}
          <button onClick={() => onSelectCategory("ifade")} className="w-full flex items-center gap-3 rounded-3xl bg-white/90 border border-white px-4 py-3 shadow-[0_6px_16px_rgba(15,23,42,0.10)] hover:-translate-y-0.5 active:scale-95 transition text-left">
            <span className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-violet-300 to-purple-400 flex items-center justify-center text-3xl shadow-inner" aria-hidden="true">💬</span>
            <span className="flex flex-col"><span className="text-[15px] font-black leading-tight text-slate-800">İfade Kartları <span className="ml-1 px-1.5 rounded-md bg-sky-100 text-sky-700 text-[12px] align-middle">AAC</span></span><span className="text-[11px] text-slate-500">Kartlara dokun, cümle kur</span></span>
          </button>
          </div>
          {aramaDugmesi}

          {/* Öğrenme alanları: telefonda 3, yatayda 6 sütun (Hoca: "kartları biraz küçültün"); 15 kart (2026-12-14: 5N1K ve Aile Köşesi eklendi); yatayda son satır ortalı */}
          <div className="flex flex-wrap justify-center gap-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => kartSec(item.id)}
                className="w-[calc((100%-1rem)/3)] landscape:w-[calc((100%-2.5rem)/6)] flex flex-col items-center text-center rounded-3xl bg-white/90 border border-white p-2 pt-3 min-h-[112px] shadow-[0_6px_16px_rgba(15,23,42,0.10)] hover:shadow-[0_10px_24px_rgba(15,23,42,0.16)] hover:-translate-y-0.5 active:scale-95 transition"
              >
                <span className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.grad} flex items-center justify-center text-3xl shadow-inner mb-1.5`} aria-hidden="true">{item.emoji}</span>
                <span className="text-[13px] font-black leading-tight text-slate-800">{item.title}</span>
                <span className="mt-0.5 text-[10px] leading-snug text-slate-500 line-clamp-2">{item.subtitle}</span>
              </button>
            ))}
          </div>

          {/* Program Modu (ve açıksa Rastgele) kartların altında */}
          <div className={`grid gap-3 ${rastgeleGoster ? 'grid-cols-3' : 'grid-cols-2'}`}>
            <button
              onClick={() => onSelectCategory('programMode')}
              className="relative flex flex-col items-center justify-center gap-1 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 p-4 text-white shadow-[0_10px_24px_rgba(16,185,129,0.35)] hover:-translate-y-0.5 active:scale-95 transition"
            >
              <span className="text-4xl drop-shadow" aria-hidden="true">🎓</span>
              <span className="text-base font-black leading-tight drop-shadow-sm">{t('programMode.menuTitleShort', 'Program Modu')}</span>
              <span className="text-[11px] font-semibold text-white/90">📚 7 beceri · günlük plan</span>
            </button>
            <button
              onClick={() => kartSec(mola.id)}
              className="relative flex flex-col items-center justify-center gap-1 rounded-3xl bg-gradient-to-br from-fuchsia-400 to-purple-500 p-4 text-white shadow-[0_10px_24px_rgba(168,85,247,0.3)] hover:-translate-y-0.5 active:scale-95 transition"
            >
              <span className="text-4xl drop-shadow" aria-hidden="true">{mola.emoji}</span>
              <span className="text-base font-black leading-tight drop-shadow-sm">{mola.title}</span>
              <span className="text-[11px] font-semibold text-white/90">{mola.subtitle}</span>
            </button>
            {rastgeleGoster && <button
              onClick={onStartRandomMode}
              className="relative flex flex-col items-center justify-center gap-1 rounded-3xl bg-gradient-to-br from-amber-400 to-rose-500 p-4 text-white shadow-[0_10px_24px_rgba(244,63,94,0.3)] hover:-translate-y-0.5 active:scale-95 transition"
            >
              <span className="text-4xl drop-shadow" aria-hidden="true">🎲</span>
              <span className="text-base font-black leading-tight drop-shadow-sm">{t('menu.random.titleShort', 'Rastgele Oyna')}</span>
              <span className="text-[11px] font-semibold text-white/90">{t('menu.random.subtitleShort', 'Karışık etkinlikler')}</span>
            </button>}
          </div>

          {lang !== "tr" && (
            <div className="text-center text-xs text-slate-500">
              {t("settings.languageNote", "Letter activities are currently Turkish-only.")}
            </div>
          )}

          {/* Ebeveyn köşesi */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-sm font-black ${subtitleColorClass}`}>👨‍👩‍👧 Aile Köşesi</span>
              <span className="flex-1 h-px bg-current opacity-20" />
            </div>
            <div className={`grid ${2 + (onSelectWorksheets ? 1 : 0) + hesapKarti.length + (destekGoster ? 1 : 0) === 4 ? 'grid-cols-4' : 'grid-cols-3'} gap-2`}>
              {[
                { id: 'tips', emoji: '💡', label: 'Öneriler', onClick: onSelectParentTips },
                ...(onSelectWorksheets ? [{ id: 'sheets', emoji: '🖨️', label: t('menu.worksheets.short', 'Çalışma Kâğıtları'), onClick: onSelectWorksheets }] : []),
                { id: 'reports', emoji: '📊', label: t('menu.reports.title', 'Raporlar'), onClick: () => onSelectCategory('reports') },
                ...hesapKarti,
                ...(destekGoster ? [{ id: 'destek', emoji: '💛', label: 'Destek Ol', onClick: destegeGit }] : []),
              ].map((k) => (
                <button
                  key={k.id}
                  onClick={k.onClick}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-white/80 border border-slate-200 py-3 px-1 shadow-sm hover:bg-white active:scale-95 transition"
                >
                  <span className="text-2xl" aria-hidden="true">{k.emoji}</span>
                  <span className="text-[11px] font-bold text-slate-700 leading-tight text-center">{k.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Duyurular ve ses yardımı: küçük düğmeler, içerik pencerede */}
          <BilgiDugmeleri theme={theme} />
          <TesekkurNotu />
        <YenilikPenceresi onDestek={onSelectSettings ? destegeGit : undefined} />
        {hesapPenceresi}
        {aramaPenceresi}
        </div>
      </div>
    </div>
  );
};

export default React.memo(MainMenuScreen);
