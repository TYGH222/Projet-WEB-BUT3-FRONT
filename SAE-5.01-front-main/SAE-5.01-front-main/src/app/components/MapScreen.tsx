"use client";

import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L, { LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Utensils,
  Droplets,
  Bed,
  ShirtIcon,
  Stethoscope,
  Droplet,
  Navigation,
  MapPin,
  X,
} from "lucide-react";

// Fix icônes Leaflet (sinon markers "cassés" avec Vite/Next)
function useFixLeafletIcons() {
  useEffect(() => {
    delete (L.Icon.Default.prototype as any)._getIconUrl;

    L.Icon.Default.mergeOptions({
      iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    });
  }, []);
}

interface Service {
  id: number;
  type: string;
  title: string;
  address: string;
  distance: string;
  hours: string;
  available: boolean;
  coords: [number, number];
  phone?: string | null;
  rating?: number | null;
}

function GeolocateButton({
  onPosition,
}: {
  onPosition: (pos: { lat: number; lng: number }) => void;
}) {
  const map = useMap();

  const locate = () => {
    if (!("geolocation" in navigator)) {
      alert(
        "La géolocalisation n'est pas disponible sur cet appareil/navigateur.",
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        onPosition({ lat, lng });
        map.flyTo([lat, lng], Math.max(map.getZoom(), 15), { animate: true });
      },
      (err) => {
        console.error(err);
        // Fallback pour localhost/démo si la géoloc échoue
        if (
          window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1"
        ) {
          alert("Mode Démo : Géolocalisation simulée à Paris (Châtelet).");
          const demoLat = 48.8566;
          const demoLng = 2.3522;
          onPosition({ lat: demoLat, lng: demoLng });
          map.flyTo([demoLat, demoLng], Math.max(map.getZoom(), 15), {
            animate: true,
          });
          return;
        }

        alert(
          "Impossible de récupérer votre position. Autorisez la localisation dans le navigateur puis réessayez.",
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 30000 },
    );
  };

  return (
    <button
      type="button"
      onClick={locate}
      className="absolute bottom-6 right-6 w-14 h-14 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-105 transition-transform active:scale-95 z-[1000]"
      aria-label="Me géolocaliser"
    >
      <Navigation className="w-6 h-6 text-primary" />
    </button>
  );
}

function makeServiceIcon(Icon: any, available: boolean) {
  const html = renderToStaticMarkup(
    <div
      className={`relative w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${
        available
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-muted-foreground"
      }`}
    >
      <Icon className="w-5 h-5" />
      {available ? (
        <span className="absolute top-0 right-0 w-3 h-3 bg-[#10b981] rounded-full border-2 border-white" />
      ) : null}
    </div>,
  );

  return L.divIcon({
    className: "",
    html,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -36],
  });
}

function makeUserIcon() {
  const html = renderToStaticMarkup(
    <div className="relative">
      <div className="w-4 h-4 bg-[#3b82f6] rounded-full border-2 border-white shadow-lg" />
      <div className="absolute inset-0 w-4 h-4 bg-[#3b82f6] rounded-full animate-ping opacity-30" />
    </div>,
  );
  return L.divIcon({
    className: "",
    html,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

function FlyToUser({
  position,
}: {
  position: { lat: number; lng: number } | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!position) return;

    map.flyTo([position.lat, position.lng], Math.max(map.getZoom(), 15), {
      animate: true,
    });
  }, [position, map]);

  return null;
}

function FlyToTarget({
  coords,
}: {
  coords: [number, number] | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (!coords) return;
    map.flyTo(coords, Math.max(map.getZoom(), 15), { animate: true });
  }, [coords, map]);
  return null;
}

export function MapScreen({ initialFilter = null, initialSelectedId = null }: { initialFilter?: string | null; initialSelectedId?: number | null }) {
  useFixLeafletIcons();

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

  const [selectedFilter, setSelectedFilter] = useState<string | null>(initialFilter);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [initialTarget, setInitialTarget] = useState<[number, number] | null>(null);

  const [apiServices, setApiServices] = useState<ApiService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 🔥 GÉOLOCALISATION AUTO AU CHARGEMENT
  useEffect(() => {
    if (!("geolocation" in navigator)) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPos({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        console.error("Géolocalisation refusée ou indisponible", error);
        // Fallback silencieux pour localhost
        if (
          window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1"
        ) {
          console.log("Mode Démo : Position simulée (Auto).");
          setUserPos({ lat: 48.8566, lng: 2.3522 });
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 30000,
      },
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
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as ApiService[];
        setApiServices(Array.isArray(data) ? data : []);
      } catch (e: any) {
        if (e?.name === "AbortError") return;
        console.error(e);
        setError(
          "Impossible de charger les services pour le moment. Réessayez plus tard.",
        );
        setApiServices([]);
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, []);

  const filters = [
    { id: "repas", label: "Repas", icon: Utensils },
    { id: "douche", label: "Douche", icon: Droplets },
    { id: "hebergement", label: "Hébergement", icon: Bed },
    { id: "vetements", label: "Vêtements", icon: ShirtIcon },
    { id: "soins", label: "Soins", icon: Stethoscope },
    { id: "eau", label: "Eau", icon: Droplet },
  ];

  function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371000;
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
      const clean = s.openingHours.replace(/\s*/g, "");
      const parts = clean.split("-");
      if (parts.length === 2) return `${parts[0]} - ${parts[1]}`;
      return s.openingHours;
    }
    return "Horaires non renseignés";
  }

  // Convertit un service API vers un "type" compatible avec les filtres UI
  function typeFromService(s: ApiService): string {
    const rawIcon = (s.category?.iconName ?? "").trim();
    const key = rawIcon.replace(/[-_\s]+/g, "").toLowerCase();
    const byIcon: Record<string, string> = {
      utensils: "repas",
      droplets: "douche",
      bed: "hebergement",
      shirticon: "vetements",
      stethoscope: "soins",
      droplet: "eau",
    };
    if (key && byIcon[key]) return byIcon[key];

    const name = (s.category?.name ?? "").toLowerCase();
    if (name.includes("aliment")) return "repas";
    if (name.includes("douche") || name.includes("hygi")) return "douche";
    if (name.includes("héberg") || name.includes("heberg")) return "hebergement";
    if (name.includes("vêt") || name.includes("vet")) return "vetements";
    if (name.includes("soin") || name.includes("médic") || name.includes("medic")) return "soins";
    if (name.includes("eau")) return "eau";
    return "autre";
  }

  const services: Service[] = useMemo(() => {
    return apiServices.flatMap((s) => {
      const lat = typeof s.latitude === "number" ? s.latitude : null;
      const lng = typeof s.longitude === "number" ? s.longitude : null;
      if (lat == null || lng == null) return [];

      const coords: [number, number] = [lat, lng];
      const meters = userPos
        ? haversineMeters(userPos.lat, userPos.lng, coords[0], coords[1])
        : Number.POSITIVE_INFINITY;

      return [
        {
          id: s.id,
          type: typeFromService(s),
          title: s.title,
          address: s.address,
          distance:
            Number.isFinite(meters) && meters !== Number.POSITIVE_INFINITY
              ? formatDistance(meters)
              : "–",
          hours: formatHours(s),
          available: s.isAvailable ?? true,
          coords,
          phone: s.phone ?? null,
          rating: s.rating ?? null,
        },
      ];
    });
  }, [apiServices, userPos]);

  useEffect(() => {
    if (initialFilter) {
      setSelectedFilter(initialFilter);
    }
  }, [initialFilter]);

  useEffect(() => {
    if (initialSelectedId == null) return;
    const found = services.find((s) => s.id === initialSelectedId);
    if (found) setInitialTarget(found.coords);
  }, [initialSelectedId, services]);

  const filteredServices = selectedFilter
    ? services.filter((s) => s.type === selectedFilter)
    : services;

  const getIconForType = (type: string) => {
    const filter = filters.find((f) => f.id === type);
    return filter ? filter.icon : MapPin;
  };

  const center: LatLngExpression = userPos
    ? [userPos.lat, userPos.lng]
    : [48.8566, 2.3522];
  const userIcon = useMemo(() => makeUserIcon(), []);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-border px-6 py-4">
        <h2 className="mb-3">Services autour de moi</h2>

        {loading ? (
          <p className="text-xs text-muted-foreground mb-3">Chargement…</p>
        ) : error ? (
          <p className="text-xs text-red-600 mb-3">{error}</p>
        ) : (
          <p className="text-xs text-muted-foreground mb-3">
            {services.length} service{services.length > 1 ? "s" : ""} trouvé
            {services.length > 1 ? "s" : ""}
          </p>
        )}

        <div className="flex gap-2 overflow-x-auto pb-2 -mx-6 px-6 scrollbar-hide">
          {filters.map((filter) => {
            const Icon = filter.icon;
            const isActive = selectedFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setSelectedFilter(isActive ? null : filter.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all ${
                  isActive
                    ? "bg-primary border-primary text-primary-foreground"
                    : "bg-white border-border text-foreground hover:border-primary"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm whitespace-nowrap">
                  {filter.label}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex-1 relative overflow-hidden">
        <MapContainer
          center={center}
          zoom={13}
          scrollWheelZoom
          className="absolute inset-0 z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* 🚀 Recentre automatiquement la carte */}
          <FlyToUser position={userPos} />
          <FlyToTarget coords={initialTarget} />

          {userPos && (
            <Marker position={[userPos.lat, userPos.lng]} icon={userIcon} />
          )}

          {filteredServices.map((service) => {
            const Icon = getIconForType(service.type);
            const icon = makeServiceIcon(Icon, service.available);

            return (
              <Marker
                key={service.id}
                position={service.coords}
                icon={icon}
                eventHandlers={{ click: () => setSelectedService(service) }}
              >
                <Popup>
                  <div className="space-y-1">
                    <div className="font-medium">{service.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {service.address}
                    </div>
                    <div className="text-xs">{service.hours}</div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Bouton toujours dispo en fallback */}
          <GeolocateButton onPosition={setUserPos} />
        </MapContainer>

        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center z-[1100] bg-white/50">
            <div className="bg-white rounded-xl shadow-md px-4 py-2 text-sm">
              Chargement des services…
            </div>
          </div>
        ) : null}

        {!loading && !error && services.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center z-[1100] pointer-events-none">
            <div className="bg-white rounded-xl shadow-md px-4 py-2 text-sm">
              Aucun service à afficher.
            </div>
          </div>
        ) : null}

        <div className="absolute top-4 left-4 bg-white rounded-xl shadow-md px-3 py-2 text-xs z-[1000]">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 bg-primary rounded-full" />
            <span>Disponible</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-muted rounded-full" />
            <span>Fermé</span>
          </div>
        </div>
      </div>

      {selectedService && (
        <div className="absolute inset-0 bg-black/40 flex items-end z-40 animate-in fade-in duration-200">
          <div className="w-full bg-white rounded-t-3xl p-6 max-h-[60vh] overflow-y-auto animate-in slide-in-from-bottom duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-3 flex-1">
                <div className="flex-shrink-0 w-12 h-12 bg-[#d1fae5] rounded-xl flex items-center justify-center">
                  {(() => {
                    const Icon = getIconForType(selectedService.type);
                    return <Icon className="w-6 h-6 text-primary" />;
                  })()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="mb-1">{selectedService.title}</h3>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <p className="text-sm">{selectedService.address}</p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="flex-shrink-0 w-8 h-8 rounded-full hover:bg-muted flex items-center justify-center"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
                <span className="text-sm">Distance</span>
                <span>{selectedService.distance}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
                <span className="text-sm">Horaires</span>
                <span className="text-sm">{selectedService.hours}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
                <span className="text-sm">État</span>
                <span
                  className={`text-sm ${
                    selectedService.available
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  {selectedService.available ? "Disponible" : "Fermé"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  const [lat, lng] = selectedService.coords;
                  const url = userPos
                    ? `https://www.google.com/maps/dir/?api=1&origin=${userPos.lat},${userPos.lng}&destination=${lat},${lng}`
                    : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
                  window.open(url, "_blank");
                }}
                className="py-3 px-4 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
              >
                Y aller
              </button>
              <button
                type="button"
                onClick={() => {
                  const phone = (selectedService.phone ?? "").trim();
                  if (!phone) {
                    alert("Téléphone non renseigné pour ce service.");
                    return;
                  }
                  window.open(`tel:${phone}`);
                }}
                className="py-3 px-4 bg-secondary text-secondary-foreground rounded-xl hover:opacity-90 transition-opacity"
              >
                Appeler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
