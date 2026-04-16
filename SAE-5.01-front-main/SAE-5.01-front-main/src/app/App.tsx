import { useEffect, useRef, useState } from "react";
import { BottomNav } from "./components/BottomNav";
import { HomeScreen } from "./components/HomeScreen";
import { MapScreen } from "./components/MapScreen";
import { HelpScreen } from "./components/HelpScreen";
import { ProfileScreen } from "./components/ProfileScreen";
import { NotificationsScreen } from "./components/NotificationsScreen";
import { SettingsScreen } from "./components/SettingsScreen";
import { FavoritesScreen } from "./components/FavoritesScreen";
import { HelpSupportScreen } from "./components/HelpSupportScreen";
import { PrivacyScreen } from "./components/PrivacyScreen";
import { DonationScreen } from "./components/DonationScreen";
import { VolunteerScreen } from "./components/VolunteerScreen";
import { LoginScreen } from "./components/LoginScreen";
import { RegisterScreen } from "./components/RegisterScreen";
import { AvailableMissionsScreen } from "./components/AvailableMissionsScreen";
// 👇 Import du nouveau composant
import { AssociationsListScreen } from "./components/AssociationsListScreen";

import { getCurrentUser } from "./lib/auth";
import { SettingsProvider } from "./lib/settings";

import type { Screen } from "./types/navigation";

import "leaflet/dist/leaflet.css";

export default function App() {
  // Note: Si vous utilisez TypeScript de manière stricte, pensez à ajouter
  // "associations-list" dans votre type Screen (fichier types/navigation.ts)
  const [currentScreen, setCurrentScreen] = useState<Screen>("login");

  /**
   * Petit historique pour gérer des boutons "Retour" cohérents.
   * (On reste volontairement simple : pas de react-router.)
   */
  const historyRef = useRef<Screen[]>([]);

  // ✅ Si un utilisateur est déjà en session, on démarre sur l'accueil
  useEffect(() => {
    try {
      const user = getCurrentUser();
      if (user?.id) {
        setCurrentScreen("home");
      }
    } catch {
      // ignore
    }
  }, []);

  const [mapInitialFilter, setMapInitialFilter] = useState<string | null>(null);
  const [mapInitialSelectedId, setMapInitialSelectedId] = useState<number | null>(null);

  const handleNavigate = (screen: string) => {
    const next = screen as Screen;
    historyRef.current.push(currentScreen);
    setCurrentScreen(next);
  };

  const handleGoToMap = (filter: string | null = null, selectedId: number | null = null) => {
    setMapInitialFilter(filter);
    setMapInitialSelectedId(selectedId);
    historyRef.current.push(currentScreen);
    setCurrentScreen("map");
  };

  const handleBack = (fallback: Screen) => {
    const prev = historyRef.current.pop();
    setMapInitialSelectedId(null);
    setMapInitialFilter(null);
    setCurrentScreen(prev ?? fallback);
  };

  const handleTabChange = (screen: Screen) => {
    if (screen === currentScreen) return;
    historyRef.current.push(currentScreen);
    if (screen !== "map") {
      setMapInitialSelectedId(null);
      setMapInitialFilter(null);
    }
    setCurrentScreen(screen);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case "home":
        return <HomeScreen onGoToMap={handleGoToMap} />;

      case "map":
        return <MapScreen initialFilter={mapInitialFilter} initialSelectedId={mapInitialSelectedId} />;

      case "help":
        return <HelpScreen onNavigate={handleNavigate} />;

      // 👇 Nouveau cas pour la liste complète des associations
      case "associations-list":
        return <AssociationsListScreen onBack={() => handleBack("help")} />;

      case "profile":
        return <ProfileScreen onNavigate={handleNavigate} />;

      case "notifications":
        return <NotificationsScreen />;

      case "settings":
        return <SettingsScreen onBack={() => handleBack("profile")} />;

      case "favorites":
        return <FavoritesScreen onBack={() => handleBack("profile")} />;

      case "help-support":
        return <HelpSupportScreen onBack={() => handleBack("profile")} />;

      case "privacy":
        return <PrivacyScreen onBack={() => handleBack("profile")} />;

      case "donation":
        return <DonationScreen onBack={() => handleBack("help")} />;

      case "volunteer":
        return <VolunteerScreen onBack={() => handleBack("help")} />;
        
      case "available-missions":
        return <AvailableMissionsScreen onBack={() => handleBack("help")} />;

      case "login":
        return (
          <LoginScreen
            onNavigate={handleNavigate}
            onLogin={() => {
              historyRef.current = [];
              setCurrentScreen("home");
            }}
          />
        );

      case "register":
        return (
          <RegisterScreen
            onNavigate={handleNavigate}
            onRegister={() => {
              historyRef.current = [];
              setCurrentScreen("home");
            }}
          />
        );

      default:
        return <HomeScreen onGoToMap={handleGoToMap} />;
    }
  };

  return (
    <SettingsProvider>
      <div className="min-h-screen bg-background pb-16">
        <div className="max-w-lg mx-auto min-h-screen">{renderScreen()}</div>

        {currentScreen !== "login" && currentScreen !== "register" && (
          <BottomNav
            currentScreen={currentScreen}
            onScreenChange={handleTabChange}
          />
        )}
      </div>
    </SettingsProvider>
  );
}
