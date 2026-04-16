import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type TextSizeOption = "Normale" | "Grande" | "Très grande";
export type LanguageOption = "Français" | "English" | "العربية" | "Español";

export type AppSettings = {
  // Notifications
  notificationsEnabled: boolean;
  vibrationsEnabled: boolean;
  soundsEnabled: boolean;

  // UI
  textSize: TextSizeOption;
  darkMode: boolean;
  highAccessibility: boolean;

  // Location
  geolocationEnabled: boolean;

  // Language
  language: LanguageOption;
};

export const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  vibrationsEnabled: true,
  soundsEnabled: false,
  textSize: "Grande",
  darkMode: false,
  highAccessibility: true,
  geolocationEnabled: true,
  language: "Français",
};

const STORAGE_KEY = "solidariteProximite.settings.v1";

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function normalizeSettings(input: Partial<AppSettings> | null): AppSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...(input ?? {}),
  };
}

function fontSizeForOption(option: TextSizeOption): string {
  switch (option) {
    case "Normale":
      return "16px";
    case "Très grande":
      return "20px";
    case "Grande":
    default:
      return "18px";
  }
}

function applySettingsToDom(settings: AppSettings) {
  const root = document.documentElement;

  // Dark mode
  root.classList.toggle("dark", settings.darkMode);

  // High contrast / accessibility
  root.classList.toggle("high-contrast", settings.highAccessibility);

  // Font size
  root.style.setProperty("--font-size", fontSizeForOption(settings.textSize));
}

type SettingsContextValue = {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const stored = safeParse<Partial<AppSettings>>(
      localStorage.getItem(STORAGE_KEY),
    );
    return normalizeSettings(stored);
  });

  // Persist + apply
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    applySettingsToDom(settings);
  }, [settings]);

  // Ensure DOM is in sync on first mount
  useEffect(() => {
    applySettingsToDom(settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => normalizeSettings({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const value = useMemo(
    () => ({ settings, updateSettings, resetSettings }),
    [settings, updateSettings, resetSettings],
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useAppSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useAppSettings must be used within <SettingsProvider>");
  }
  return ctx;
}
