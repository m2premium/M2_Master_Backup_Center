import { useEffect, useState } from 'react';
import { M2AppLanguage, m2LanguageService } from '../services/m2LanguageService';

export function useM2Language() {
  const [language, setLanguageState] = useState<M2AppLanguage>(() =>
    m2LanguageService.getLanguage()
  );

  useEffect(() => {
    const unsubscribe = m2LanguageService.subscribe(() => {
      setLanguageState(m2LanguageService.getLanguage());
    });
    return unsubscribe;
  }, []);

  return {
    language,
    setLanguage: (lang: M2AppLanguage) => m2LanguageService.setLanguage(lang),
    toggleLanguage: () => m2LanguageService.toggleLanguage(),
    t: (key: string) => m2LanguageService.t(key),
  };
}
