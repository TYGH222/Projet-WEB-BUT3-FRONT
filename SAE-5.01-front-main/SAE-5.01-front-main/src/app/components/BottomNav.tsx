import { useEffect, useMemo, useState } from "react";
import { Home, Map, Heart, User, Bell } from "lucide-react";

import type { BottomTab, Screen } from "../types/navigation";
import { getActiveTab } from "../types/navigation";

interface BottomNavProps {
  /** Écran courant (peut être un sous-écran comme `settings`). */
  currentScreen: Screen;
  /** Changement d'écran (souvent branché sur la navigation interne). */
  onScreenChange: (screen: Screen) => void;
}

export function BottomNav({ currentScreen, onScreenChange }: BottomNavProps) {
  const activeTab = getActiveTab(currentScreen);

  //Récupère le nombre de notification
  const [unreadCount, setUnreadCount] = useState<number>(() => {
    const raw = localStorage.getItem("notifications_unread_count");
    const n = raw ? Number(raw) : 0;
    return Number.isFinite(n) ? n : 0;
  });

  useEffect(() => {
    const handler = (e: Event) => {
      const ce = e as CustomEvent<{ count: number }>;
      const c = ce?.detail?.count ?? 0;
      setUnreadCount(Number.isFinite(c) ? c : 0);
    };

    window.addEventListener("notifications:unread", handler);

    //Si le storage a changé
    const onStorage = (e: StorageEvent) => {
      if (e.key === "notifications_unread_count") {
        const n = e.newValue ? Number(e.newValue) : 0;
        setUnreadCount(Number.isFinite(n) ? n : 0);
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("notifications:unread", handler);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const navItems: Array<{ id: BottomTab; icon: any; label: string }> = useMemo(
    () => [
      { id: "home", icon: Home, label: "Accueil" },
      { id: "map", icon: Map, label: "Carte" },
      { id: "help", icon: Heart, label: "Aider" },
      { id: "notifications", icon: Bell, label: "Alertes" },
      { id: "profile", icon: User, label: "Profil" },
    ],
    []
  );

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg z-50">
      <div className="max-w-lg mx-auto flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          const showBadge = item.id === "notifications" && unreadCount > 0;
          const badgeText = unreadCount > 99 ? "99+" : String(unreadCount);

          return (
            <button
              key={item.id}
              onClick={() => onScreenChange(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-lg transition-all ${
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              aria-label={item.label}
              type="button"
            >
              <span className="relative">
                <Icon
                  className={`w-6 h-6 ${
                    isActive ? "stroke-[2.5]" : "stroke-2"
                  }`}
                />

                {showBadge && (
                  <span
                    className="
                      absolute -top-2 -right-3
                      min-w-[18px] h-[18px]
                      px-1
                      rounded-full
                      bg-destructive text-destructive-foreground
                      text-[10px] font-medium
                      flex items-center justify-center
                      border border-background
                    "
                  >
                    {badgeText}
                  </span>
                )}
              </span>

              <span className="text-[10px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}