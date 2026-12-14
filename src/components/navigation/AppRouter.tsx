import { ALL_SUB_ACHIEVEMENTS } from '../../constants.ts';
import { sonCalismaYaz } from '../../utils/sonCalisma.ts';
import { acikEtkinlik, etkinlikBasla } from '../../utils/raporKayit.ts';
import { profilSekmesiIste } from '../ogrenci/sekme.ts';
import { programaDonusKur } from '../../utils/ogretmenProgrami.ts';
import { useCallback, useMemo, useState, useEffect } from 'react';
import { lazyGuvenli as lazy } from '../../utils/lazyGuvenli.ts';
import { haftaninKagitlari } from '../worksheets/etkinlikKagitlari.ts';
import { useAppContext } from '../../contexts/AppContext.ts';
import { ScreenState, ActivityType, ActivityCategory, Tab } from '../../types.ts';
import { ekranSay, heceSay } from '../../services/sayac.ts';
import Spinner from '../Spinner.tsx';
import { OBJECT_CATEGORIES, OBJECTS_INTL_ORDER, LETTER_SOUND_ACTIVITIES, CONCEPT_ACTIVITIES, REASONING_ACTIVITIES, OBJECT_RECOGNITION_ACTIVITIES } from '../../constants.ts';
import { t, getCurrentLanguage } from '../../i18n/index.ts';
import { getBasaraLessons } from '../../data/basaraLessons.ts';
import { beceriBul, ogeAnahtari, ogeBul, type BeceriId, type BeceriOge } from '../../data/beceriMenu.ts';
import type { OzelEkranId } from '../ozel/OzelEkran.tsx';

// Lazy load all screens
const ProfileSelectionScreen = lazy(() => import('../ProfileSelectionScreen.tsx'));
const MainMenuScreen = lazy(() => import('../MainMenuScreen.tsx'));
const IfadeTahtasi = lazy(() => import('../IfadeTahtasi.tsx'));
const SesTaklitEkrani = lazy(() => import('../SesTaklitEkrani.tsx'));
const AgzimiIzleEkrani = lazy(() => import('../agiz/AgzimiIzleEkrani.tsx'));
const TuvaletEkrani = lazy(() => import('../tuvalet/TuvaletEkrani.tsx'));
const LetterSelectionScreen = lazy(() => import('../LetterSelectionScreen.tsx'));
const GroupSelectionScreen = lazy(() => import('../GroupSelectionScreen.tsx'));
const SyllableCard = lazy(() => import('../SyllableCard.tsx'));
const LetterGridScreen = lazy(() => import('../LetterGridScreen.tsx'));
const CompletionScreen = lazy(() => import('../CompletionScreen.tsx'));
const SoundInImageScreen = lazy(() => import('../SoundInImageScreen.tsx'));
const StoryScreen = lazy(() => import('../StoryScreen.tsx'));
const ConceptLearningScreen = lazy(() => import('../ConceptLearningScreen.tsx'));
const SettingsScreen = lazy(() => import('../SettingsScreen.tsx'));
const ConceptChoiceScreen = lazy(() => import('../ConceptChoiceScreen.tsx'));
const KutuOyunuTur = lazy(() => import('../kutu/KutuOyunuTur.tsx'));
const ConceptActivitiesMenuScreen = lazy(() => import('../ConceptActivitiesMenuScreen.tsx'));
const SudokuScreen = lazy(() => import('../SudokuScreen.tsx'));
const PatternCompletionScreen = lazy(() => import('../PatternCompletionScreen.tsx'));
const MemoryCardsScreen = lazy(() => import('../MemoryCardsScreen.tsx'));
const HangmanScreen = lazy(() => import('../HangmanScreen.tsx'));
const ObjectCollectorScreen = lazy(() => import('../ObjectCollectorScreen.tsx'));
const PrivacyPolicyScreen = lazy(() => import('../PrivacyPolicyScreen.tsx'));
const AchievementsScreen = lazy(() => import('../AchievementsScreen.tsx'));
const ParentReportScreen = lazy(() => import('../ParentReportScreen.tsx'));
const OgrenciProfili = lazy(() => import('../ogrenci/OgrenciProfili.tsx'));
const GorselProgram = lazy(() => import('../ogrenci/GorselProgram.tsx'));
const BannedImagesScreen = lazy(() => import('../BannedImagesScreen.tsx'));
const ObjectCategoriesMenuScreen = lazy(() => import('../ObjectCategoriesMenuScreen.tsx'));
const SequencingStoryScreen = lazy(() => import('../SequencingStoryScreen.tsx'));
const BasaraLessonMapScreen = lazy(() => import('../basara/BasaraLessonMapScreen.tsx'));
const BasaraLessonScreen = lazy(() => import('../basara/BasaraLessonScreen.tsx'));
const LearningCard = lazy(() => import('../LearningCard.tsx'));
const NesneYerlestir = lazy(() => import('../kutu/NesneYerlestir.tsx'));
const KelimeKitabi = lazy(() => import('../sozluk/KelimeKitabi.tsx'));
const SaatMerkezi = lazy(() => import('../saat/SaatMerkezi.tsx'));
const KelimeOgren = lazy(() => import('../sozluk/KelimeOgren.tsx'));
const FarkBul = lazy(() => import('../fark/FarkBul.tsx'));
const OzelEkran = lazy(() => import('../ozel/OzelEkran.tsx'));
const RenkOgren = lazy(() => import('../ozel/RenkOgren.tsx'));
const RengiNeOgren = lazy(() => import('../ozel/RengiNeOgren.tsx'));
const SekilCalis = lazy(() => import('../ozel/SekilCalis.tsx'));
const AcikKoyuCalis = lazy(() => import('../ozel/AcikKoyuCalis.tsx'));
const ParlakMatCalis = lazy(() => import('../ozel/ParlakMatCalis.tsx'));
const SeffafOpakCalis = lazy(() => import('../ozel/SeffafOpakCalis.tsx'));
const BuyukKucukCalis = lazy(() => import('../ozel/BuyukKucukCalis.tsx'));
const UzunKisaCalis = lazy(() => import('../ozel/UzunKisaCalis.tsx'));
const KalinInceCalis = lazy(() => import('../ozel/KalinInceCalis.tsx'));
const GenisDarCalis = lazy(() => import('../ozel/GenisDarCalis.tsx'));
const DerinSigCalis = lazy(() => import('../ozel/DerinSigCalis.tsx'));
const AgirHafifCalis = lazy(() => import('../ozel/AgirHafifCalis.tsx'));
const UstAltCalis = lazy(() => import('../ozel/UstAltCalis.tsx'));
const YukariAsagiCalis = lazy(() => import('../ozel/YukariAsagiCalis.tsx'));
const OnArkaCalis = lazy(() => import('../ozel/OnArkaCalis.tsx'));
const YuksekAlcakCalis = lazy(() => import('../ozel/YuksekAlcakCalis.tsx'));
const TersDuzCalis = lazy(() => import('../ozel/TersDuzCalis.tsx'));
const CiftCalis = lazy(() => import('../ozel/CiftCalis.tsx'));
const IlkSonCalis = lazy(() => import('../ozel/IlkSonCalis.tsx'));
type CiftKonu = 'islakKuru' | 'sicakSoguk' | 'aciTatli' | 'gurultuluSessiz' | 'kirisikDuz' | 'tekCift' | 'butunYarim' | 'azCok' | 'kacTane' | 'doluBos' | 'kalabalikTenha' | 'icDis' | 'yanYana' | 'sagSol' | 'arasinda' | 'yakinUzak' | 'duyular' | 'puruzlu' | 'sivriKut' | 'acikKapali' | 'saglamKirik' | 'tazeCuruk' | 'cozukDugumlu' | 'eskiYeni' | 'temizKirli' | 'daginikDuzenli' | 'duzEgri' | 'canliCansiz' | 'acTok' | 'gencYasli' | 'calisiyorDinleniyor' | 'yenirYenmez' | 'tehlikeliGuvenli' | 'duygular' | 'buKimin';
const CIFT_ETKINLIK: Record<CiftKonu, ActivityType> = { islakKuru: ActivityType.WetDry, sicakSoguk: ActivityType.HotCold, aciTatli: ActivityType.BitterSweet, gurultuluSessiz: ActivityType.NoisyQuiet, kirisikDuz: ActivityType.KirisikDuzgun, tekCift: ActivityType.OddEven, butunYarim: ActivityType.HalfQuarterWhole, azCok: ActivityType.FewMuch, kacTane: ActivityType.CountMatch, doluBos: ActivityType.FullEmpty, kalabalikTenha: ActivityType.KalabalikTenha, icDis: ActivityType.InsideOutside, yanYana: ActivityType.BesideOpposite, sagSol: ActivityType.LeftRight, arasinda: ActivityType.Between, yakinUzak: ActivityType.NearFar, duyular: ActivityType.Senses, puruzlu: ActivityType.RoughSmooth, sivriKut: ActivityType.SivriKut, acikKapali: ActivityType.OpenClosed, saglamKirik: ActivityType.BrokenIntact, tazeCuruk: ActivityType.TazeBayat, cozukDugumlu: ActivityType.DugumCozuk, eskiYeni: ActivityType.OldNew, temizKirli: ActivityType.CleanDirty, daginikDuzenli: ActivityType.MessyClean, duzEgri: ActivityType.StraightCurved, canliCansiz: ActivityType.AliveLifeless, acTok: ActivityType.HungryFull, gencYasli: ActivityType.YoungOld, calisiyorDinleniyor: ActivityType.TembelCaliskan, yenirYenmez: ActivityType.YenirYenmez, tehlikeliGuvenli: ActivityType.TehlikeliGuvenli, duygular: ActivityType.Emotions, buKimin: ActivityType.WhoseIsThis };
const SekilOgren = lazy(() => import('../kutu/SekilOgren.tsx'));
const TabagaKoy = lazy(() => import('../kutu/TabagaKoy.tsx'));
const LineTracingScreen = lazy(() => import('../LineTracingScreen.tsx'));
// Eski Şekil Boyama / Kurallı Boyama ekranları yedekte; 2026-10-08'den beri ikisi de BoyamaEkrani
const BoyamaEkrani = lazy(() => import('../boyama/BoyamaEkrani.tsx'));
const RhythmFollowingScreen = lazy(() => import('../RhythmFollowingScreen.tsx'));
const LetterTracingScreen = lazy(() => import('../LetterTracingScreen.tsx'));
const AileKosesi = lazy(() => import('../AileKosesi.tsx'));
const ActivityManagementScreen = lazy(() => import('../ActivityManagementScreen.tsx'));
const PrintPreviewScreen = lazy(() => import('../PrintPreviewScreen.tsx'));
const PrintPoolScreen = lazy(() => import('../PrintPoolScreen.tsx'));
const PrintSelectionDetailScreen = lazy(() => import('../PrintSelectionDetailScreen.tsx'));
const WorksheetCenterScreen = lazy(() => import('../worksheets/WorksheetCenterScreen.tsx'));
const RelativeComparisonActivity = lazy(() => (import('../RelativeComparisonActivity.tsx') as any));
const ProgramModeIntroScreen = lazy(() => import('../ProgramModeIntroScreen.tsx'));
// Program Modu 2 (beceri kulvarları, 2026-10) ve eski üniteli Program Modu: ebeveyn seçer (Kaan, 2026-10-21: eskiyi tercih ediyorum).
// Varsayılan: eski. Seçim localStorage 'programSurumu' = 'yeni' | 'eski'.
const ProgramEkrani = lazy(() => import('../../program/ProgramEkrani.tsx'));
const FiveWOneHMenuScreen = lazy(() => import('../FiveWOneHMenuScreen.tsx'));
const SkillMenuScreen = lazy(() => import('../SkillMenuScreen.tsx'));
const ShapeMatchingGameScreen = lazy(() => import('../ShapeMatchingGameScreen.tsx'));
const MusicTouchGameScreen = lazy(() => import('../MusicTouchGameScreen.tsx'));
const SheepGameScreen = lazy(() => import('../games/SheepGameScreen.tsx'));
const BubblePopGameScreen = lazy(() => import('../games/BubblePopGameScreen.tsx'));
const BusJamGameScreen = lazy(() => import('../games/BusJamGameScreen.tsx'));
// Eski yapboz (PuzzleGameScreen.tsx) yedek olarak duruyor; 2026-10-08'den beri yeni Yapboz kullanılıyor
const YapbozOyunu = lazy(() => import('../games/YapbozOyunu.tsx'));
// Eski Oda Temizliği (RoomCleaningGameScreen.tsx) yedekte
const OdaToplamaOyunu = lazy(() => import('../games/OdaToplamaOyunu.tsx'));
// Eski Tren Yolu (TrainTrackGameScreen.tsx) yedekte; 2026-10-08'den beri yeni oyun
const TrenYoluOyunu = lazy(() => import('../games/TrenYoluOyunu.tsx'));
const MazeGameScreen = lazy(() => import('../games/MazeGameScreen.tsx'));
// Eski Hafıza Çiftleri (MemoryMatchGameScreen.tsx) yedekte
const HafizaOyunu = lazy(() => import('../games/HafizaOyunu.tsx'));
const LetterBubblesGameScreen = lazy(() => import('../games/LetterBubblesGameScreen.tsx'));
const DailyRoutineGameScreen = lazy(() => import('../games/DailyRoutineGameScreen.tsx'));
const ConnectDotsGameScreen = lazy(() => import('../games/ConnectDotsGameScreen.tsx'));
// Eski Sayı Sayma (CountingGameScreen.tsx) yedekte
const SaymaOyunu = lazy(() => import('../games/SaymaOyunu.tsx'));
// Eski Gölge Eşleştirme (ShadowMatchGameScreen.tsx) yedekte
const GolgeOyunu = lazy(() => import('../games/GolgeOyunu.tsx'));
// Eski Boyut Sıralama (SizeOrderingGameScreen.tsx) yedekte
const BoyutSiralaOyunu = lazy(() => import('../games/BoyutSiralaOyunu.tsx'));
// Eski Sayı Sırala (NumberSequenceGameScreen.tsx) yedekte
const SayiSiralaOyunu = lazy(() => import('../games/SayiSiralaOyunu.tsx'));
const PlantGrowingGameScreen = lazy(() => import('../games/PlantGrowingGameScreen.tsx'));
const ColorSequenceGameScreen = lazy(() => import('../games/ColorSequenceGameScreen.tsx'));
const WaitAndPressGameScreen = lazy(() => import('../games/WaitAndPressGameScreen.tsx'));
// Eski Nereye Ait? (WhereBelongsGameScreen.tsx) yedekte
const NereyeAitOyunu = lazy(() => import('../games/OdaToplamaOyunu.tsx').then((m) => ({ default: m.NereyeAitOyunu })));
const SyllableTrainGameScreen = lazy(() => import('../games/SyllableTrainGameScreen.tsx'));
const WordBoxGameScreen = lazy(() => import('../games/WordBoxGameScreen.tsx'));

// Mini oyun kimliği -> ekran durumu
const MINI_GAME_SCREENS: Record<string, ScreenState> = {
    bubblePop: ScreenState.BubblePopGame,
    counting: ScreenState.CountingGame,
    sizeOrdering: ScreenState.SizeOrderingGame,
    shapeMatching: ScreenState.ShapeMatchingGame,
    shadowMatch: ScreenState.ShadowMatchGame,
    numberSequence: ScreenState.NumberSequenceGame,
    letterBubbles: ScreenState.LetterBubblesGame,
    syllableTrain: ScreenState.SyllableTrainGame,
    wordBox: ScreenState.WordBoxGame,
    connectDots: ScreenState.ConnectDotsGame,
    plantGrowing: ScreenState.PlantGrowingGame,
    colorSequence: ScreenState.ColorSequenceGame,
    waitAndPress: ScreenState.WaitAndPressGame,
    trainTrack: ScreenState.TrainTrackGame,
    sheepShearing: ScreenState.SheepShearingGame,
    musicTouch: ScreenState.MusicTouchGame,
    memoryMatch: ScreenState.MemoryMatchGame,
    whereBelongs: ScreenState.WhereBelongsGame,
    dailyRoutine: ScreenState.DailyRoutineGame,
    maze: ScreenState.MazeGame,
    puzzle: ScreenState.PuzzleGame,
    busJam: ScreenState.BusJamGame,
    roomCleaning: ScreenState.RoomCleaningGame,
    farkBul: ScreenState.FarkBulGame,
};
const ColorRecognitionScreen = lazy(() => import('../ColorRecognitionScreen.tsx'));
const WhatsMissingScreen = lazy(() => import('../WhatsMissingScreen.tsx'));

export const AppRouter = () => {
    const ctx = useAppContext();
    const { screenState, setScreenState, setPreviousScreen, handleGoToMenu } = ctx;
    // Kullanım sayacı: açılan ekran (kimliksiz toplam; etkinliklerin kendisi useActivity'de sayılır)
    useEffect(() => {
        if (screenState !== ScreenState.Loading && screenState !== ScreenState.Playing) ekranSay(ScreenState[screenState]);
    }, [screenState]);
    const [basaraLessonId, setBasaraLessonId] = useState<number>(1);
    const [basaraVariant, setBasaraVariant] = useState<1 | 2>(1);
    const [basaraGeri, setBasaraGeri] = useState<ScreenState>(ScreenState.SkillMenu);
    const [sesTaklitKip, setSesTaklitKip] = useState<'kart' | 'sarki' | undefined>(undefined);
    // Kullanım sayacı: Hece Okuma'da girilen ders
    useEffect(() => { if (screenState === ScreenState.BasaraLesson) heceSay(basaraVariant, basaraLessonId); }, [screenState, basaraLessonId]); // eslint-disable-line react-hooks/exhaustive-deps
    // Beceri menüsü: hangi beceri açık, etkinlik oradan mı başladı (geri tuşu oraya dönsün)
    const [aktifBeceri, setAktifBeceri] = useState<BeceriId | null>(null);
    // Öğrenci Profili (2026-12-05): düzenleme formu ve öğrenci listesi profilden açılınca oraya dönülür
    const [profilDonus, setProfilDonus] = useState(false);
    const [profilDuzenle, setProfilDuzenle] = useState<string | null>(null);
    const [beceriDonus, setBeceriDonus] = useState(false);
    // Program Modu → "Bu haftanın kâğıtları": önerilen kâğıtlar ve dönüş ekranı
    const [onerilenKagitlar, setOnerilenKagitlar] = useState<string[]>([]);
    const [kagitDonus, setKagitDonus] = useState<ScreenState>(ScreenState.MainMenu);
    const kagitlaraGit = (etkinlikler: string[]) => {
        setOnerilenKagitlar(haftaninKagitlari(etkinlikler, ctx.profile.activityStats));
        setKagitDonus(ScreenState.ProgramIntro);
        setScreenState(ScreenState.WorksheetCenter);
    };
    // Kelime Kitabı: nereden açıldıysa oraya dön
    const [kitapDonus, setKitapDonus] = useState<ScreenState>(ScreenState.ObjectCategoriesMenu);
    // Kelime Öğren: seçilen nesne kategorisi (Gökhan Hoca: kategoriye girince önce soru değil, çalışma sayfası)
    const [ogrenKat, setOgrenKat] = useState<{ id: string; ad: string } | null>(null);
    const [ozelEkran, setOzelEkran] = useState<OzelEkranId | CiftKonu | 'renkOgren' | 'rengiNe' | 'sekilCalis' | 'acikKoyu' | 'parlakMat' | 'seffafOpak' | 'buyukKucuk' | 'uzunKisa' | 'kalinInce' | 'genisDar' | 'derinSig' | 'agirHafif' | 'ustAlt' | 'yukariAsagi' | 'onArka' | 'yuksekAlcak' | 'tersDuz' | 'ilkSon'>('sosyalOyku'); // renkOgren / rengiNe / sekilCalis: Kavramlar › Renk ve Şekil (Gökhan Hoca)
    const kitapSeridi = (donus: ScreenState, alt: string) => (
        <button onClick={() => { setKitapDonus(donus); setScreenState(ScreenState.KelimeKitabi); }}
            className="flex shrink-0 items-center justify-center gap-2 bg-amber-100 px-3 py-2 text-sm font-black text-amber-900 shadow-sm active:bg-amber-200">
            <span className="text-lg">📖</span> Kelime Kitabı <span className="font-semibold text-amber-700">· {alt}</span> <span>▶</span>
        </button>
    );
    const [yeniProgram, setYeniProgram] = useState<boolean>(() => { try { return window.localStorage.getItem('programSurumu') === 'yeni'; } catch { return false; } });
    const programSurumuSec = (yeni: boolean) => { try { window.localStorage.setItem('programSurumu', yeni ? 'yeni' : 'eski'); } catch { /* yok say */ } setYeniProgram(yeni); };
    // Şekiller: her oturumun başında kısa tanıtım; öğrenilen oturumun veri dizisi burada tutulur
    const [sekilTanitilan, setSekilTanitilan] = useState<unknown>(null);
    // Ödül oyunu (Program Modu oturum sonu) bitince Program Modu'na dönülür
    const [odulDonus, setOdulDonus] = useState(false);
    const geriDon = (varsayilan: ScreenState) => {
        if (odulDonus) { setOdulDonus(false); setScreenState(ScreenState.ProgramIntro); return; }
        setScreenState(beceriDonus && aktifBeceri ? ScreenState.SkillMenu : varsayilan);
    };
    const MENU_EKRANLARI = [ScreenState.MainMenu, ScreenState.ConceptActivitiesMenu];

    // Menüden bir etkinlik başlatır (kavram/akıl/ince motor akışı ortak)
    const etkinlikBaslat = async (act: ActivityType, hataEkrani: ScreenState) => {
        if (act === ActivityType.Hangman) {
            ctx.activity.setActivityType(act);
            ctx.activity.setActivityData([{ id: 'hangman-placeholder' }]);
            ctx.activity.setCurrentIndex(0);
            ctx.activity.setScore(0);
            setScreenState(ScreenState.Playing);
            return;
        }
        ctx.profile.updateActivityAttempt(String(act));
        if (!acikEtkinlik()) sonCalismaYaz(ALL_SUB_ACHIEVEMENTS.find((s) => s.id === act)?.name);
        ctx.activity.setActivityType(act);
        setScreenState(ScreenState.Loading);
        const { fetchConceptActivityData } = await import('../../services/contentService.ts');
        const data = await fetchConceptActivityData(act, ctx.profile.activityStats, undefined, ctx.settings.isPremium);
        if (data.length > 0) {
            ctx.activity.setActivityData(data);
            ctx.activity.setCurrentIndex(0);
            ctx.activity.setScore(0);
            setScreenState(ScreenState.Playing);
        } else {
            ctx.toast.showToast(t('app.noContentForActivity', 'No content found for this activity.'));
            setScreenState(hataEkrani);
        }
    };

    // Kategorinin karışık 20 soruluk testi (Kelime Öğren sayfasında "Hızlı Sorular"); geri dönüş kategori sayfasına
    const kategoriSorulari = async (catId: string) => {
        ctx.profile.updateActivityAttempt(catId);
        const catInfo = resolveObjectCategory(catId);
        if (catInfo) ctx.activity.setSelectedObjectCategory(catInfo);
        setPreviousScreen(ScreenState.KelimeOgren);
        setScreenState(ScreenState.Loading);
        ctx.activity.setActivityType(ActivityType.ObjectRecognition);
        const { createObjectChoiceRounds } = await import('../../services/contentService.ts');
        const data = await createObjectChoiceRounds(catId, 20); // Gökhan Hoca: karışık 20 soru
        if (data.length > 0) {
            ctx.activity.setActivityData(data);
            ctx.activity.setCurrentIndex(0);
            ctx.activity.setScore(0);
            setScreenState(ScreenState.Playing);
        } else {
            ctx.toast.showToast(t('objects.noTestForCategory', 'Could not create a test for this category.'));
            setScreenState(ScreenState.KelimeOgren);
        }
    };

    // Kavram etkinliği açılışı: Kavramlar menüsü ve beceri kartları (Matematik › Az/Çok, Duygular…) aynı yoldan gider,
    // böylece aşamalı çalışmalar her yerden aşamalı açılır (Hoca 2026-11-23 menü düzeni).
    const kavramAc = async (act: ActivityType, hataEkrani: ScreenState) => {
            // Saat: sekmeli Saat Merkezi açılır (Program Modu eski saat sorularıyla devam eder)
            if (act === ActivityType.ClockLearning) { setScreenState(ScreenState.ClockLearningGame); return; }
            // Renkler: önce Renk Öğren sayfası (tanı, 2-3-4 renk, karışık); eski sorular orada "Hızlı Sorular"
            if (act === ActivityType.Colors) { setOzelEkran('renkOgren'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.ColorRecognition) { setOzelEkran('rengiNe'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.Shapes) { setOzelEkran('sekilCalis'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.AcikKoyu) { setOzelEkran('acikKoyu'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.ParlakMat) { setOzelEkran('parlakMat'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.SeffafOpak) { setOzelEkran('seffafOpak'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.BigSmall) { setOzelEkran('buyukKucuk'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.LongShort) { setOzelEkran('uzunKisa'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.ThinThick) { setOzelEkran('kalinInce'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.WideNarrow) { setOzelEkran('genisDar'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.DerinSig) { setOzelEkran('derinSig'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.HeavyLight) { setOzelEkran('agirHafif'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.OnUnder) { setOzelEkran('ustAlt'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.BelowAbove) { setOzelEkran('yukariAsagi'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.InFrontOfBehind) { setOzelEkran('onArka'); setScreenState(ScreenState.OzelEtkinlik); return; }
            const ciftKonu = (Object.keys(CIFT_ETKINLIK) as CiftKonu[]).find((k) => CIFT_ETKINLIK[k] === act);
            if (ciftKonu) { setOzelEkran(ciftKonu); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.HighLow) { setOzelEkran('yuksekAlcak'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.TersDuz) { setOzelEkran('tersDuz'); setScreenState(ScreenState.OzelEtkinlik); return; }
            if (act === ActivityType.IlkSon) { setOzelEkran('ilkSon'); setScreenState(ScreenState.OzelEtkinlik); return; }
            await etkinlikBaslat(act, hataEkrani);
    };

    const beceriSec = (oge: BeceriOge, beceriId: BeceriId | null = aktifBeceri, programOge?: string) => {
        setBeceriDonus(true);
        // Tek kayıt katmanı (Hoca 2026-12-05): açılan öğe rapora, kaldığı yere ve rozetlere beceri + öğe anahtarıyla yazılır
        etkinlikBasla({ beceri: beceriId || undefined, oge: ogeAnahtari(oge), ad: oge.baslik, programOge, kaynak: programOge ? 'ogretmen' : 'serbest' });
        if (oge.tur === 'oyun') {
            const target = MINI_GAME_SCREENS[oge.oyun];
            if (target !== undefined) setScreenState(target);
            return;
        }
        if (oge.tur === 'etkinlik') { void kavramAc(oge.tip, ScreenState.SkillMenu); return; }
        if (oge.tur === 'harf') {
            if (oge.tip === ActivityType.Syllabification) {
                ctx.activity.setActivityType(ActivityType.Syllabification);
                setScreenState(ScreenState.GroupSelection);
            } else {
                ctx.activity.setSelectedActivityForLetter(oge.tip);
                setScreenState(ScreenState.LetterSelection);
            }
            return;
        }
        switch (oge.ekran) {
            case 'basara': setBasaraVariant(1); setBasaraGeri(ScreenState.SkillMenu); setScreenState(ScreenState.BasaraLessonMap); return;
            case 'basara2': setBasaraVariant(2); setBasaraGeri(ScreenState.SkillMenu); setScreenState(ScreenState.BasaraLessonMap); return;
            case 'sesTaklit': setSesTaklitKip('kart'); setScreenState(ScreenState.SoundImitationMenu); return;
            case 'sarkilar': setSesTaklitKip('sarki'); setScreenState(ScreenState.SoundImitationMenu); return;
            case 'agiz': setScreenState(ScreenState.AgzimiIzle); return;
            case 'tuvalet': setScreenState(ScreenState.TuvaletEgitimi); return;
            case 'saat': setScreenState(ScreenState.ClockLearningGame); return;
            case 'besNBirK': ctx.activity.setActivityType(ActivityType.FiveWOneH); setScreenState(ScreenState.FiveWOneHMenu); return;
            default: setOzelEkran(oge.ekran); setScreenState(ScreenState.OzelEtkinlik); return;
        }
    };

    console.log('Current ScreenState:', ScreenState[screenState]);

    // Lightweight local helpers to avoid importing heavy content service on initial load
    const getActivityCategoryLocal = (activity: ActivityType | string): ActivityCategory | null => {
        if (typeof activity === 'string') {
            // Object categories are tracked as strings in ALL_SUB_ACHIEVEMENTS; treat them as Objects
            return ActivityCategory.Objects;
        }
        if (LETTER_SOUND_ACTIVITIES.includes(activity)) return ActivityCategory.LetterSound;
        if (CONCEPT_ACTIVITIES.includes(activity)) return ActivityCategory.Concept;
        if (REASONING_ACTIVITIES.includes(activity)) return ActivityCategory.Reasoning;
        if (OBJECT_RECOGNITION_ACTIVITIES.includes(activity)) return ActivityCategory.Objects;
        return ActivityCategory.Concept;
    };

    const getActivityUiConfigLocal = (activityType: ActivityType | null): { backScreen: ScreenState; backButtonText: string } => {
        if (activityType === null) return { backScreen: ScreenState.MainMenu, backButtonText: t('app.back', 'Etkinlik Menüsüne Dön') };
        if (activityType === ActivityType.FiveWOneH) return { backScreen: ScreenState.FiveWOneHMenu, backButtonText: t('menu.fiveWOneH.backButton', '5N1K Menüsüne Dön') };
        if (activityType >= ActivityType.RelativeBigSmall && activityType <= ActivityType.RelativeHighLow) return { backScreen: ScreenState.ConceptActivitiesMenu, backButtonText: t('menu.concepts.backButton', 'Kavram Menüsüne Dön') };
        if (activityType === ActivityType.Syllabification) return { backScreen: ScreenState.GroupSelection, backButtonText: t('letterActivities.backToGroupSelection', 'Grup Seçimine Dön') };
        if (LETTER_SOUND_ACTIVITIES.includes(activityType)) return { backScreen: ScreenState.LetterSelection, backButtonText: t('letterActivities.backToLetterSelection', 'Harf Seçimine Dön') };
        if (CONCEPT_ACTIVITIES.includes(activityType)) return { backScreen: ScreenState.ConceptActivitiesMenu, backButtonText: t('menu.concepts.backButton', 'Kavram Menüsüne Dön') };
        if (REASONING_ACTIVITIES.includes(activityType)) return { backScreen: ScreenState.MainMenu, backButtonText: t('menu.reasoning.backButton', 'Oyun Menüsüne Dön') };
        if (OBJECT_RECOGNITION_ACTIVITIES.includes(activityType)) return { backScreen: ScreenState.ObjectCategoriesMenu, backButtonText: t('menu.objects.backButton', 'Nesne Menüsüne Dön') };
        if (
            activityType === ActivityType.LineTracing ||
            activityType === ActivityType.ShapeColoring ||
            activityType === ActivityType.RhythmFollowing ||
            activityType === ActivityType.LetterTracing ||
            activityType === ActivityType.ConstrainedColoring
        ) return { backScreen: ScreenState.MainMenu, backButtonText: t('menu.fineMotor.backButton', 'İnce Motor Menüsüne Dön') };
        return { backScreen: ScreenState.MainMenu, backButtonText: t('app.back', 'Etkinlik Menüsüne Dön') };
    };


    // Language validation for letter activities
    useEffect(() => {
        const lang = getCurrentLanguage();
        const allowed = new Set(['tr', 'de', 'az', 'en', 'fr', 'nl']);

        if (screenState === ScreenState.LetterActivitiesMenu || screenState === ScreenState.LetterSelection) {
            if (!allowed.has(lang)) {
                ctx.toast.showToast(t('settings.languageNote', 'Letter activities are available in Turkish, German, Azerbaijani, English, French, and Dutch.'), 'info');
                setScreenState(ScreenState.MainMenu);
            }
        }

        if (screenState === ScreenState.GroupSelection) {
            if (lang !== 'tr' && lang !== 'az') {
                ctx.toast.showToast(t('settings.languageNote', 'Syllabification is currently available only in Turkish and Azerbaijani.'), 'info');
                setScreenState(ScreenState.MainMenu);
            }
        }

        // BASARA kulvarı yalnızca Türkçe
        if (screenState === ScreenState.BasaraLessonMap || screenState === ScreenState.BasaraLesson) {
            if (lang !== 'tr') {
                ctx.toast.showToast(t('settings.languageNote', 'Hece Okuma is currently available only in Turkish.'), 'info');
                setScreenState(ScreenState.MainMenu);
            }
        }
    }, [screenState, ctx.toast]);

    // Build a flattened list of object categories (roots + subcategories)
    const flattenedObjectCategories = useMemo(() => {
        const flat: Array<{ id: string; title: string; imageId?: number }> = [];
        for (const c of OBJECT_CATEGORIES) {
            flat.push({ id: c.id, title: c.title as string, imageId: (c as any).imageId });
            if (Array.isArray((c as any).subcategories)) {
                for (const s of (c as any).subcategories) {
                    flat.push({ id: s.id, title: s.title as string, imageId: s.imageId });
                }
            }
        }
        return flat;
    }, []);
    const resolveObjectCategory = useCallback((categoryId: string) => {
        for (const category of OBJECT_CATEGORIES) {
            if (category.id === categoryId) {
                return { id: category.id, title: category.title };
            }
            if (Array.isArray((category as any).subcategories)) {
                const sub = (category as any).subcategories.find((s: any) => s.id === categoryId);
                if (sub) {
                    return { id: sub.id, title: sub.title };
                }
            }
        }
        return null;
    }, []);

    const renderPlayingScreen = () => {
        const { activityData, currentIndex, activityType } = ctx.activity;
        if (activityType !== ActivityType.Hangman && (!activityData || activityData.length === 0 || currentIndex >= activityData.length)) {
            return <MainMenuScreen onSelectCategory={() => { }} onStartRandomMode={ctx.activity.handleStartRandomMode} onSelectParentTips={() => setScreenState(ScreenState.ParentTips)} onSelectSettings={() => setScreenState(ScreenState.Settings)} theme={ctx.settings.theme} />; // Fallback
        }

        const currentData = activityData[currentIndex];
        const commonProps = {
            currentCard: currentIndex + 1,
            totalCards: activityData.length,
            isAutoSpeakEnabled: ctx.settings.isAutoSpeakEnabled,
            onAdvance: ctx.activity.handleAdvance,
        };

        // Overlay badge for Program Mode session progress
        const renderProgramModeOverlay = () => {
            if (!ctx.activity.isProgramMode) return null;
            const step = (ctx.activity.currentRandomActivityIndex || 0) + 1;
            const total = ctx.activity.randomModeQueue.length || 0;
            const round = commonProps.currentCard;
            const roundTotal = commonProps.totalCards;
            return (
                <div className="fixed top-2 right-2 z-50 flex flex-col items-end gap-1">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm border border-emerald-200">
                        <span>🎯 {t('programMode.badge', 'Program Modu')}</span>
                        <span>•</span>
                        <span>{t('programMode.progress.activity', 'Etkinlik {current}/{total}').replace('{current}', String(step)).replace('{total}', String(total))}</span>
                    </div>
<div className="flex items-center gap-1">
                    <button onClick={() => { void ctx.activity.handleProgramGec(); }} className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-black text-violet-700 shadow-sm border border-violet-200 active:scale-95" aria-label="Bu etkinliği geç">Geç ⏭</button>
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm border border-slate-200">
                        <span>{t('programMode.progress.round', 'Tur {current}/{total}').replace('{current}', String(round)).replace('{total}', String(roundTotal))}</span>
                    </div>
                    </div>
                </div>
            );
        };

        const onBackToConcept = () => geriDon(ScreenState.ConceptActivitiesMenu);
        const onBackToReasoning = () => geriDon(ScreenState.MainMenu);
        const onBackToFineMotor = () => geriDon(ScreenState.MainMenu);
        const onBackToLetterSelection = () => setScreenState(ScreenState.LetterSelection);

        // Şekiller (sayaç: %54 = yazı-tura): soru sormadan önce şekilleri tanıt (oturum başında bir kez)
        // Program Modu'nda bu tanıtım çocuk başına yalnız bir kez gösterilir (her oturumda tekrar etmesin)
        const sekilAnahtar = `sekilTanitildi_${ctx.profile.activeProfile?.id || 'misafir'}`;
        const sekilProgramdaGoruldu = ctx.activity.isProgramMode && (() => { try { return window.localStorage.getItem(sekilAnahtar) === '1'; } catch { return false; } })();
        if (activityType === ActivityType.Shapes && currentIndex === 0 && sekilTanitilan !== activityData && !sekilProgramdaGoruldu) {
            return <SekilOgren onBitti={() => {
                if (ctx.activity.isProgramMode) { try { window.localStorage.setItem(sekilAnahtar, '1'); } catch { /* yok say */ } }
                setSekilTanitilan(activityData);
            }} onBack={onBackToConcept} />;
        }
        switch (activityType) {
            case ActivityType.Syllabification:
                return <>
                    {renderProgramModeOverlay()}
                    <SyllableCard word={currentData} {...commonProps} onBack={() => setScreenState(ScreenState.GroupSelection)} isBanButtonEnabled={ctx.settings.isBanButtonEnabled} onBanImage={(id) => ctx.settings.handleBanImage(id, ctx.activity.setActivityData)} isFastTransitionEnabled={ctx.settings.isFastTransitionEnabled} />
                </>;
            case ActivityType.FindTheLetterInGrid:
                return <>
                    {renderProgramModeOverlay()}
                    <LetterGridScreen letter={ctx.activity.selectedLetter!} {...commonProps} onBack={onBackToLetterSelection} />
                </>;
            case ActivityType.FindTheLetter:
                return <>
                    {renderProgramModeOverlay()}
                    <LearningCard word={currentData} letter={ctx.activity.selectedLetter!} activityType={activityType} {...commonProps} onBack={onBackToLetterSelection} isWordLabelVisible={ctx.settings.isWordLabelVisible} onToggleWordLabel={ctx.settings.handleToggleWordLabel} onBanImage={(id) => ctx.settings.handleBanImage(id, ctx.activity.setActivityData)} isBanButtonEnabled={ctx.settings.isBanButtonEnabled} isFastTransitionEnabled={ctx.settings.isFastTransitionEnabled} />
                </>;
            case ActivityType.FindTheSoundInImage:
                return <>
                    {renderProgramModeOverlay()}
                    <SoundInImageScreen roundData={currentData} letter={ctx.activity.selectedLetter!} {...commonProps} onBack={onBackToLetterSelection} isWordLabelVisible={ctx.settings.isWordLabelVisible} onToggleWordLabel={ctx.settings.handleToggleWordLabel} onBanImage={(id) => ctx.settings.handleBanImage(id, ctx.activity.setActivityData)} isBanButtonEnabled={ctx.settings.isBanButtonEnabled} isFastTransitionEnabled={ctx.settings.isFastTransitionEnabled} />
                </>;
            case ActivityType.EmbeddedStory:
                return <StoryScreen stories={activityData} letter={ctx.activity.selectedLetter!} onBack={onBackToLetterSelection} onGoToMenu={handleGoToMenu} isAutoSpeakEnabled={ctx.settings.isAutoSpeakEnabled} />;
            case ActivityType.SoundPresence:
            case ActivityType.YesNo:
                const backScreen = getActivityUiConfigLocal(activityType).backScreen;
                const onBackHandler = backScreen === ScreenState.LetterSelection ? onBackToLetterSelection : onBackToConcept;
                return <>
                    {renderProgramModeOverlay()}
                    <ConceptLearningScreen word={currentData} letter={ctx.activity.selectedLetter || undefined} activityType={activityType} {...commonProps} onBack={onBackHandler} onBanImage={(id) => ctx.settings.handleBanImage(id, ctx.activity.setActivityData)} isBanButtonEnabled={ctx.settings.isBanButtonEnabled} isWordLabelVisible={ctx.settings.isWordLabelVisible} onToggleWordLabel={ctx.settings.handleToggleWordLabel} isFastTransitionEnabled={ctx.settings.isFastTransitionEnabled} />
                </>;
            case ActivityType.Sudoku:
                return <>
                    {renderProgramModeOverlay()}
                    <SudokuScreen roundData={currentData} {...commonProps} onBack={onBackToReasoning} isAutoSpeakEnabled={ctx.settings.isAutoSpeakEnabled} isWordLabelVisible={ctx.settings.isWordLabelVisible} onToggleWordLabel={ctx.settings.handleToggleWordLabel} />
                </>;
            case ActivityType.Hangman:
                return <>
                    <HangmanScreen onBack={onBackToReasoning} />
                </>;
            case ActivityType.ObjectCollector:
                return <>
                    {renderProgramModeOverlay()}
                    <ObjectCollectorScreen
                        onBack={onBackToReasoning}
                        targetCategory={currentData.category}
                        targetObjects={currentData.targetObjects}
                        distractorObjects={currentData.distractorObjects}
                        onComplete={(_score, isCorrect) => ctx.activity.handleAdvance(isCorrect)}
                    />

                </>;
            case ActivityType.PatternCompletion:
                return <>
                    {renderProgramModeOverlay()}
                    <PatternCompletionScreen roundData={currentData} {...commonProps} onBack={onBackToReasoning} isAutoSpeakEnabled={ctx.settings.isAutoSpeakEnabled} isWordLabelVisible={ctx.settings.isWordLabelVisible} onToggleWordLabel={ctx.settings.handleToggleWordLabel} />
                </>;
            case ActivityType.MemoryCards:
                return <>
                    {renderProgramModeOverlay()}
                    <MemoryCardsScreen roundData={currentData} {...commonProps} onBack={onBackToReasoning} onToggleAutoSpeak={ctx.settings.handleToggleAutoSpeak} isWordLabelVisible={ctx.settings.isWordLabelVisible} onToggleWordLabel={ctx.settings.handleToggleWordLabel} />
                </>;
            case ActivityType.SequencingStories:
                return <>
                    {renderProgramModeOverlay()}
                    <SequencingStoryScreen roundData={currentData} {...commonProps} onBack={onBackToReasoning} isAutoSpeakEnabled={ctx.settings.isAutoSpeakEnabled} isWordLabelVisible={ctx.settings.isWordLabelVisible} onToggleWordLabel={ctx.settings.handleToggleWordLabel} />
                </>;
            case ActivityType.DragAndDropCounting:
                return <>
                    {renderProgramModeOverlay()}
                    <TabagaKoy key={currentIndex} currentCard={commonProps.currentCard} totalCards={commonProps.totalCards} onAdvance={(correct) => ctx.activity.handleAdvance(correct)} onBack={onBackToReasoning} />
                </>;
            case ActivityType.KutuOyunu:
                return <>
                    {renderProgramModeOverlay()}
                    <KutuOyunuTur key={currentIndex} currentCard={commonProps.currentCard} totalCards={commonProps.totalCards} onAdvance={(correct) => ctx.activity.handleAdvance(correct)} onBack={onBackToConcept} />
                </>;
            case ActivityType.DragAndDropPositioning:
                return <>
                    {renderProgramModeOverlay()}
                    <NesneYerlestir key={currentIndex} currentCard={commonProps.currentCard} totalCards={commonProps.totalCards} onAdvance={(correct) => ctx.activity.handleAdvance(correct)} onBack={onBackToReasoning} />
                </>;
            case ActivityType.LineTracing:
                return <>
                    {renderProgramModeOverlay()}
                    <LineTracingScreen {...commonProps} onBack={onBackToFineMotor} />
                </>;
            case ActivityType.ShapeColoring:
                return <>
                    {renderProgramModeOverlay()}
                    <BoyamaEkrani {...commonProps} onBack={onBackToFineMotor} />
                </>;
            case ActivityType.RhythmFollowing:
                return <>
                    {renderProgramModeOverlay()}
                    <RhythmFollowingScreen {...commonProps} onBack={onBackToFineMotor} />
                </>;
            case ActivityType.LetterTracing:
                return <>
                    {renderProgramModeOverlay()}
                    <LetterTracingScreen {...commonProps} onBack={onBackToFineMotor} />
                </>;
            case ActivityType.ConstrainedColoring:
                return <>
                    {renderProgramModeOverlay()}
                    <BoyamaEkrani {...commonProps} onBack={onBackToFineMotor} kurallı />
                </>;

            case ActivityType.ColorRecognition:
                return <>
                    {renderProgramModeOverlay()}
                    <ColorRecognitionScreen roundData={currentData} onAdvance={(correct) => ctx.activity.handleAdvance(correct)} onBack={onBackToConcept} isAutoSpeakEnabled={ctx.settings.isAutoSpeakEnabled} isWordLabelVisible={ctx.settings.isWordLabelVisible} isFastTransitionEnabled={ctx.settings.isFastTransitionEnabled} />
                </>;
            case ActivityType.WhatsMissing:
                return <>
                    {renderProgramModeOverlay()}
                    <WhatsMissingScreen roundData={currentData} onAdvance={(correct) => ctx.activity.handleAdvance(correct)} onBack={onBackToReasoning} isAutoSpeakEnabled={ctx.settings.isAutoSpeakEnabled} isWordLabelVisible={ctx.settings.isWordLabelVisible} isFastTransitionEnabled={ctx.settings.isFastTransitionEnabled} />
                </>;

            case ActivityType.RelativeBigSmall:
            case ActivityType.RelativeWideNarrow:
            case ActivityType.RelativeThinThick:
            case ActivityType.RelativeFewMuch:
            case ActivityType.RelativeLongShort:
            case ActivityType.RelativeNearFar:
            case ActivityType.RelativeHighLow:
                return <>
                    {renderProgramModeOverlay()}
                    <RelativeComparisonActivity data={currentData as any} activityType={activityType} {...commonProps} onBack={onBackToConcept} />
                </>;
            default:
                if (currentData.options) {
                    const category = getActivityCategoryLocal(currentData.activityType);
                    const colorMap: Record<ActivityCategory, 'teal' | 'indigo' | 'amber' | 'emerald'> = {
                        [ActivityCategory.Concept]: 'teal',
                        [ActivityCategory.Reasoning]: 'indigo',
                        [ActivityCategory.Objects]: 'amber',
                        [ActivityCategory.FiveWOneH]: 'emerald',
                        // Fallbacks for categories that might appear in future mappings
                        [ActivityCategory.LetterSound]: 'teal',
                        [ActivityCategory.FineMotor]: 'indigo',
                        [ActivityCategory.RelativeComparison]: 'amber',
                    };
                    const themeColor = category ? colorMap[category] : 'teal';
                    const onBackDefault = currentData.activityType === ActivityType.FiveWOneH
                        ? () => setScreenState(ScreenState.FiveWOneHMenu)
                        : category === ActivityCategory.Concept
                            ? onBackToConcept
                            : category === ActivityCategory.Reasoning
                                ? onBackToReasoning
                                : () => setScreenState(ctx.previousScreen === ScreenState.ObjectCategoriesIntlMenu || ctx.previousScreen === ScreenState.KelimeOgren ? ctx.previousScreen : ScreenState.ObjectCategoriesMenu);
                    return <>
                        {renderProgramModeOverlay()}
                        <ConceptChoiceScreen roundData={currentData} themeColor={themeColor} {...commonProps} onBack={onBackDefault} onBanImage={(id) => ctx.settings.handleBanImage(id, ctx.activity.setActivityData)} isBanButtonEnabled={ctx.settings.isBanButtonEnabled} isWordLabelVisible={ctx.settings.isWordLabelVisible} onToggleWordLabel={ctx.settings.handleToggleWordLabel} isFastTransitionEnabled={ctx.settings.isFastTransitionEnabled} isSpamGuardEnabled={ctx.settings.isSpamGuardEnabled} spamGuardRoundThreshold={ctx.settings.spamGuardRoundThreshold} activeProfileName={ctx.profile.activeProfile?.name} />
                    </>;
                }
        }
        return null;
    };

    switch (screenState) {
        case ScreenState.Loading: return <div className="flex items-center justify-center h-full w-full"><Spinner /></div>;

        case ScreenState.ProfileSelection: {
            // Öğrenci Profili'nden "Düzenle" ile gelindiyse form açık başlar, kapanınca profile dönülür
            const profileDon = () => { setProfilDuzenle(null); setScreenState(profilDonus ? ScreenState.OgrenciProfili : ScreenState.MainMenu); };
            return <ProfileSelectionScreen profiles={ctx.profile.profiles} acikForm={profilDuzenle || undefined} onSelectProfile={(p) => { ctx.profile.handleSelectProfile(p); setProfilDuzenle(null); setScreenState(profilDonus ? ScreenState.OgrenciProfili : ScreenState.MainMenu); }} onCreateProfile={(n, a, ek) => { ctx.profile.handleCreateProfile(n, a, ek); setScreenState(ScreenState.MainMenu); }} onUpdateProfile={ctx.profile.handleUpdateProfile} onDeleteProfile={(id) => { ctx.profile.handleDeleteProfile(id); setProfilDuzenle(null); setProfilDonus(false); }} onBack={profileDon} />;
        }

        // Bugünün Programı (öğretmen programı, öğrenci görünümü): öğe açılınca bitince buraya dönülür (useAppCore)
        case ScreenState.GorselProgram: return <GorselProgram
            onBack={() => setScreenState(ScreenState.MainMenu)}
            onProgramModu={() => setScreenState(ScreenState.ProgramIntro)}
            onAc={(o) => {
                const bulunan = o.anahtar ? ogeBul(o.anahtar, o.beceri) : undefined;
                if (!bulunan) return;
                programaDonusKur(true);
                setAktifBeceri(bulunan.beceri.id);
                beceriSec(bulunan.oge, bulunan.beceri.id, o.id);
            }} />;

        case ScreenState.OgrenciProfili: return <OgrenciProfili
            onBack={() => { setProfilDonus(false); setScreenState(ScreenState.MainMenu); }}
            onOgrenciler={() => { setProfilDonus(true); setProfilDuzenle(null); setScreenState(ScreenState.ProfileSelection); }}
            onDuzenle={(id) => { setProfilDonus(true); setProfilDuzenle(id); setScreenState(ScreenState.ProfileSelection); }}
            onEskiRapor={() => { setProfilDonus(true); setScreenState(ScreenState.ParentReport); }}
            onRozetler={() => { setProfilDonus(true); setScreenState(ScreenState.Achievements); }}
            onYazdir={() => { setKagitDonus(ScreenState.OgrenciProfili); setScreenState(ScreenState.WorksheetCenter); }} />;

        case ScreenState.MainMenu: return <MainMenuScreen
            onOgrenciler={() => { setProfilDonus(true); setScreenState(ScreenState.OgrenciProfili); }}
            onSelectCategory={async (category) => {
                if (beceriBul(category as BeceriId)) { setAktifBeceri(category as BeceriId); setScreenState(ScreenState.SkillMenu); return; }
                // Öğrenci kartı "▶ Devam et": kaldığı menü öğesini açar, bitince o becerinin menüsüne dönülür
                if (category.startsWith('devam|')) {
                    const [, beceri, anahtar] = category.split('|');
                    const bulunan = ogeBul(anahtar, beceri);
                    if (bulunan) { setAktifBeceri(bulunan.beceri.id); beceriSec(bulunan.oge, bulunan.beceri.id); }
                    return;
                }
                // Etkinlik arama (2026-12-14): Kavramlar etkinliği doğrudan açılır
                if (category.startsWith('kavram|')) { setBeceriDonus(false); void kavramAc(Number(category.split('|')[1]) as ActivityType, ScreenState.MainMenu); return; }
                if (category.startsWith('ifade|')) { try { sessionStorage.setItem('ifade_sekme', category.split('|')[1]); } catch { /* yok say */ } ctx.navigation.setActiveTab(Tab.Communication); return; }
                if (category.startsWith('kagit|')) {
                    if (!ctx.settings.isPremium) { ctx.toast.showPremiumToast(); return; }
                    try { sessionStorage.setItem('kagit_ac', category.split('|')[1]); } catch { /* yok say */ }
                    setBeceriDonus(false); setKagitDonus(ScreenState.MainMenu); setScreenState(ScreenState.WorksheetCenter); return;
                }
                // Gökhan Hoca 2026-12-07: 5N1K ve Aile Köşesi ana sayfada ayrı kart
                if (category === 'besNBirK') { setBeceriDonus(false); ctx.activity.setActivityType(ActivityType.FiveWOneH); setScreenState(ScreenState.FiveWOneHMenu); return; }
                if (category === 'aile') { setScreenState(ScreenState.ParentTips); return; }
                if (category === 'gorselProgram') { setBeceriDonus(false); setScreenState(ScreenState.GorselProgram); return; }
                if (category === 'reports') { profilSekmesiIste('gelisim'); setScreenState(ScreenState.OgrenciProfili); return; }
                if (category === 'ifade') { ctx.navigation.setActiveTab(Tab.Communication); return; }
                if (category === 'sosyalOyku') { setBeceriDonus(false); setOzelEkran('sosyalOyku'); setScreenState(ScreenState.OzelEtkinlik); return; }
                setBeceriDonus(false);
                if (category === 'objectCategories') setScreenState(ScreenState.ObjectCategoriesMenu);
                if (category === 'objectCategoriesIntl') setScreenState(ScreenState.ObjectCategoriesIntlMenu);
                if (category === 'conceptActivities') setScreenState(ScreenState.ConceptActivitiesMenu);
                if (category === 'programMode') setScreenState(ScreenState.ProgramIntro);
            }}
            onStartRandomMode={async () => {
                setBeceriDonus(false);
                setScreenState(ScreenState.Loading);
                const started = await ctx.activity.handleStartRandomMode();
                if (started) setScreenState(ScreenState.Playing);
                else setScreenState(ScreenState.MainMenu);
            }}
            onSelectParentTips={() => setScreenState(ScreenState.ParentTips)}
            onSelectWorksheets={() => {
                if (ctx.settings.isPremium) {
                    setScreenState(ScreenState.WorksheetCenter);
                } else {
                    ctx.toast.showPremiumToast();
                }
            }}
            onSelectSettings={() => setScreenState(ScreenState.Settings)}
            theme={ctx.settings.theme}
        />;

        // Activity Flows
        case ScreenState.FiveWOneHMenu: {
            return <FiveWOneHMenuScreen
                onSelectCategory={async (cat) => {
                    const toId = (c: string) => c === 'Kim' ? 'FiveWOneH_Who'
                        : c === 'Ne' ? 'FiveWOneH_What'
                            : c === 'Nerede' ? 'FiveWOneH_Where'
                                : c === 'Ne Zaman' ? 'FiveWOneH_When'
                                    : c === 'Neden' ? 'FiveWOneH_Why'
                                        : c === 'Nasıl' ? 'FiveWOneH_How'
                                            : null;

                    const subKey = toId(String(cat));
                    // Track attempts only for specific categories (not for Mixed)
                    if (subKey) {
                        ctx.profile.updateActivityAttempt(subKey);
                    }
                    // Persist selected 5N1K category for per-category stat tracking
                    ctx.activity.setSelectedFiveWOneHKey(subKey);

                    setScreenState(ScreenState.Loading);
                    const { fetchConceptActivityData } = await import('../../services/contentService.ts');
                    const base = await fetchConceptActivityData(ActivityType.FiveWOneH, ctx.profile.activityStats, undefined, ctx.settings.isPremium);

                    let data = base;
                    if (cat !== 'Karışık') {
                        const { filterFiveWOneHByCategory } = await import('../../services/database/activities/reasoning/fiveWOneHBatch50');
                        data = filterFiveWOneHByCategory(base as any, cat as any) as any;
                    }

                    if (data.length > 0) {
                        ctx.activity.setActivityData(data);
                        ctx.activity.setCurrentIndex(0);
                        ctx.activity.setScore(0);
                        setScreenState(ScreenState.Playing);
                    } else {
                        ctx.toast.showToast(t('app.noContentForActivity', 'No content found for this activity.'), 'info');
                        setScreenState(ScreenState.FiveWOneHMenu);
                    }
                }}
                onBack={() => { ctx.activity.setSelectedFiveWOneHKey(null); geriDon(ScreenState.MainMenu); }}
                theme={ctx.settings.theme}
            />;
        }
        // Ses Taklit: kartlar + şarkılar tek ekranda (videolar kaldırıldı, yedek/seskart)
        case ScreenState.SoundImitationMenu: return <SesTaklitEkrani kip={sesTaklitKip} onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.KelimeKitabi: return <KelimeKitabi onBack={() => setScreenState(kitapDonus)} />;
        case ScreenState.FarkBulGame: return <FarkBul onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.OzelEtkinlik: return CIFT_ETKINLIK[ozelEkran as CiftKonu] !== undefined
            ? <CiftCalis onKutu={() => { void etkinlikBaslat(ActivityType.KutuOyunu, ScreenState.ConceptActivitiesMenu); }} konu={ozelEkran as CiftKonu} onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(CIFT_ETKINLIK[ozelEkran as CiftKonu], ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'renkOgren'
            ? <RenkOgren onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.Colors, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'acikKoyu'
            ? <AcikKoyuCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.AcikKoyu, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'yuksekAlcak'
            ? <YuksekAlcakCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.HighLow, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'tersDuz'
            ? <TersDuzCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.TersDuz, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'ilkSon'
            ? <IlkSonCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.IlkSon, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'onArka'
            ? <OnArkaCalis onKutu={() => { void etkinlikBaslat(ActivityType.KutuOyunu, ScreenState.ConceptActivitiesMenu); }} onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.InFrontOfBehind, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'yukariAsagi'
            ? <YukariAsagiCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.BelowAbove, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'ustAlt'
            ? <UstAltCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.OnUnder, ScreenState.ConceptActivitiesMenu); }}
                onYerlestir={() => { void etkinlikBaslat(ActivityType.DragAndDropPositioning, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'agirHafif'
            ? <AgirHafifCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.HeavyLight, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'derinSig'
            ? <DerinSigCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.DerinSig, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'genisDar'
            ? <GenisDarCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.WideNarrow, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'kalinInce'
            ? <KalinInceCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.ThinThick, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'uzunKisa'
            ? <UzunKisaCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.LongShort, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'buyukKucuk'
            ? <BuyukKucukCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.BigSmall, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'seffafOpak'
            ? <SeffafOpakCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.SeffafOpak, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'parlakMat'
            ? <ParlakMatCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.ParlakMat, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'sekilCalis'
            ? <SekilCalis onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.Shapes, ScreenState.ConceptActivitiesMenu); }} />
            : ozelEkran === 'rengiNe'
            ? <RengiNeOgren onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} onSorular={() => { void etkinlikBaslat(ActivityType.ColorRecognition, ScreenState.ConceptActivitiesMenu); }} />
            : <OzelEkran key={ozelEkran} ekran={ozelEkran as OzelEkranId} onBack={() => geriDon(ScreenState.MainMenu)}
                onAc={(anahtar) => { const b = ogeBul(anahtar, aktifBeceri); if (b) beceriSec(b.oge, b.beceri.id); }} />;
        case ScreenState.ClockLearningGame: return <SaatMerkezi onBack={() => geriDon(ScreenState.ConceptActivitiesMenu)} />;
        case ScreenState.AgzimiIzle: return <div className="flex h-full w-full flex-col">{kitapSeridi(ScreenState.AgzimiIzle, 'Daha çok kelime')}<div className="relative min-h-0 flex-1"><AgzimiIzleEkrani onBack={() => geriDon(ScreenState.MainMenu)} /></div></div>;
        case ScreenState.TuvaletEgitimi: return <TuvaletEkrani onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.LetterSelection: {
            return <LetterSelectionScreen onSelectLetter={ctx.activity.handleStartActivityWithLetter} onBack={() => geriDon(ScreenState.MainMenu)} activityType={ctx.activity.selectedActivityForLetter} activityStats={ctx.profile.activityStats} theme={ctx.settings.theme} />;
        }

        case ScreenState.GroupSelection: {
            return <GroupSelectionScreen onSelectGroup={async (groupNumber) => {
                ctx.profile.updateActivityAttempt(`${ActivityType.Syllabification}-${groupNumber}`);
                ctx.profile.updateActivityAttempt(String(ActivityType.Syllabification));
                ctx.activity.setSelectedGroup(groupNumber);
                ctx.activity.setActivityType(ActivityType.Syllabification);
                setScreenState(ScreenState.Loading);
                const { fetchSyllableWordsForGroup } = await import('../../services/contentService.ts');
                const data = await fetchSyllableWordsForGroup(groupNumber);
                if (data.length > 0) {
                    ctx.activity.setActivityData(data);
                    ctx.activity.setCurrentIndex(0);
                    ctx.activity.setScore(0);
                    setScreenState(ScreenState.Playing);
                } else {
                    ctx.toast.showToast(t('letters.noWordsForGroup', 'No words found for this group.'));
                    setScreenState(ScreenState.GroupSelection);
                }
            }} onBack={() => geriDon(ScreenState.MainMenu)} activityStats={ctx.profile.activityStats} theme={ctx.settings.theme} />;
        }

        case ScreenState.BasaraLessonMap: {
            const lessons = getBasaraLessons(basaraVariant);
            const keyPrefix = basaraVariant === 2 ? 'basara2' : 'basara';
            const title = basaraVariant === 2 ? 'Hece Okuma 2 (Klasik)' : 'Hece Okuma';
            return <BasaraLessonMapScreen
                lessons={lessons}
                keyPrefix={keyPrefix}
                title={title}
                activityStats={ctx.profile.activityStats}
                onSelectLesson={(id) => { setBasaraLessonId(id); setScreenState(ScreenState.BasaraLesson); }}
                onBack={() => setScreenState(basaraGeri)}
            />;
        }

        case ScreenState.BasaraLesson: {
            const lessons = getBasaraLessons(basaraVariant);
            const keyPrefix = basaraVariant === 2 ? 'basara2' : 'basara';
            return <BasaraLessonScreen
                lessons={lessons}
                lessonId={basaraLessonId}
                isHighlightEnabled={ctx.settings.isBasaraHighlightEnabled}
                onExit={() => setScreenState(ScreenState.BasaraLessonMap)}
                onComplete={(id) => {
                    ctx.profile.setActivityStats((prev: any) => {
                        const key = `${keyPrefix}-${id}`;
                        const cur = prev[key] || { attempts: 0, completions: 0, totalCorrect: 0, totalQuestions: 0, history: [] };
                        return { ...prev, [key]: { ...cur, attempts: cur.attempts + 1, completions: (cur.completions || 0) + 1 } };
                    });
                    ctx.toast.showToast(t('basara.lessonComplete', 'Ders tamamlandı! 🎉'), 'info');
                    setScreenState(ScreenState.BasaraLessonMap);
                }}
            />;
        }

        case ScreenState.KelimeOgren: return ogrenKat ? <KelimeOgren katId={ogrenKat.id} katAd={ogrenKat.ad} onBack={() => setScreenState(ScreenState.ObjectCategoriesMenu)} onSorular={() => { void kategoriSorulari(ogrenKat.id); }} /> : null;

        case ScreenState.ObjectCategoriesMenu: return <div className="flex h-full w-full flex-col">{kitapSeridi(ScreenState.ObjectCategoriesMenu, 'Sorusuz: dokun ve dinle')}<div className="relative min-h-0 flex-1 overflow-y-auto"><ObjectCategoriesMenuScreen onSelectCategory={(catId) => {
            setOgrenKat({ id: String(catId), ad: String(resolveObjectCategory(String(catId))?.title || catId) });
            setScreenState(ScreenState.KelimeOgren);
        }} onBack={handleGoToMenu} activityStats={ctx.profile.activityStats} theme={ctx.settings.theme} enabledActivities={ctx.profile.enabledActivitiesSet} onAddCategoryToPrintPool={(catId, color) => {
            if (!ctx.settings.isPremium) { ctx.toast.showPremiumToast(); return; }
            const resolved = resolveObjectCategory(String(catId));
            ctx.print.setCategoryForPrintSelection({ id: String(catId), title: String(resolved?.title || ''), color: String(color) });
            setPreviousScreen(screenState);
            setScreenState(ScreenState.PrintSelectionDetail);
        }} isPremium={ctx.settings.isPremium} key={ctx.settings.language} /></div></div>;

        case ScreenState.ObjectCategoriesIntlMenu: {
            // Only show a subset that has curated EN datasets for now, in a fixed logical order
            // Use canonical order from constants (derived from Turkish OBJECT_CATEGORIES)
            const orderedIds = OBJECTS_INTL_ORDER;

            // Build a lookup for categories by id and also a normalized lookup to match singular/plural
            const catsById = new Map(flattenedObjectCategories.map(c => [c.id, c] as const));
            const normalize = (s?: string) => {
                const str = (s || '').toString().toLowerCase();
                const charMap: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
                return str
                    .replace(/[\s_-]+/g, '')
                    .replace(/[çğıöşü]/g, (ch) => (charMap[ch as string] || ch))
                    .replace(/(lar|ler)$/, '');
            };
            const normalizedMap = new Map<string, typeof flattenedObjectCategories[number]>();
            for (const c of flattenedObjectCategories) {
                normalizedMap.set(normalize(c.id), c);
                normalizedMap.set(normalize(String(c.title)), c);
            }

            const usedIds = new Set<string>();
            const intlCats: typeof flattenedObjectCategories = [];
            for (const id of orderedIds) {
                // try to find the best candidate for this ordered id
                let candidate: typeof flattenedObjectCategories[number] | undefined;
                // 1) exact id
                candidate = catsById.get(id);
                // 2) normalized id/title lookup
                if (!candidate) candidate = normalizedMap.get(normalize(id));
                // 3) plural/variant checks
                if (!candidate) {
                    const variants = [id + 'lar', id + 'ler', id.replace(/s$/, '')];
                    for (const v of variants) {
                        candidate = catsById.get(v) || normalizedMap.get(normalize(v));
                        if (candidate) break;
                    }
                }
                // 4) fuzzy title contains
                if (!candidate) {
                    const nid = normalize(id);
                    candidate = flattenedObjectCategories.find(c => normalize(String(c.title)).includes(nid));
                }

                // If we found one and it's not already used, add it.
                if (candidate && !usedIds.has(candidate.id)) {
                    intlCats.push(candidate);
                    usedIds.add(candidate.id);
                }
            }
            // Localize category titles according to current UI language using TR-first map
            const resolveTitle = (c: typeof intlCats[number]) => {
                const key = `objects.categories.${c.id}`;
                const trLookup = t(key);
                if (trLookup !== key) return trLookup;
                // Keep initial bundle small: avoid heavy translate.ts on first load.
                // Fallback to raw title for non-TR; screens that need richer translations can import lazily.
                return c.title;
            };

            const intlCatsLocalized = intlCats.map(c => ({ id: c.id, title: resolveTitle(c), imageId: c.imageId ?? 0 }));
            return <ObjectCategoriesMenuScreen
                categoriesOverride={intlCatsLocalized}
                titleOverride={t('categories.objectsIntl.title')}
                onSelectCategory={async (catId) => {
                    ctx.profile.updateActivityAttempt(catId + '_intl');
                    const catInfo = intlCatsLocalized.find(c => c.id === catId);
                    if (catInfo) ctx.activity.setSelectedObjectCategory({ id: catInfo.id, title: catInfo.title });
                    setPreviousScreen(ScreenState.ObjectCategoriesIntlMenu);
                    setScreenState(ScreenState.Loading);
                    ctx.activity.setActivityType(ActivityType.ObjectRecognition);
                    const { createObjectChoiceRounds } = await import('../../services/contentService.ts');
                    const data = await createObjectChoiceRounds(catId, 20); // Gökhan Hoca: karışık 20 soru
                    if (data.length > 0) {
                        ctx.activity.setActivityData(data);
                        ctx.activity.setCurrentIndex(0);
                        ctx.activity.setScore(0);
                        setScreenState(ScreenState.Playing);
                    } else {
                        ctx.toast.showToast(t('categories.objectsIntl.noCuratedSet', 'No curated set for this category yet.'));
                        setScreenState(ScreenState.ObjectCategoriesIntlMenu);
                    }
                }}
                onBack={handleGoToMenu}
                activityStats={ctx.profile.activityStats}
                theme={ctx.settings.theme}
                enabledActivities={ctx.profile.enabledActivitiesSet}
                onAddCategoryToPrintPool={(catId, color) => {
                    if (!ctx.settings.isPremium) { ctx.toast.showPremiumToast(); return; }
                    ctx.print.setCategoryForPrintSelection({ id: String(catId), title: String(intlCatsLocalized.find(c => c.id === String(catId))?.title || ''), color: String(color) });
                    setPreviousScreen(screenState);
                    setScreenState(ScreenState.PrintSelectionDetail);
                }}
                isPremium={ctx.settings.isPremium}
                key={ctx.settings.language}
            />
        }

        case ScreenState.ConceptActivitiesMenu: return <ConceptActivitiesMenuScreen onSelectActivity={async (act) => {
            setBeceriDonus(false);
            await kavramAc(act, ScreenState.ConceptActivitiesMenu);
        }} onBack={handleGoToMenu} activeCategory={ctx.navigation.activeConceptTab} onSelectCategory={ctx.navigation.setActiveConceptTab} activityStats={ctx.profile.activityStats} theme={ctx.settings.theme} enabledActivities={ctx.profile.enabledActivitiesSet} />;

        case ScreenState.ProgramIntro: { const programEkrani = yeniProgram ? <ProgramEkrani
            profilId={ctx.profile.activeProfile?.id}
            stats={ctx.profile.activityStats}
            parentOverrides={ctx.profile.parentOverrides}
            onErtele={(id) => ctx.profile.handleErtele(id)}
            onErteleKaldir={(id) => ctx.profile.handleErteleKaldir(id)}
            onKagitlar={kagitlaraGit}
            onBack={() => setScreenState(ScreenState.MainMenu)}
            onStart={async (kuyruk) => {
                setBeceriDonus(false);
                setScreenState(ScreenState.Loading);
                const started = await ctx.activity.handleStartProgramQueue(kuyruk);
                setScreenState(started ? ScreenState.Playing : ScreenState.ProgramIntro);
            }}
            onOdul={(oyun) => {
                const hedef = MINI_GAME_SCREENS[oyun];
                if (hedef === undefined) return;
                setBeceriDonus(false);
                setOdulDonus(true);
                setScreenState(hedef);
            }}
        /> : <ProgramModeIntroScreen
            onBack={() => setScreenState(ScreenState.MainMenu)}
            onStartProgramMode={async () => {
                setBeceriDonus(false);
                setScreenState(ScreenState.Loading);
                const started = await ctx.activity.handleStartProgramMode();
                if (started) setScreenState(ScreenState.Playing);
                else setScreenState(ScreenState.ProgramIntro);
            }}
            onStartReinforcementMode={async () => {
                setBeceriDonus(false);
                setScreenState(ScreenState.Loading);
                const started = await ctx.activity.handleStartReinforcementMode?.();
                if (started) setScreenState(ScreenState.Playing);
                else setScreenState(ScreenState.ProgramIntro);
            }}
            theme={ctx.settings.theme}
            setActivityStats={ctx.profile.setActivityStats}
            activityStats={ctx.profile.activityStats}
            masteredObjectCategories={new Set()}
            profileId={ctx.profile.activeProfile?.id || undefined}
            lastSessionDate={window.localStorage.getItem(`lastProgramSession_${ctx.profile.activeProfile?.id}`) || undefined}
            isPremium={ctx.settings.isPremium}
            parentOverrides={ctx.profile.parentOverrides}
            onErtele={(id) => ctx.profile.handleErtele(id)}
            onErteleKaldir={(id) => ctx.profile.handleErteleKaldir(id)}
            onKagitlar={kagitlaraGit}
        />;
        // Sürüm seçici: ekranın üstünde ince şerit (alttaki sabit düğmelerin üstüne binmesin)
        return <div className="flex h-full w-full flex-col">
            <div className="flex shrink-0 items-center justify-center gap-2 bg-white/90 px-3 py-1.5 shadow-sm">
                <span className="text-xs font-bold text-slate-500">Program türü:</span>
                <div className="flex gap-1 rounded-full bg-slate-100 p-0.5">
                    <button onClick={() => programSurumuSec(false)} className={`rounded-full px-3 py-1 text-xs font-black ${!yeniProgram ? 'bg-emerald-500 text-white shadow' : 'text-slate-500'}`}>Üniteli (eski)</button>
                    <button onClick={() => programSurumuSec(true)} className={`rounded-full px-3 py-1 text-xs font-black ${yeniProgram ? 'bg-emerald-500 text-white shadow' : 'text-slate-500'}`}>Beceri kulvarlı (yeni)</button>
                </div>
            </div>
            <div className="relative min-h-0 flex-1 overflow-y-auto">{programEkrani}</div>
        </div>; }

        case ScreenState.Playing: return renderPlayingScreen();

        case ScreenState.Finished: return <CompletionScreen score={ctx.activity.score} total={ctx.activity.activityData.length} onGoToMenu={handleGoToMenu} onRestart={ctx.activity.handleRestartActivity} onGoBack={() => {
            if (ctx.activity.isRandomMode) {
                handleGoToMenu();
                return;
            }
            const { backScreen } = getActivityUiConfigLocal(ctx.activity.activityType);
            const resolvedBack = ctx.activity.activityType === ActivityType.ObjectRecognition && (ctx.previousScreen === ScreenState.ObjectCategoriesIntlMenu || ctx.previousScreen === ScreenState.KelimeOgren)
                ? ctx.previousScreen
                : backScreen;
            if (MENU_EKRANLARI.includes(resolvedBack)) geriDon(resolvedBack);
            else setScreenState(resolvedBack);
        }} activityType={ctx.activity.activityType} />;

        // Other Screens
        case ScreenState.Settings: return <SettingsScreen onBack={() => setScreenState(ScreenState.MainMenu)} isMuted={ctx.settings.isMuted} onToggleMute={ctx.settings.handleToggleMute} isAutoSpeakEnabled={ctx.settings.isAutoSpeakEnabled} onToggleAutoSpeak={ctx.settings.handleToggleAutoSpeak} isBanButtonEnabled={ctx.settings.isBanButtonEnabled} onToggleBanButton={ctx.settings.handleToggleBanButton} isFastTransitionEnabled={ctx.settings.isFastTransitionEnabled} onToggleFastTransition={ctx.settings.handleToggleFastTransition} isUnderwaterMusicEnabled={ctx.settings.isUnderwaterMusicEnabled} onToggleUnderwaterMusic={ctx.settings.handleToggleUnderwaterMusic} isSpamGuardEnabled={ctx.settings.isSpamGuardEnabled} onToggleSpamGuard={ctx.settings.handleToggleSpamGuard} spamGuardRoundThreshold={ctx.settings.spamGuardRoundThreshold} onChangeSpamGuardThreshold={ctx.settings.onChangeSpamGuardThreshold} isRealisticImagesEnabled={ctx.settings.isRealisticImagesEnabled} onToggleRealisticImages={ctx.settings.handleToggleRealisticImages} isBasaraHighlightEnabled={ctx.settings.isBasaraHighlightEnabled} onToggleBasaraHighlight={ctx.settings.handleToggleBasaraHighlight}
            onSelectPrivacyPolicy={() => setScreenState(ScreenState.PrivacyPolicy)} onManageBannedImages={() => setScreenState(ScreenState.BannedImages)} isPremium={ctx.settings.isPremium} hasPurchasedPremium={ctx.settings.hasPurchasedPremium} onPurchaseMonthly={async () => {
                const success = await ctx.settings.handlePurchaseMonthly();
                if (success) setScreenState(ScreenState.Settings);
            }} onPurchaseLifetime={async () => {
                const success = await ctx.settings.handlePurchaseLifetime();
                if (success) setScreenState(ScreenState.Settings);
            }} onResetProgress={ctx.profile.handleResetProgress} theme={ctx.settings.theme} onChangeTheme={ctx.settings.onChangeTheme} activeProfile={ctx.profile.activeProfile!} onManageProfiles={() => setScreenState(ScreenState.ProfileSelection)} onManageActivities={(cat) => {
                const lang = getCurrentLanguage();
                if (cat === ActivityCategory.LetterSound && lang !== 'tr') {
                    ctx.toast.showToast(t('settings.languageNote', 'Letter activities are currently Turkish-only.'), 'info');
                    return;
                }
                ctx.setCategoryToManage(cat);
                setScreenState(ScreenState.ActivityManagement);
            }} showPremiumToast={ctx.toast.showPremiumToast} onSelectAchievements={() => { profilSekmesiIste('gelisim'); setProfilDonus(false); setScreenState(ScreenState.OgrenciProfili); }}
            onRestorePurchases={async () => {
                // Pass all profile IDs for migration attempt
                const profileIds = ctx.profile.profiles.map(p => p.id);
                return await ctx.settings.handleRestorePurchases(profileIds);
            }}
            parentOverrides={ctx.profile.parentOverrides}
            onAddParentOverride={(activityId: string, durationHours: number, reason?: string, ignoreForProgress?: boolean) => ctx.profile.handleAddParentOverride(activityId, durationHours, reason, ctx.settings.isPremium, !!ignoreForProgress)}
            onRemoveParentOverride={ctx.profile.handleRemoveParentOverride}
        />;

        case ScreenState.PrivacyPolicy: return <PrivacyPolicyScreen onBack={() => setScreenState(ScreenState.Settings)} />;

        case ScreenState.Achievements: return <AchievementsScreen activityStats={ctx.profile.activityStats} onSelectParentReport={() => setScreenState(ScreenState.ParentReport)} onBack={() => setScreenState(profilDonus ? ScreenState.OgrenciProfili : ScreenState.MainMenu)} isPremium={ctx.settings.isPremium} />;
        case ScreenState.BannedImages: return <BannedImagesScreen bannedImageIds={ctx.settings.bannedImageIds} onUnbanImage={ctx.settings.handleUnbanImage} onBack={() => setScreenState(ScreenState.Settings)} />;
        case ScreenState.ParentReport: return <ParentReportScreen activityStats={ctx.profile.activityStats} onBack={() => setScreenState(profilDonus ? ScreenState.OgrenciProfili : ScreenState.MainMenu)} />;
        case ScreenState.ParentTips: return <AileKosesi onBack={() => setScreenState(ScreenState.MainMenu)} />; // eski İpuçları Aile Köşesi'nin içinden açılır
        case ScreenState.ActivityManagement: return <ActivityManagementScreen onBack={() => setScreenState(ScreenState.Settings)} category={ctx.categoryToManage!} enabledActivities={ctx.profile.enabledActivitiesSet} onToggleActivity={ctx.profile.handleToggleActivityEnabled} onToggleCategory={ctx.profile.handleToggleCategoryEnabled} isPremium={ctx.settings.isPremium} showPremiumToast={ctx.toast.showPremiumToast} />;

        // Communication Flow
        // İfade Tahtası: kategoriler, alt kategoriler ve kartlar tek ekranda (eski 3 basamaklı akış yerine)
        case ScreenState.CommunicationMenu: return <IfadeTahtasi
            categories={ctx.communication.communicationCategories}
            sentence={ctx.communication.sentence}
            onCardClick={ctx.communication.handleCardClick}
            onSpeakSentence={ctx.communication.handleSpeakSentence}
            onClearSentence={ctx.communication.handleClearSentence}
            onRemoveLast={ctx.communication.handleRemoveLast}
            onBack={handleGoToMenu}
            isPremium={ctx.settings.isPremium}
            printPool={ctx.print.printPool}
            onTogglePrintPool={ctx.print.handleTogglePrintPool}
            profilId={ctx.profile.activeProfile?.id}
        />;

        // Print Flow
        case ScreenState.PrintPool: return <PrintPoolScreen
            pool={ctx.print.printPool}
            onBack={() => setScreenState(ctx.previousScreen)}
            onTogglePrintPool={ctx.print.handleTogglePrintPool}
            onClearPrintPool={ctx.print.handleClearPrintPool}
            onPrepareToPrint={(cards) => {
                ctx.print.setCardsToPrint(cards);
                const color = cards[0]?.categoryColor || 'slate';
                ctx.print.setPrintCategoryColor(color);
                setScreenState(ScreenState.PrintPreview);
            }}
        />;
        case ScreenState.PrintPreview: return <PrintPreviewScreen cards={ctx.print.cardsToPrint} categoryColor={ctx.print.printCategoryColor} onBack={() => setScreenState(ScreenState.PrintPool)} />;
        case ScreenState.PrintSelectionDetail: return <PrintSelectionDetailScreen category={ctx.print.categoryForPrintSelection!} onBack={() => setScreenState(ctx.previousScreen)} onConfirmSelection={(cards) => ctx.print.handleUpdatePrintPool(cards, ctx.previousScreen, setScreenState)} bannedImageIds={ctx.settings.bannedImageIds} currentPrintPool={ctx.print.printPool} />;

        // Worksheet Flow
        case ScreenState.WorksheetCenter: return <WorksheetCenterScreen onerilen={onerilenKagitlar} onBack={() => { setOnerilenKagitlar([]); setScreenState(kagitDonus); setKagitDonus(ScreenState.MainMenu); }} />;
        // Mini Games
        case ScreenState.SkillMenu: {
            const beceri = beceriBul(aktifBeceri);
            if (!beceri) return <div className="flex items-center justify-center h-full w-full"><Spinner /></div>;
            return <SkillMenuScreen
                beceri={beceri}
                onBack={() => { setBeceriDonus(false); setScreenState(ScreenState.MainMenu); }}
                onSelect={beceriSec}
                activityStats={ctx.profile.activityStats}
                enabledActivities={ctx.profile.enabledActivitiesSet}
                theme={ctx.settings.theme}
            />;
        }
        case ScreenState.ShapeMatchingGame: return <ShapeMatchingGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.MusicTouchGame: return <MusicTouchGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.SheepShearingGame: return <SheepGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.BubblePopGame: return <BubblePopGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.BusJamGame: return <BusJamGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.PuzzleGame: return <YapbozOyunu onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.RoomCleaningGame: return <OdaToplamaOyunu onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.TrainTrackGame: return <TrenYoluOyunu onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.MazeGame: return <MazeGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.MemoryMatchGame: return <HafizaOyunu onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.LetterBubblesGame: return <LetterBubblesGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.DailyRoutineGame: return <DailyRoutineGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.ConnectDotsGame: return <ConnectDotsGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.CountingGame: return <SaymaOyunu onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.ShadowMatchGame: return <GolgeOyunu onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.SizeOrderingGame: return <BoyutSiralaOyunu onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.NumberSequenceGame: return <SayiSiralaOyunu onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.PlantGrowingGame: return <PlantGrowingGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.ColorSequenceGame: return <ColorSequenceGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.WaitAndPressGame: return <WaitAndPressGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.WhereBelongsGame: return <NereyeAitOyunu onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.SyllableTrainGame: return <SyllableTrainGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;
        case ScreenState.WordBoxGame: return <WordBoxGameScreen onBack={() => geriDon(ScreenState.MainMenu)} />;

        default: return <MainMenuScreen onSelectCategory={() => { }} onStartRandomMode={ctx.activity.handleStartRandomMode} onSelectParentTips={() => setScreenState(ScreenState.ParentTips)} onSelectSettings={() => setScreenState(ScreenState.Settings)} theme={ctx.settings.theme} />;
    }
};





