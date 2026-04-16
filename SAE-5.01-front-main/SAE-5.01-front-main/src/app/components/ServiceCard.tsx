import { LucideIcon, MapPin, Clock, CheckCircle2 } from "lucide-react";

interface ServiceCardProps {
  title: string;
  icon: LucideIcon;
  address: string;
  distance: string;
  hours: string;
  available: boolean;
  onClick: () => void;
}

export function ServiceCard({
  title,
  icon: Icon,
  address,
  distance,
  hours,
  available,
  onClick,
}: ServiceCardProps) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-white border border-border rounded-2xl p-4 shadow-sm hover:shadow-md transition-all active:scale-[0.98] text-left"
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
            available ? "bg-[#d1fae5]" : "bg-muted"
          }`}
        >
          <Icon
            className={`w-6 h-6 ${available ? "text-primary" : "text-muted-foreground"}`}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="line-clamp-1">{title}</h3>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {distance}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <p className="text-sm line-clamp-1">{address}</p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="w-4 h-4 flex-shrink-0" />
              <p className="text-sm">{hours}</p>
            </div>

            {available && (
              <div className="flex items-center gap-1 text-primary">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-xs">Disponible</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
