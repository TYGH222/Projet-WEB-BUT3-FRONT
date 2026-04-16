import {
  Utensils,
  Droplets,
  Bed,
  ShirtIcon,
  Stethoscope,
  Droplet,
  AlertCircle,
  Phone,
  MapPin,
  Search,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { QuickAccessButton } from "./QuickAccessButton";
import { ServiceCard } from "./ServiceCard";
import { Input } from "./ui/input";
interface HomeScreenProps {
  onNavigate: (screen: string) => void;
}

export function HomeScreen({
  onGoToMap,
}: {
  onGoToMap: (filter?: string | null, selectedId?: number | null) => void;
}) {
  const API_BASE = "http://localhost:8080";

  type ApiCategory = {
    id: number;
    name: string;
    iconName?: string | null;
    colorCode?: string | null;
  };
  type ApiService = {
    id: number;
    title: string;
    address: string;
    latitude?: number | null;
    longitude?: number | null;
    openingHours?: string | null;
    is247?: boolean;
    phone?: string | null;
    rating?: number | null;
    isAvailable?: boolean;
    category?: ApiCategory | null;
  };

  type UiService = {
    id: number;
    title: string;
    icon: any;
    address: string;
    distance: string;
    hours: string;
    available: boolean;
  };

  const [services, setServices] = useState<ApiService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(
    null,
  );

  // Search Add-on
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ApiService[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setIsSearching(false);
      setSearchResults([]);
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      try {
        let url = `${API_BASE}/api/search?q=${encodeURIComponent(searchQuery)}`;
        if (userPos) {
          url += `&lat=${userPos.lat}&lon=${userPos.lng}`;
        }
        const res = await fetch(url, { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          setSearchResults(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        console.error("Search error", e);
      }
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [searchQuery, userPos]);

  // 1) Géolocalisation (pour trier par proximité)
  useEffect(() => {
    if (!("geolocation" in navigator)) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPos({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        // Si refusé/indispo, on garde userPos à null
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 30_000 },
    );
  }, []);

  // 2) Services depuis la BD (via l'API)
  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/api/services`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as ApiService[];
        setServices(Array.isArray(data) ? data : []);
      } catch (e: any) {
        if (e?.name === "AbortError") return;
        console.error(e);
        setError(
          "Impossible de charger les services pour le moment. Réessayez plus tard.",
        );
        setServices([]);
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, []);

  // Mapping "iconName" de la BD -> composant lucide-react
  const ICONS: Record<string, any> = useMemo(
    () => ({
      Utensils,
      Droplets,
      Bed,
      ShirtIcon,
      Stethoscope,
      Droplet,
      MapPin,
    }),
    [],
  );

  function iconFromCategory(cat?: ApiCategory | null) {
    const raw = (cat?.iconName ?? "").trim();
    if (!raw) return MapPin;

    // tolère "utensils" / "UTENSILS" etc
    const exact = ICONS[raw];
    if (exact) return exact;
    const normalized = raw
      .replace(/[-_\s]+/g, "")
      .toLowerCase();
    const entry = Object.entries(ICONS).find(
      ([k]) => k.replace(/[-_\s]+/g, "").toLowerCase() === normalized,
    );
    return entry ? entry[1] : MapPin;
  }

  function haversineMeters(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) {
    const R = 6371000; // m
    const toRad = (d: number) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  function formatDistance(meters: number) {
    if (!Number.isFinite(meters)) return "–";
    if (meters < 1000) return `${Math.round(meters)}m`;
    const km = meters / 1000;
    return `${km.toFixed(km < 10 ? 1 : 0)}km`;
  }

  function formatHours(s: ApiService) {
    if (s.is247) return "Ouvert 24h/24";
    if (s.openingHours && s.openingHours.trim()) {
      // ex "12:00-20:00" -> "12:00 - 20:00"
      const clean = s.openingHours.replace(/\s*/g, "");
      const parts = clean.split("-");
      if (parts.length === 2) return `${parts[0]} - ${parts[1]}`;
      return s.openingHours;
    }
    return "Horaires non renseignés";
  }

  const nearbyServices: UiService[] = useMemo(() => {
    const withDistance = services
      .map((s) => {
        const lat = typeof s.latitude === "number" ? s.latitude : null;
        const lng = typeof s.longitude === "number" ? s.longitude : null;
        const meters =
          userPos && lat != null && lng != null
            ? haversineMeters(userPos.lat, userPos.lng, lat, lng)
            : Number.POSITIVE_INFINITY;
        return { s, meters };
      })
      .sort((a, b) => a.meters - b.meters)
      .slice(0, 3);

    return withDistance.map(({ s, meters }) => ({
      id: s.id,
      title: s.title,
      icon: iconFromCategory(s.category),
      address: s.address,
      distance:
        Number.isFinite(meters) && meters !== Number.POSITIVE_INFINITY
          ? formatDistance(meters)
          : "–",
      hours: formatHours(s),
      available: s.isAvailable ?? true,
    }));
  }, [services, userPos]);

  return (
    <div className="min-h-screen">
      {/* Header avec alerte urgence */}
      <header className="bg-primary text-primary-foreground px-6 pt-6 pb-8 rounded-b-3xl shadow-md">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="mb-1">Solidarité Proximité</h1>
            <p className="text-sm opacity-90">Aide de première nécessité</p>
          </div>
          <button className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors">
            <AlertCircle className="w-6 h-6" />
          </button>
        </div>

        {/* Urgence Button */}
        <button className="w-full bg-[#dc2626] text-white py-4 rounded-2xl flex items-center justify-center gap-3 hover:bg-[#b91c1c] transition-colors shadow-lg active:scale-[0.98]">
          <Phone className="w-6 h-6" />
          <div className="text-left">
            <div className="text-xs opacity-90">Urgence</div>
            <div>115 • Gratuit 24h/24</div>
          </div>
        </button>

        {/* Search Bar */}
        <div className="mt-6 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-foreground/60 w-5 h-5" />
          <Input
            className="pl-10 bg-white/20 border-transparent text-white placeholder:text-primary-foreground/60 focus-visible:ring-white/30 h-12 rounded-xl"
            placeholder="Rechercher (ex: douche, manger)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 py-6 space-y-8">
        {/* Search Results */}
        {searchQuery.trim().length > 0 && (
          <section>
            <h2 className="mb-4">Résultats de recherche</h2>
            <div className="space-y-3">
              {searchResults.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  Aucun résultat trouvé pour "{searchQuery}".
                </div>
              ) : (
                (userPos
                  ? [...searchResults].sort((a, b) => {
                      const alat = typeof a.latitude === "number" ? a.latitude : null;
                      const alng = typeof a.longitude === "number" ? a.longitude : null;
                      const blat = typeof b.latitude === "number" ? b.latitude : null;
                      const blng = typeof b.longitude === "number" ? b.longitude : null;
                      const am =
                        userPos && alat != null && alng != null
                          ? haversineMeters(userPos.lat, userPos.lng, alat, alng)
                          : Number.POSITIVE_INFINITY;
                      const bm =
                        userPos && blat != null && blng != null
                          ? haversineMeters(userPos.lat, userPos.lng, blat, blng)
                          : Number.POSITIVE_INFINITY;
                      return am - bm;
                    })
                  : searchResults
                ).map((s) => {
                  const lat = typeof s.latitude === "number" ? s.latitude : null;
                  const lng = typeof s.longitude === "number" ? s.longitude : null;
                  const meters =
                    userPos && lat != null && lng != null
                      ? haversineMeters(userPos.lat, userPos.lng, lat, lng)
                      : Number.POSITIVE_INFINITY;
                  return (
                    <ServiceCard
                      key={s.id}
                      title={s.title}
                      icon={iconFromCategory(s.category)}
                      address={s.address}
                      distance={
                        Number.isFinite(meters) && meters !== Number.POSITIVE_INFINITY
                          ? formatDistance(meters)
                          : "–"
                      }
                      hours={formatHours(s)}
                      available={s.isAvailable ?? true}
                      onClick={() => {
                        // Naviguer vers la carte avec un filtre automatique
                        // Pour l'instant, on se base sur le nom de la catégorie si dispo,
                        // sinon on redirige juste vers la carte.
                        const catName = s.category?.name?.toLowerCase() || "";
                        let filterKey = null;

                        if (catName.includes("aliment") || catName.includes("repas")) filterKey = "repas";
                        else if (catName.includes("douche") || catName.includes("hygi")) filterKey = "douche";
                        else if (catName.includes("héberg") || catName.includes("heberg")) filterKey = "hebergement";
                        else if (catName.includes("vêt") || catName.includes("vet")) filterKey = "vetements";
                        else if (catName.includes("soin") || catName.includes("médic")) filterKey = "soins";
                        else if (catName.includes("eau")) filterKey = "eau";

                        onGoToMap(filterKey, s.id ?? null);
                      }}
                    />
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* Quick Access */}
        <section>
          <h2 className="mb-4">Accès rapide</h2>
          <div className="grid grid-cols-3 gap-3">
            <QuickAccessButton
              icon={Utensils}
              label="Repas"
              color="green"
              onClick={() => onGoToMap("repas", null)}
            />
            <QuickAccessButton
              icon={Droplets}
              label="Douche"
              color="blue"
              onClick={() => onGoToMap("douche", null)}
            />
            <QuickAccessButton
              icon={Bed}
              label="Hébergement"
              color="orange"
              onClick={() => onGoToMap("hebergement", null)}
            />
            <QuickAccessButton
              icon={ShirtIcon}
              label="Vêtements"
              color="purple"
              onClick={() => onGoToMap("vetements", null)}
            />
            <QuickAccessButton
              icon={Stethoscope}
              label="Soins"
              color="red"
              onClick={() => onGoToMap("soins", null)}
            />
            <QuickAccessButton
              icon={Droplet}
              label="Eau"
              color="blue"
              onClick={() => onGoToMap("eau", null)}
            />
          </div>
        </section>
        {/* Nearby Services */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2>Services à proximité</h2>
            <button
              onClick={() => onGoToMap(null)}
              className="flex items-center gap-1 text-sm text-primary hover:underline"
            >
              <MapPin className="w-4 h-4" />
              Voir tous
            </button>
          </div>
          <div className="space-y-3">
            {loading ? (
              <div className="text-sm text-muted-foreground">
                Chargement des services…
              </div>
            ) : error ? (
              <div className="text-sm text-muted-foreground">{error}</div>
            ) : nearbyServices.length === 0 ? (
              <div className="text-sm text-muted-foreground">
                Aucun service disponible.
              </div>
            ) : (
              nearbyServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  title={service.title}
                  icon={service.icon}
                  address={service.address}
                  distance={service.distance}
                  hours={service.hours}
                  available={service.available}
                  onClick={() => {}}
                />
              ))
            )}
          </div>
        </section>

        {/* Info Card */}
        <section>
          <div className="bg-[#dbeafe] border border-[#3b82f6]/20 rounded-2xl p-4">
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-10 h-10 bg-[#3b82f6] text-white rounded-full flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="mb-1">Besoin d'aide ?</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Toutes les informations sont vérifiées et mises à jour
                  régulièrement par nos équipes et partenaires.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
