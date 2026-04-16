import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  MapPin,
  Heart,
  Navigation,
  Clock,
  Star,
  Trash2,
  Phone,
  Calendar,
  Utensils,
  Droplets,
  ShirtIcon,
  Bed,
} from "lucide-react";
import { getCurrentUser, type AuthUser } from "../lib/auth";

interface FavoritesScreenProps {
  onBack: () => void;
}

type FavoriteDto = {
  id: number;
  name: string;
  address: string;

  phone?: string | null;
  rating?: number | null;

  latitude?: number | null;
  longitude?: number | null;

  openingHours?: string | null; // ex: "12:00-20:00"
  is247?: boolean;

  nextMeal?: string | null;

  category: {
    id: number;
    name: string;
    iconName: string;
    colorCode: string;
  };
};

const API_BASE = "http://localhost:8080";

const iconMap: Record<string, any> = {
  Utensils,
  Droplets,
  ShirtIcon,
  Bed,
};

function hexToRgba(hex: string, alpha: number) {
  const h = (hex || "").replace("#", "").trim();
  if (h.length !== 6) return `rgba(0,0,0,${alpha})`;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function parseMinutes(timeHHmm: string) {
  const [hh, mm] = timeHHmm.split(":");
  return parseInt(hh, 10) * 60 + parseInt(mm, 10);
}

function formatHourLabel(timeHHmm: string) {
  // "09:00" -> "9h" ; "18:30" -> "18h30"
  const [hh, mm] = timeHHmm.split(":");
  const h = String(parseInt(hh, 10));
  if (mm === "00") return `${h}h`;
  return `${h}h${mm}`;
}

function computeSchedule(f: FavoriteDto) {
  if (f.is247) {
    return { show: true, isOpen: true, text: "24h/24 • 7j/7" };
  }

  const oh = (f.openingHours ?? "").trim(); // "12:00-20:00"
  if (!oh.includes("-")) {
    return { show: false, isOpen: false, text: "" };
  }

  const [openTime, closeTime] = oh.split("-").map((s) => s.trim());
  if (!openTime || !closeTime) {
    return { show: false, isOpen: false, text: "" };
  }

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const openMin = parseMinutes(openTime);
  const closeMin = parseMinutes(closeTime);

  const isOpenNow = nowMin >= openMin && nowMin < closeMin;

  if (isOpenNow) {
    return {
      show: true,
      isOpen: true,
      text: `Ouvert maintenant • Ferme à ${formatHourLabel(closeTime)}`,
    };
  }

  // Sans vraies données "demain", on suppose que l’ouverture demain = openTime
  return {
    show: true,
    isOpen: false,
    text: `Fermé • Ouvre demain à ${formatHourLabel(openTime)}`,
  };
}

export function FavoritesScreen({ onBack }: FavoritesScreenProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [favorites, setFavorites] = useState<FavoriteDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [userPos, setUserPos] = useState<{ lat: number; lon: number } | null>(null);

  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
    if (!u) onBack();
  }, [onBack]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserPos({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(`${API_BASE}/api/users/${user.id}/favorites`);
        if (!res.ok) {
          setErrorMsg(`Erreur chargement (HTTP ${res.status}).`);
          setFavorites([]);
          return;
        }
        const data = (await res.json()) as FavoriteDto[];
        if (!cancelled) setFavorites(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) {
          setErrorMsg("Impossible de charger les favoris.");
          setFavorites([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const handleRemove = async (serviceId: number) => {
    if (!user?.id) return;

    const prev = favorites;
    setFavorites((cur) => cur.filter((f) => f.id !== serviceId));

    try {
      const res = await fetch(`${API_BASE}/api/users/${user.id}/favorites/${serviceId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
    } catch {
      setFavorites(prev);
      alert("Erreur: impossible de retirer ce favori.");
    }
  };

  const countLabel = useMemo(() => {
    if (loading) return "Chargement...";
    return `${favorites.length} services enregistrés`;
  }, [favorites.length, loading]);

  const distanceLabel = (f: FavoriteDto) => {
    if (!userPos) return null;
    if (f.latitude == null || f.longitude == null) return null;
    const km = haversineKm(userPos.lat, userPos.lon, f.latitude, f.longitude);
    return `${km.toFixed(1)} km`;
  };

  return (
    <div className="min-h-screen pb-6">
      <header className="bg-gradient-to-br from-[#059669] to-[#10b981] text-white px-6 pt-6 pb-6 rounded-b-3xl shadow-md mb-6">
        <div className="flex items-center gap-4 mb-2">
          <button
            onClick={onBack}
            className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm hover:bg-white/30 transition-colors"
            aria-label="Retour"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="flex-1">Mes lieux favoris</h1>
        </div>
        <p className="text-sm opacity-90 ml-16">{countLabel}</p>
      </header>

      <main className="px-6 space-y-4">
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4">
            {errorMsg}
          </div>
        )}

        {!loading && favorites.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="mb-2">Aucun favori pour le moment</h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              Ajoutez vos lieux préférés pour les retrouver rapidement
            </p>
          </div>
        ) : (
          favorites.map((place) => {
            const Icon = iconMap[place.category.iconName] ?? MapPin;
            const c1 = place.category.colorCode || "#f97316";
            const c2 = hexToRgba(c1, 0.65);

            const schedule = computeSchedule(place);
            const dist = distanceLabel(place);

            return (
              <article
                key={place.id}
                className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Header */}
                <div
                  className="px-4 py-3 flex items-center justify-between"
                  style={{ background: `linear-gradient(90deg, ${c1}, ${c2})` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-white">
                      <p className="text-xs opacity-90">{place.category.name}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemove(place.id)}
                    className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center hover:bg-white/30 transition-colors"
                    aria-label="Retirer des favoris"
                  >
                    <Heart className="w-5 h-5 text-white fill-white" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="mb-1">{place.name}</h3>

                    {typeof place.rating === "number" && (
                      <div className="flex items-center gap-1 mb-2">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm">{place.rating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <div>
                        <p>{place.address}</p>
                        {dist && <p className="text-primary">{dist}</p>}
                      </div>
                    </div>

                    {schedule.show && (
                      <div className="flex items-center gap-2">
                        <Clock
                          className={`w-4 h-4 flex-shrink-0 ${
                            schedule.isOpen ? "text-primary" : "text-muted-foreground"
                          }`}
                        />
                        <span className={schedule.isOpen ? "text-primary" : "text-muted-foreground"}>
                          {schedule.text}
                        </span>
                      </div>
                    )}

                    {place.nextMeal && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-4 h-4 flex-shrink-0" />
                        <span>{place.nextMeal}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <button className="bg-primary text-white rounded-xl px-3 py-3 flex flex-col items-center gap-1 hover:bg-primary/90 transition-colors">
                      <Navigation className="w-5 h-5" />
                      <span className="text-xs">Y aller</span>
                    </button>

                    <button
                      className="bg-[#3b82f6] text-white rounded-xl px-3 py-3 flex flex-col items-center gap-1 hover:bg-[#3b82f6]/90 transition-colors"
                      disabled={!place.phone}
                      onClick={() => {
                        if (!place.phone) return;
                        window.open(`tel:${place.phone}`);
                      }}
                      title={!place.phone ? "Numéro non disponible" : undefined}
                    >
                      <Phone className="w-5 h-5" />
                      <span className="text-xs">Appeler</span>
                    </button>

                    <button
                      onClick={() => handleRemove(place.id)}
                      className="bg-muted text-foreground rounded-xl px-3 py-3 flex flex-col items-center gap-1 hover:bg-muted/80 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                      <span className="text-xs">Retirer</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}

        {!loading && favorites.length > 0 && (
          <div className="bg-[#d1fae5] border-2 border-primary/20 rounded-2xl p-4 mt-6">
            <p className="text-sm text-[#065f46]">💚 Vos lieux favoris sont synchronisés et accessibles hors ligne</p>
          </div>
        )}
      </main>
    </div>
  );
}

