import { useState, useEffect } from "react";
import { ArrowLeft, Calendar, MapPin, Users, CheckCircle2 } from "lucide-react";
import { getCurrentUser } from "../lib/auth";

// Adaptez l'interface selon votre entité Mission Java
interface Mission {
  id: number;
  title: string;
  description?: string;
  startTime: string; // ISO Date string
  endTime: string;
  location: string;
  maxVolunteers: number;
  association?: {
    name: string;
  };
}

interface AvailableMissionsProps {
  onBack: () => void;
}

export function AvailableMissionsScreen({ onBack }: AvailableMissionsProps) {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [participatingIds, setParticipatingIds] = useState<number[]>([]);
  
  const user = getCurrentUser();

  useEffect(() => {
    // Récupérer les missions disponibles (status = 'open')
    fetch("http://localhost:8080/api/missions")
      .then((res) => res.json())
      .then((data) => {
        setMissions(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleParticipate = (missionId: number) => {
    if (!user) return;

    fetch(`http://localhost:8080/api/missions/${missionId}/participate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id }),
    })
      .then((res) => {
        if (res.ok) {
          // Ajouter l'ID à la liste locale des participations pour feedback visuel immédiat
          setParticipatingIds([...participatingIds, missionId]);
          alert("Inscription validée !");
        } else {
          alert("Erreur lors de l'inscription.");
        }
      })
      .catch((err) => console.error(err));
  };

  // Formatage simple de la date
  const formatDate = (dateStr: string) => {
    if(!dateStr) return "Date non définie";
    const date = new Date(dateStr);
    return date.toLocaleDateString("fr-FR", { day: 'numeric', month: 'long', hour: '2-digit', minute:'2-digit' });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      <header className="bg-white px-6 pt-6 pb-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Missions disponibles</h1>
        </div>
      </header>

      <main className="px-6 py-6 space-y-4">
        {loading ? (
          <p className="text-center text-gray-500 mt-10">Recherche de missions...</p>
        ) : missions.length === 0 ? (
           <p className="text-center text-gray-500 mt-10">Aucune mission disponible pour le moment.</p>
        ) : (
          missions.map((mission) => {
            const isParticipating = participatingIds.includes(mission.id);
            
            return (
              <div
                key={mission.id}
                className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col gap-3"
              >
                <div>
                  <div className="flex justify-between items-start">
                     <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium mb-2 inline-block">
                        {mission.association?.name || "Association"}
                     </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{mission.title}</h3>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>{formatDate(mission.startTime)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span>{mission.location || "Lieu à confirmer"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span>Max {mission.maxVolunteers} bénévoles</span>
                    </div>
                </div>

                <button
                  onClick={() => handleParticipate(mission.id)}
                  disabled={isParticipating}
                  className={`mt-2 w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${
                    isParticipating
                      ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                      : "bg-[#059669] text-white hover:bg-[#047857] active:scale-[0.98]"
                  }`}
                >
                  {isParticipating ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" /> Inscrits
                    </>
                  ) : (
                    "Participer"
                  )}
                </button>
              </div>
            );
          })
        )}
      </main>
    </div>
  );
}