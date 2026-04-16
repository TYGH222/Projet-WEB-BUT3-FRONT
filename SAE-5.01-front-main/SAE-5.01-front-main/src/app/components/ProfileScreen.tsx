import { useEffect, useMemo, useState } from "react";
import {
  User,
  MapPin,
  Heart,
  Clock,
  Settings,
  HelpCircle,
  Shield,
  LogOut,
  ChevronRight,
  Award,
  Calendar,
} from "lucide-react";

import {
  clearCurrentUser,
  formatMemberSince,
  formatVolunteerHours,
  getCurrentUser,
  roleLabel,
  type AuthUser,
} from "../lib/auth";

interface ProfileScreenProps {
  onNavigate?: (screen: string) => void;
}

type UserStats = {
  servicesUsed: number;
  contributions: number;
  volunteerHoursMinutes: number;
};

const API_BASE = "http://localhost:8080";

export function ProfileScreen({ onNavigate }: ProfileScreenProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [stats, setStats] = useState<UserStats>({
    servicesUsed: 0,
    contributions: 0,
    volunteerHoursMinutes: 0,
  });

  // Charge l'utilisateur connecté depuis le storage
  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
    if (!u) onNavigate?.("login");
  }, [onNavigate]);

  // Charge les stats côté back
  useEffect(() => {
    if (!user?.id) return;

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/users/${user.id}/stats`);
        if (!res.ok) return; // on garde les valeurs par défaut
        const data = (await res.json()) as UserStats;
        if (!cancelled) {
          setStats({
            servicesUsed: Number(data?.servicesUsed ?? 0),
            contributions: Number(data?.contributions ?? 0),
            volunteerHoursMinutes: Number(data?.volunteerHoursMinutes ?? 0),
          });
        }
      } catch {
        // ignore (fallback 0)
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const userName = useMemo(() => {
    const name = user?.fullName?.trim();
    return name && name.length > 0 ? name : "Utilisateur";
  }, [user?.fullName]);

  const userRoleLabel = roleLabel(user?.role ?? null);
  const memberSince = formatMemberSince(user?.createdAt);

  const userStats = useMemo(
    () => [
      { label: "Services utilisés", value: String(stats.servicesUsed), icon: MapPin },
      { label: "Contributions", value: String(stats.contributions), icon: Heart },
      {
        label: "Heures bénévolat",
        value: formatVolunteerHours(stats.volunteerHoursMinutes),
        icon: Clock,
      },
    ],
    [stats.contributions, stats.servicesUsed, stats.volunteerHoursMinutes],
  );

  const menuItems = [
    {
      id: 1,
      icon: Settings,
      label: "Paramètres",
      description: "Gérer vos préférences",
      screen: "settings",
    },
    {
      id: 2,
      icon: MapPin,
      label: "Mes lieux favoris",
      description: "Services enregistrés",
      screen: "favorites",
    },
    {
      id: 3,
      icon: HelpCircle,
      label: "Aide et support",
      description: "Questions fréquentes",
      screen: "help-support",
    },
    {
      id: 4,
      icon: Shield,
      label: "Confidentialité",
      description: "Protection des données",
      screen: "privacy",
    },
  ];

  const badges = [
    { id: 1, name: "Premier pas", icon: "🎯", earned: true },
    { id: 2, name: "Solidaire", icon: "❤️", earned: true },
    { id: 3, name: "Bénévole", icon: "🤝", earned: (user?.role ?? "BENEFICIARY") === "VOLUNTEER" },
    { id: 4, name: "Champion", icon: "🏆", earned: false },
  ];

  const isBeneficiary = (user?.role ?? "BENEFICIARY") !== "VOLUNTEER";

  const handleLogout = () => {
    clearCurrentUser();
    onNavigate?.("login");
  };

  return (
    <div className="min-h-screen pb-6">
      {/* Header with Profile Info */}
      <header className="bg-gradient-to-br from-[#059669] to-[#10b981] text-white px-6 pt-6 pb-8 rounded-b-3xl shadow-md mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <User className="w-10 h-10" />
          </div>
          <div className="flex-1">
            <h1 className="mb-1">{userName}</h1>
            <p className="text-sm opacity-90">
              {userRoleLabel} • Membre depuis {memberSince}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {userStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center"
              >
                <Icon className="w-5 h-5 mx-auto mb-1" />
                <div className="mb-0.5">{stat.value}</div>
                <div className="text-[10px] opacity-80 leading-tight">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </header>

      <main className="px-6 space-y-6">
        {/* Badges Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-primary" />
            <h2>Mes badges</h2>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 ${
                  badge.earned
                    ? "bg-gradient-to-br from-[#d1fae5] to-[#dbeafe] border-2 border-primary/20"
                    : "bg-muted border-2 border-border"
                }`}
              >
                <div className={`text-2xl ${!badge.earned && "opacity-30 grayscale"}`}>{badge.icon}</div>
                <span
                  className={`text-[10px] text-center leading-tight px-1 ${
                    badge.earned ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {badge.name}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Profile Type (affichage seulement, basé sur le rôle du compte connecté) */}
        <section>
          <h2 className="mb-4">Type de profil</h2>
          <div className="space-y-2">
            <button
              disabled
              className={`w-full bg-white border-2 rounded-xl p-4 flex items-center justify-between transition-all ${
                isBeneficiary ? "border-primary" : "border-border opacity-60"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isBeneficiary ? "bg-primary/10" : "bg-muted"}`}>
                  <User className={`w-5 h-5 ${isBeneficiary ? "text-primary" : "text-muted-foreground"}`} />
                </div>
                <div className="text-left">
                  <h4>Bénéficiaire</h4>
                  <p className="text-xs text-muted-foreground">Accès aux services</p>
                </div>
              </div>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isBeneficiary ? "bg-primary" : "border-2 border-border"}`}>
                {isBeneficiary && <div className="w-2 h-2 bg-white rounded-full" />}
              </div>
            </button>

            <button
              disabled
              className={`w-full bg-white border-2 rounded-xl p-4 flex items-center justify-between transition-all ${
                !isBeneficiary ? "border-primary" : "border-border opacity-60"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${!isBeneficiary ? "bg-[#3b82f6]/10" : "bg-muted"}`}>
                  <Heart className={`w-5 h-5 ${!isBeneficiary ? "text-[#3b82f6]" : "text-muted-foreground"}`} />
                </div>
                <div className="text-left">
                  <h4>Bénévole</h4>
                  <p className="text-xs text-muted-foreground">Proposer de l'aide</p>
                </div>
              </div>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${!isBeneficiary ? "bg-primary" : "border-2 border-border"}`}>
                {!isBeneficiary && <div className="w-2 h-2 bg-white rounded-full" />}
              </div>
            </button>
          </div>
        </section>

        {/* Menu Items */}
        <section>
          <h2 className="mb-4">Paramètres</h2>
          <div className="bg-white border border-border rounded-2xl overflow-hidden divide-y divide-border">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate?.(item.screen)}
                  className="w-full px-4 py-4 flex items-center gap-3 hover:bg-muted/50 transition-colors text-left"
                >
                  <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="mb-0.5">{item.label}</h4>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Logout */}
        <section>
          <button
            onClick={handleLogout}
            className="w-full bg-white border border-border rounded-2xl px-4 py-4 flex items-center justify-center gap-2 text-destructive hover:bg-destructive/5 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Se déconnecter</span>
          </button>
        </section>

        {/* Version Info */}
        <div className="text-center text-xs text-muted-foreground">
          <p>Solidarité Proximité</p>
          <p>Version 1.0.0 • SAÉ S5.01 2024</p>
        </div>
      </main>
    </div>
  );
}
