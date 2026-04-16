/**
 * Centralise les écrans de l'app (navigation interne sans react-router).
 *
 * ⚠️ Important : utilisez ce type partout (App, BottomNav, etc.) pour éviter
 * les unions incohérentes et les erreurs TypeScript.
 */
export type Screen =
  | "home"
  | "map"
  | "help"
  | "associations-list"
  | "available-missions"
  | "profile"
  | "notifications"
  | "settings"
  | "favorites"
  | "help-support"
  | "privacy"
  | "donation"
  | "volunteer"
  | "login"
  | "register";

/**
 * Écrans affichés dans la barre de navigation du bas.
 */
export type BottomTab = "home" | "map" | "help" | "notifications" | "profile";

/**
 * Mappe un sous-écran (ex: settings) vers l'onglet parent à mettre en "actif".
 */
export function getActiveTab(screen: Screen): BottomTab {
  if (
    screen === "settings" ||
    screen === "favorites" ||
    screen === "help-support" ||
    screen === "privacy"
  ) {
    return "profile";
  }

  if (
    screen === "donation" ||
    screen === "volunteer" ||
    screen === "associations-list" ||
    screen === "available-missions"
  ) {
    return "help";
  }

  // login/register n'affichent pas la BottomNav, mais on met un fallback safe.
  if (screen === "login" || screen === "register") {
    return "home";
  }

  // Écrans principaux
  return screen as BottomTab;
}
