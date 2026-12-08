import { useCallback, useEffect, useState } from 'react';
import { loadPreferences, savePreferences } from '../lib/storage';
import type { AccessibilityPrefs, SupportedLanguage } from '../types';

const SPEECH_LANG_CODES: Record<SupportedLanguage, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
};

export function useAccessibility() {
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(() => loadPreferences());
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('high-contrast', prefs.highContrast);
    document.documentElement.lang = prefs.language;
  }, [prefs.highContrast, prefs.language]);

  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  const stopSpeaking = useCallback(() => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [speechSupported]);

  const speakText = useCallback(
    (text: string) => {
      if (!speechSupported || !text.trim()) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = SPEECH_LANG_CODES[prefs.language];
      utterance.rate = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [prefs.language, speechSupported]
  );

  const toggleLargeText = useCallback(() => {
    setPrefs((prev) => ({ ...prev, largeText: !prev.largeText }));
  }, []);

  const toggleHighContrast = useCallback(() => {
    setPrefs((prev) => ({ ...prev, highContrast: !prev.highContrast }));
  }, []);

  const setLanguage = useCallback((language: SupportedLanguage) => {
    setPrefs((prev) => ({ ...prev, language }));
  }, []);

  const setHistoryEnabled = useCallback((historyEnabled: boolean) => {
    setPrefs((prev) => ({ ...prev, historyEnabled }));
  }, []);

  return {
    prefs,
    speechSupported,
    isSpeaking,
    speakText,
    stopSpeaking,
    toggleLargeText,
    toggleHighContrast,
    setLanguage,
    setHistoryEnabled,
  };
}
