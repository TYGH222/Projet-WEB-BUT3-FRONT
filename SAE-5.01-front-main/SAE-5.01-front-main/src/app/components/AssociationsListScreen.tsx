import { useState, useEffect } from "react";
import { ArrowLeft, Users, HandHeart, Calendar } from "lucide-react";

// Interface mise à jour avec websiteUrl
interface Association {
  id: number;
  name: string;
  description: string;
  websiteUrl?: string; // <--- Ajout du champ pour la redirection
  volunteers?: number;
  nextEvent?: string;
}

interface AssociationsListProps {
  onBack: () => void;
}

export function AssociationsListScreen({ onBack }: AssociationsListProps) {
  const [associations, setAssociations] = useState<Association[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:8080/api/associations")
      .then((res) => res.json())
      .then((data) => {
        setAssociations(data);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      {/* Header avec bouton retour */}
      <header className="bg-white px-6 pt-6 pb-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Toutes les associations</h1>
        </div>
      </header>

      <main className="px-6 py-6 space-y-4">
        {loading ? (
          <p className="text-center text-gray-500 mt-10">Chargement des associations...</p>
        ) : (
          associations.map((assoc) => (
            <button
              key={assoc.id}
              // Gestion du clic pour ouvrir le site web
              onClick={() => {
                if (assoc.websiteUrl) {
                  window.open(assoc.websiteUrl, "_blank", "noopener,noreferrer");
                } else {
                  alert("Aucun site web disponible pour cette association.");
                }
              }}
              // Classes CSS : w-full et text-left sont importants car c'est un <button>
              className="w-full text-left bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
            >
              <div className="flex items-start gap-4">
                {/* Icône par défaut (Pas de photo) */}
                <div className="w-14 h-14 bg-[#059669]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Users className="w-7 h-7 text-[#059669]" />
                </div>
                
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{assoc.name}</h3>
                  <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                    {assoc.description || "Aucune description disponible."}
                  </p>
                  
                  <div className="flex flex-wrap gap-3 text-xs text-gray-600">
                    <div className="bg-gray-100 px-2 py-1 rounded-md flex items-center gap-1.5">
                      <HandHeart className="w-3.5 h-3.5" />
                      <span>{assoc.volunteers || 20} bénévoles</span>
                    </div>
                    <div className="bg-gray-100 px-2 py-1 rounded-md flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{assoc.nextEvent || "En continu"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </button>
          ))
        )}
      </main>
    </div>
  );
}