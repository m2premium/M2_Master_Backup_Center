// src/services/m2LanguageService.ts
// Bilingual English / Hausa Global Language Engine (m2LanguageService)

export type M2AppLanguage = 'en' | 'ha';

const STORAGE_KEY = 'm2_app_language';

const TRANSLATIONS: Record<M2AppLanguage, Record<string, string>> = {
  en: {
    'nav.openClose': 'Open / Close Navigation Bar',
    'nav.toggleLabel': 'Toggle Navigation Bar',
    'header.fullscreen': 'Fullscreen View',
    'header.exitFullscreen': 'Exit Fullscreen',
    'header.optimize': 'Run AI Full Optimization',
    'header.notifications': 'System Notifications',
    'header.noNotifications': 'No recent system notifications',
    'header.markAllRead': 'Mark all as read',
    'header.securityCenter': 'Open Security Center',
    'header.exitApp': 'Exit Application',
    'header.languageSwitchTitle': 'Switch Language (English / Hausa)',
    'pwa.installApp': 'Install App',
    'pwa.installShort': 'Install',
    'pwa.installIos': 'Install on iOS',
    'pwa.iosTitle': 'Install M2 Master on iPhone / iPad',
    'pwa.iosStep1': '1. Tap the Share button in Safari toolbar.',
    'pwa.iosStep2': '2. Scroll down and tap Add to Home Screen.',
    'pwa.close': 'Close',
    'installCenter.title': 'INSTALL YOUR APP',
    'installCenter.description': 'Choose your device platform to install or download this application.',
    'installCenter.detected': 'Detected Device',
    'installCenter.android': 'Android',
    'installCenter.ios': 'iPhone / iPad',
    'installCenter.desktop': 'Computer',
    'installCenter.currentVersion': 'Current Version',
    'installCenter.latestVersion': 'Latest Version',
    'installCenter.releaseNotes': 'Release Notes',
    'installCenter.updateCenter': 'Update Center',
    'installCenter.checkUpdates': 'Check for Updates',
    'installCenter.checking': 'Checking...',
    'installCenter.updateNow': 'UPDATE NOW',
    'installCenter.updating': 'Updating...',
    'installCenter.reloadNow': 'Reload to Finish',
    'installCenter.remindLater': 'Remind Me Later',
    'installCenter.notConfigured': 'Not Configured',
    'installCenter.verified': 'Integrity Verified',
    'installCenter.installNow': 'Install App Now',
    'installCenter.installedLabel': 'Installed',
    'installCenter.upToDateLabel': 'Up to date',
    'installCenter.updateAvailableLabel': 'Update Available',
    'installCenter.missingRequirements': 'Missing build requirements:',
    'offline.banner': 'Offline Mode — Cached data is active.',
    'online.restored': 'Connection restored — Sync ready.',
    'dash.title': 'M2 GLOBAL DASHBOARD',
    'dash.overview': 'Dashboard Overview',
    'dash.allModules': 'All Real Modules',
    'dash.activeOps': 'Active Operations',
    'dash.errorsWarnings': 'Errors & Warnings',
    'dash.lifecycle': 'Lifecycle & Recovery',
    'dash.versionHistory': 'Version History',
    'dash.auditLedger': 'Audit Ledger',
    'dash.platformStatus': 'PLATFORM STATUS',
    'dash.online': 'ONLINE',
    'dash.askAlphaPlaceholder': 'Ask Alpha in Hausa or English...',
    'dash.askBtn': 'Ask',
    'dash.alphaModule': 'Alpha Module',
    'export.button': 'Export Report',
    'export.csv': 'Export Excel (CSV)',
    'export.json': 'Export Data (JSON)',
    'export.pdf': 'Print / Save PDF',
    'export.doneCsv': 'Report exported as Excel-compatible CSV.',
    'export.doneJson': 'Structured report exported as JSON.',
    'export.donePdf': 'Printable PDF report prepared.',
  },
  ha: {
    'nav.openClose': 'Bude / Rufe Menu na Gefe',
    'nav.toggleLabel': 'Sauya Menu na Gefe',
    'header.fullscreen': 'Cikakken Sikirin',
    'header.exitFullscreen': 'Fita Cikakken Sikirin',
    'header.optimize': 'Gudanar da AI Ingantawa',
    'header.notifications': 'Sanarwar Tsari',
    'header.noNotifications': 'Babu sabuwar sanarwa a yanzu',
    'header.markAllRead': 'Alama duk an karanta',
    'header.securityCenter': 'Bude Cibiyar Tsaro',
    'header.exitApp': 'Fita Daga App',
    'header.languageSwitchTitle': 'Sauya Harshe (Hausa / Turanci)',
    'pwa.installApp': 'Saka App a Waya',
    'pwa.installShort': 'Install',
    'pwa.installIos': 'Saka a iPhone',
    'pwa.iosTitle': 'Yadda Zaka Saka M2 Master a iPhone / iPad',
    'pwa.iosStep1': '1. Danna maballin Share a kasan Safari.',
    'pwa.iosStep2': '2. Gungura kasa ka danna Add to Home Screen.',
    'pwa.close': 'Rufe',
    'installCenter.title': 'SAKA APP DINKA',
    'installCenter.description': 'Zabi nau’in na’urarka don saka ko sauke wannan manhaja.',
    'installCenter.detected': 'Na’urar da aka gano',
    'installCenter.android': 'Android',
    'installCenter.ios': 'iPhone / iPad',
    'installCenter.desktop': 'Kwamfuta',
    'installCenter.currentVersion': 'Tsohon Sigar',
    'installCenter.latestVersion': 'Sabon Sigar',
    'installCenter.releaseNotes': 'Bayanan Sabuntawa',
    'installCenter.updateCenter': 'Cibiyar Sabuntawa',
    'installCenter.checkUpdates': 'Duba Sabuntawa',
    'installCenter.checking': 'Ana dubawa...',
    'installCenter.updateNow': 'SABUNTA YANZU',
    'installCenter.updating': 'Ana sabuntawa...',
    'installCenter.reloadNow': 'Sake Loda Shafi',
    'installCenter.remindLater': 'Tunatar da Ni Anjima',
    'installCenter.notConfigured': 'Ba a Saita Ba',
    'installCenter.verified': 'An Tabbatar da Inganci',
    'installCenter.installNow': 'Saka App Yanzu',
    'installCenter.installedLabel': 'An Saka',
    'installCenter.upToDateLabel': 'Sabuwar Sifa ce',
    'installCenter.updateAvailableLabel': 'Akwai Sabuntawa',
    'installCenter.missingRequirements': 'Abubuwan da ake bukata kafin ginawa:',
    'offline.banner': 'Yanayin Offline — Ana amfani da bayanan da aka adana.',
    'online.restored': 'Internet ya dawo — An shirya daidaitawa.',
    'dash.title': 'BABBAN ALLON M2 GLOBAL',
    'dash.overview': 'Takaitaccen Bayani',
    'dash.allModules': 'Dukkan Modules',
    'dash.activeOps': 'Ayyukan Yanzu',
    'dash.errorsWarnings': 'Kura-kurai & Gargadi',
    'dash.lifecycle': 'Tsari & Farfadowa',
    'dash.versionHistory': 'Tarihin Sabuntawa',
    'dash.auditLedger': 'Littafin Bincike',
    'dash.platformStatus': 'YANAYIN TSARI',
    'dash.online': 'YANA AIKI',
    'dash.askAlphaPlaceholder': 'Tambayi Alpha da Hausa ko Turanci...',
    'dash.askBtn': 'Tambaya',
    'dash.alphaModule': 'Sashen Alpha',
    'export.button': 'Fitar da Rahoto',
    'export.csv': 'Sauke Excel (CSV)',
    'export.json': 'Sauke Bayanai (JSON)',
    'export.pdf': 'Buga / Ajiye PDF',
    'export.doneCsv': 'An sauke rahoton Excel (CSV) lafiya.',
    'export.doneJson': 'An sauke bayanan rahoton JSON lafiya.',
    'export.donePdf': 'An shirya rahoton PDF don bugawa ko ajiyewa.',
  },
};

class M2LanguageService {
  private language: M2AppLanguage = 'en';
  private listeners = new Set<() => void>();

  constructor() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === 'en' || stored === 'ha') {
          this.language = stored;
        }
      }
    } catch {
      this.language = 'en';
    }
  }

  getLanguage(): M2AppLanguage {
    return this.language;
  }

  setLanguage(lang: M2AppLanguage): void {
    if (this.language === lang) return;
    this.language = lang;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, lang);
      }
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('lang', lang);
      }
    } catch {}
    this.listeners.forEach((cb) => cb());
  }

  toggleLanguage(): M2AppLanguage {
    const next: M2AppLanguage = this.language === 'en' ? 'ha' : 'en';
    this.setLanguage(next);
    return next;
  }

  t(key: string): string {
    return TRANSLATIONS[this.language]?.[key] ?? TRANSLATIONS.en[key] ?? key;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const m2LanguageService = new M2LanguageService();
