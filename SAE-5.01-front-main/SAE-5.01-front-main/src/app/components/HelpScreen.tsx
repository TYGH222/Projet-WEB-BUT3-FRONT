import { useState, useEffect } from "react";
import {
  Heart,
  HandHeart,
  Share2,
  Euro,
  Users,
  Calendar,
  MessageCircle,
  ArrowRight,
  ClipboardList, // <--- Nouvelle icône pour les missions
} from "lucide-react";
import { getCurrentUser } from "../lib/auth"; // <--- Assurez-vous d'importer ça

interface Association {
  id: number;
  name: string;
  description: string;
  websiteUrl?: string;
  volunteers?: number;
  nextEvent?: string;
}

interface HelpOption {
  id: number;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  action: string; // Ajout d'un champ action pour simplifier le onClick
}

interface HelpScreenProps {
  onNavigate?: (screen: string) => void;
}

export function HelpScreen({ onNavigate }: HelpScreenProps) {
  const [associations, setAssociations] = useState<Association[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Récupération de l'utilisateur courant
  const currentUser = getCurrentUser();
  const isVolunteer = currentUser?.role === 'VOLUNTEER';

  // Récupération des associations au chargement
  useEffect(() => {
    fetch("http://localhost:8080/api/associations")
      .then((res) => res.json())
      .then((data) => {
        setAssociations(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erreur chargement associations", err);
        setLoading(false);
      });
  }, []);

  // Définition des options de base
  let options: HelpOption[] = [
    {
      id: 1,
      title: "Faire un don",
      description: "Soutenez financièrement nos actions",
      icon: Euro,
      color: "text-[#059669]",
      bgColor: "bg-[#d1fae5]",
      action: "donation"
    },
    // L'option "Devenir bénévole" sera ajoutée conditionnellement ci-dessous
    {
      id: 4,
      title: "Partager l'app",
      description: "Faites connaître l'application",
      icon: Share2,
      color: "text-[#9333ea]",
      bgColor: "bg-[#e9d5ff]",
      action: "share" // (Action fictive pour l'exemple)
    },
  ];

  // LOGIQUE CONDITIONNELLE
  if (isVolunteer) {
    // Si c'est un bénévole, on ajoute le bouton "Missions" en premier ou deuxième
    options.splice(1, 0, {
      id: 3,
      title: "Missions",
      description: "Voir les missions disponibles",
      icon: ClipboardList,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
      action: "available-missions" // <--- Nouvelle route
    });
  } else {
    // Si ce N'EST PAS un bénévole, on ajoute "Devenir bénévole"
    options.splice(1, 0, {
      id: 2,
      title: "Devenir bénévole",
      description: "Donnez de votre temps aux associations",
      icon: HandHeart,
      color: "text-[#3b82f6]",
      bgColor: "bg-[#dbeafe]",
      action: "volunteer"
    });
  }

  return (
    <div className="min-h-screen pb-6">
      {/* Header */}
      <header className="bg-gradient-to-br from-[#059669] to-[#10b981] text-white px-6 pt-6 pb-8 rounded-b-3xl shadow-md mb-6">
        <h1 className="mb-2 text-2xl font-bold">Comment aider ?</h1>
        <p className="text-sm opacity-90">
          {isVolunteer 
            ? "Merci pour votre engagement ! Retrouvez vos missions ici." 
            : "Chaque geste compte. Découvrez comment vous pouvez faire la différence."}
        </p>
      </header>

      <main className="px-6 space-y-8">
        {/* Help Options Dynamiques */}
        <section>
          <h2 className="mb-4 text-lg font-semibold">Choisissez votre engagement</h2>
          <div className="grid grid-cols-2 gap-3">
            {options.map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  onClick={() => onNavigate && onNavigate(option.action)}
                  className="bg-white border border-border rounded-2xl p-4 hover:shadow-md transition-all active:scale-95 text-left"
                >
                  <div
                    className={`w-12 h-12 ${option.bgColor} rounded-xl flex items-center justify-center mb-3`}
                  >
                    <Icon className={`w-6 h-6 ${option.color}`} />
                  </div>
                  <h3 className="mb-1 text-sm font-semibold">{option.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* ... Le reste du composant (Associations, Testimonial) reste identique ... */}
        {/* Associations Looking for Volunteers */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Associations actives</h2>
            <button 
              onClick={() => onNavigate && onNavigate("associations-list")}
              className="text-sm text-primary hover:underline text-[#059669] font-medium"
            >
              Voir toutes
            </button>
          </div>
          <div className="space-y-3">
            {loading ? (
              <p className="text-sm text-muted-foreground text-center py-4">Chargement...</p>
            ) : (
              associations.slice(0, 3).map((assoc) => (
                <button
                  key={assoc.id}
                  onClick={() => {
                    if (assoc.websiteUrl) {
                      window.open(assoc.websiteUrl, "_blank", "noopener,noreferrer");
                        } else {
                          alert("Aucun site web disponible pour cette association.");
                        }
                  }}
                  className="w-full bg-white border border-border rounded-2xl p-4 hover:shadow-md transition-all active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-12 h-12 bg-[#059669]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Users className="w-6 h-6 text-[#059669]" />
                      </div>
                      <div className="text-left flex-1 min-w-0">
                        <h3 className="mb-2 font-semibold truncate">{assoc.name}</h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <HandHeart className="w-4 h-4" />
                            <span>{assoc.volunteers || 20} bénévoles</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{assoc.nextEvent || "En continu"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0 ml-2" />
                  </div>
                </button>
              ))
            )}
            {!loading && associations.length === 0 && (
               <p className="text-sm text-gray-500 text-center">Aucune association trouvée.</p>
            )}
          </div>
        </section>
        
        {/* ... Sections Testimonial et Info Banner inchangées ... */}
        
      </main>
    </div>
  );
}