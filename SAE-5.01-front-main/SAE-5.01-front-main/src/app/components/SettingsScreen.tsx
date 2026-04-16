import {
  ChevronLeft,
  Bell,
  Globe,
  Type,
  Moon,
  Volume2,
  Vibrate,
  MapPin,
  Accessibility,
  RotateCcw,
} from "lucide-react";

import { Switch } from "./ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

import {
  useAppSettings,
  type LanguageOption,
  type TextSizeOption,
} from "../lib/settings";

interface SettingsScreenProps {
  onBack: () => void;
}

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const { settings, updateSettings, resetSettings } = useAppSettings();

  const textSizeOptions: TextSizeOption[] = ["Normale", "Grande", "Très grande"];

  const languageOptions: LanguageOption[] = [
    "Français",
    "English",
    "العربية",
    "Español",
  ];

  return (
    <div className="min-h-screen pb-6">
      {/* Header */}
      <header className="bg-gradient-to-br from-[#059669] to-[#10b981] text-white px-6 pt-6 pb-6 rounded-b-3xl shadow-md mb-6">
        <div className="flex items-center gap-4 mb-2">
          <button
            onClick={onBack}
            className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm hover:bg-white/30 transition-colors"
            aria-label="Retour"
            type="button"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="flex-1">Paramètres</h1>
        </div>
        <p className="text-sm opacity-90 ml-16">Personnalisez votre expérience</p>
      </header>

      <main className="px-6 space-y-6">
        {/* Notifications */}
        <section>
          <h2 className="mb-4">Notifications</h2>
          <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
            <div className="px-4 py-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                <Bell className="w-5 h-5 text-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="mb-0.5">Activer les notifications</h4>
                <p className="text-xs text-muted-foreground">
                  Recevoir les alertes importantes
                </p>
              </div>
              <Switch
                checked={settings.notificationsEnabled}
                onCheckedChange={(v) =>
                  updateSettings({ notificationsEnabled: v })
                }
                aria-label={`Notifications: ${
                  settings.notificationsEnabled ? "activées" : "désactivées"
                }`}
              />
            </div>

            <div className="px-4 py-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                <Vibrate className="w-5 h-5 text-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="mb-0.5">Vibrations</h4>
                <p className="text-xs text-muted-foreground">
                  Vibrer pour les notifications
                </p>
              </div>
              <Switch
                checked={settings.vibrationsEnabled}
                onCheckedChange={(v) => updateSettings({ vibrationsEnabled: v })}
                disabled={!settings.notificationsEnabled}
                aria-label={`Vibrations: ${
                  settings.vibrationsEnabled ? "activées" : "désactivées"
                }`}
              />
            </div>

            <div className="px-4 py-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                <Volume2 className="w-5 h-5 text-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="mb-0.5">Sons</h4>
                <p className="text-xs text-muted-foreground">Alertes sonores</p>
              </div>
              <Switch
                checked={settings.soundsEnabled}
                onCheckedChange={(v) => updateSettings({ soundsEnabled: v })}
                disabled={!settings.notificationsEnabled}
                aria-label={`Sons: ${
                  settings.soundsEnabled ? "activés" : "désactivés"
                }`}
              />
            </div>
          </div>
        </section>

        {/* Display */}
        <section>
          <h2 className="mb-4">Affichage</h2>
          <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
            <div className="px-4 py-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                <Type className="w-5 h-5 text-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="mb-0.5">Taille du texte</h4>
                <p className="text-xs text-muted-foreground">
                  Ajuster la lisibilité
                </p>
              </div>
              <div className="w-36">
                <Select
                  value={settings.textSize}
                  onValueChange={(v) =>
                    updateSettings({ textSize: v as TextSizeOption })
                  }
                >
                  <SelectTrigger size="sm" aria-label="Taille du texte">
                    <SelectValue placeholder="Choisir" />
                  </SelectTrigger>
                  <SelectContent>
                    {textSizeOptions.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="px-4 py-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                <Moon className="w-5 h-5 text-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="mb-0.5">Mode sombre</h4>
                <p className="text-xs text-muted-foreground">
                  Économiser la batterie
                </p>
              </div>
              <Switch
                checked={settings.darkMode}
                onCheckedChange={(v) => updateSettings({ darkMode: v })}
                aria-label={`Mode sombre: ${
                  settings.darkMode ? "activé" : "désactivé"
                }`}
              />
            </div>

            <div className="px-4 py-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                <Accessibility className="w-5 h-5 text-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="mb-0.5">Mode haute accessibilité</h4>
                <p className="text-xs text-muted-foreground">
                  Contrastes élevés
                </p>
              </div>
              <Switch
                checked={settings.highAccessibility}
                onCheckedChange={(v) => updateSettings({ highAccessibility: v })}
                aria-label={`Haute accessibilité: ${
                  settings.highAccessibility ? "activée" : "désactivée"
                }`}
              />
            </div>
          </div>
        </section>

        {/* Location */}
        <section>
          <h2 className="mb-4">Localisation</h2>
          <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
            <div className="px-4 py-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="mb-0.5">Géolocalisation</h4>
                <p className="text-xs text-muted-foreground">
                  Trouver les services à proximité
                </p>
              </div>
              <Switch
                checked={settings.geolocationEnabled}
                onCheckedChange={(v) =>
                  updateSettings({ geolocationEnabled: v })
                }
                aria-label={`Géolocalisation: ${
                  settings.geolocationEnabled ? "activée" : "désactivée"
                }`}
              />
            </div>
          </div>
        </section>

        {/* Language */}
        <section>
          <h2 className="mb-4">Langue</h2>
          <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
            <div className="px-4 py-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                <Globe className="w-5 h-5 text-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="mb-0.5">Langue de l'application</h4>
                <p className="text-xs text-muted-foreground">Changer la langue</p>
              </div>
              <div className="w-36">
                <Select
                  value={settings.language}
                  onValueChange={(v) =>
                    updateSettings({ language: v as LanguageOption })
                  }
                >
                  <SelectTrigger size="sm" aria-label="Langue de l'application">
                    <SelectValue placeholder="Choisir" />
                  </SelectTrigger>
                  <SelectContent>
                    {languageOptions.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </section>

        {/* Reset Button */}
        <section>
          <button
            type="button"
            onClick={resetSettings}
            className="w-full bg-card border border-border rounded-2xl px-4 py-4 flex items-center justify-center gap-2 hover:bg-muted/50 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Réinitialiser les paramètres</span>
          </button>
        </section>

        {/* Info */}
        <div className="bg-[#dbeafe] border-2 border-[#3b82f6]/20 rounded-2xl p-4">
          <p className="text-sm text-[#1e40af]">
            💡 Les paramètres sont enregistrés automatiquement (localement) et
            restent actifs pendant toute la navigation.
          </p>
        </div>
      </main>
    </div>
  );
}
