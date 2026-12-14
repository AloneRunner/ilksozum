
import React, { Suspense, useMemo, useEffect, useState } from 'react';
import ArkaPlanSahnesi, { SAHNELER } from './components/ui/ArkaPlanSahnesi.tsx';
import { applyDocumentLanguage, getCurrentLanguage, t } from './i18n/index.ts';
import { setSpeechLanguage } from './services/speechService.ts';
import { AppContext, IAppContext } from './contexts/AppContext.ts';
import { useAppCore } from './hooks/useAppCore.ts';
import { getScreenBackground } from './themes/themeManager.ts';
import { ScreenState, Tab } from './types.ts';

import Spinner from './components/Spinner.tsx';
import { duyusalUygula } from './utils/duyusal.ts';
import { MolaRozeti } from './components/ui/MolaSayaci.tsx';
import { SorunBildir, sorunDugmesiAcik } from './components/ui/SorunBildir.tsx';
import Toast from './components/Toast.tsx';
import { OgretmenKilidiPenceresi } from './ui/OgretmenKilidi.tsx';
import YardimDuzeyi from './ui/YardimDuzeyi.tsx';
import ProgramSuresi from './ui/ProgramSuresi.tsx';
import BottomNavBar from './components/BottomNavBar.tsx';
import { AppRouter } from './components/navigation/AppRouter.tsx';
import BasketIcon from './components/icons/BasketIcon.tsx';
import VideoBackground from './components/VideoBackground.tsx';
import PrivacyConsentModal from './components/PrivacyConsentModal.tsx';

export default function App(): React.ReactNode {
  const appCore = useAppCore();
  const { settings, profile, navigation, print, toast } = appCore;

  const [isLandscape, setIsLandscape] = useState<boolean>(() => window.innerWidth > window.innerHeight);

  useEffect(() => {
    const onResize = () => {
      const landscape = window.innerWidth > window.innerHeight;
      setIsLandscape(landscape);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize as any);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize as any);
    };
  }, []);

  const background = getScreenBackground(settings.theme, isLandscape);
  // Arka plan sahnesi (Orman, Deniz...): Sade arayüzün arkasında kendi zemin rengiyle
  const sahneZemini = settings.sahne !== 'yok' ? SAHNELER.find(z => z.id === settings.sahne)?.zemin : undefined;

  // Privacy consent state
  const [showConsent, setShowConsent] = useState<boolean>(() => {
    try {
      return localStorage.getItem('privacy_consent_v1') !== 'accepted';
    } catch {
      return true;
    }
  });

  // Duyusal hassasiyet öğrenciye göre (efekt sesi, kutlama, az hareket)
  useEffect(() => { duyusalUygula(profile.activeProfile?.duyusal); }, [profile.activeProfile?.duyusal]);

  useEffect(() => {
    // Ensure <html lang> reflects current language
    applyDocumentLanguage();
    // Update speech language
    setSpeechLanguage(getCurrentLanguage());
    // Update document title based on language
    const appName = t('app.name', 'İlk Sözüm: Otizm & Özel Eğitim');
    document.title = appName;
    // Update meta description
    const appDescription = t('app.description', 'Çocuklar için kelimeleri, kavramları ve sesleri öğreten interaktif eğitici kartlar.');
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', appDescription);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = appDescription;
      document.head.appendChild(meta);
    }
  }, [settings.language]);

  // Keep consent shown until accepted; don't show over the policy screen
  useEffect(() => {
    const accepted = (() => {
      try { return localStorage.getItem('privacy_consent_v1') === 'accepted'; } catch { return false; }
    })();
    if (appCore.screenState === ScreenState.PrivacyPolicy) {
      setShowConsent(false);
      return;
    }
    if (!accepted) setShowConsent(true);
  }, [appCore.screenState]);

  const showNavBar = useMemo(() => 
    profile.activeProfile && [ScreenState.MainMenu, ScreenState.Achievements, ScreenState.CommunicationMenu].includes(appCore.screenState)
  , [profile.activeProfile, appCore.screenState]);

  const showPrintPoolButton = useMemo(() =>
    settings.isPremium && [ScreenState.CommunicationMenu, ScreenState.ObjectCategoriesMenu, ScreenState.ObjectCategoriesIntlMenu, ScreenState.PrintSelectionDetail].includes(appCore.screenState)
  , [settings.isPremium, appCore.screenState]);

  return (
    <AppContext.Provider value={appCore as IAppContext}>
      <div className={`relative w-screen h-screen print:h-auto print:overflow-visible transition-colors duration-500 ${sahneZemini || (background.type === 'gradient' ? background.value : '')} flex flex-col print:block`}>
        <ArkaPlanSahnesi sahne={settings.sahne} sakin={appCore.screenState === ScreenState.Playing} />
        {background.type === 'video' && <VideoBackground key={background.value} src={background.value} />}
        <Suspense fallback={<div className="flex items-center justify-center h-full"><Spinner /></div>}>
          <div className={`relative w-full flex-grow min-h-0 overflow-y-auto overflow-x-hidden print:overflow-visible print:h-auto print:block ${!settings.isPremium ? 'pt-16' : ''} ${showNavBar ? 'pb-20 landscape:pb-0 landscape:pl-20' : ''}`}>
             <AppRouter />
          </div>
          {showNavBar && (
            <BottomNavBar 
              activeTab={navigation.activeTab} 
              onSelectTab={(tab: Tab) => navigation.setActiveTab(tab)}
              onSelectSettings={() => appCore.setScreenState(ScreenState.Settings)}
              isPremium={settings.isPremium}
              themeKey={settings.theme}
            />
          )}
        </Suspense>
        {showPrintPoolButton && (
          <button
              onClick={() => {
                  appCore.setPreviousScreen(appCore.screenState);
                  appCore.setScreenState(ScreenState.PrintPool);
              }}
              className="fixed bottom-24 right-4 landscape:bottom-4 landscape:right-auto landscape:left-24 z-40 w-16 h-16 bg-sky-500 text-white rounded-full shadow-lg flex items-center justify-center transform hover:scale-110 transition-transform"
              aria-label={`Yazdırma sepetini görüntüle (${print.printPool.length} kart)`}
          >
              <BasketIcon className="w-8 h-8"/>
              {print.printPool.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-xs font-bold border-2 border-white">
                      {print.printPool.length}
                  </span>
              )}
          </button>
        )}
        {toast.toast && <Toast message={toast.toast.message} type={toast.toast.type} />}
        <OgretmenKilidiPenceresi />
        <YardimDuzeyi />
        <ProgramSuresi />
        <MolaRozeti />
        {/* Sorun bildir: etkinlik ekranlarında (menü, ayar, rapor ekranlarında değil); Ayarlar'dan kapatılabilir.
            SoundImitationMenu adı "Menu" olsa da Ses Taklit Kartları / Şarkılar etkinliğinin kendisi (Kaan 2026-12-14) */}
        {sorunDugmesiAcik() && (appCore.screenState === ScreenState.SoundImitationMenu || !/Menu|Selection|Settings|PrivacyPolicy|Achievements|BannedImages|Parent|ActivityManagement|Print|ProgramIntro|WorksheetCenter|Loading/.test(ScreenState[appCore.screenState] ?? '')) && <SorunBildir ekranAdi={ScreenState[appCore.screenState] ?? ''} />}
        {showConsent && (
          <PrivacyConsentModal
            onAccept={() => {
              try { localStorage.setItem('privacy_consent_v1', 'accepted'); } catch {}
              setShowConsent(false);
            }}
            onViewPolicy={() => {
              appCore.setPreviousScreen(appCore.screenState);
              appCore.setScreenState(ScreenState.PrivacyPolicy);
            }}
          />
        )}
      </div>
    </AppContext.Provider>
  );
}
