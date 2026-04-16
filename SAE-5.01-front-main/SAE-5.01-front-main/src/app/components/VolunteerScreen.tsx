import { useState } from "react";
import {
  ChevronLeft,
  HandHeart,
  Clock,
  CheckCircle,
  Calendar,
  MapPin,
  Heart,
  Users,
  Utensils,
  Home,
  Briefcase,
  GraduationCap,
  Info,
  Star,
} from "lucide-react";

interface VolunteerScreenProps {
  onBack: () => void;
}

export function VolunteerScreen({ onBack }: VolunteerScreenProps) {
  const [selectedActivities, setSelectedActivities] = useState<number[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<number[]>([]);
  const [selectedAssociation, setSelectedAssociation] = useState<number | null>(
    null,
  );
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const activities = [
    {
      id: 1,
      name: "Distribution de repas",
      icon: Utensils,
      description: "Aide aux maraudes",
      color: "text-[#dc2626]",
      bgColor: "bg-[#fee2e2]",
    },
    {
      id: 2,
      name: "Accompagnement",
      icon: Users,
      description: "Aide administrative",
      color: "text-[#3b82f6]",
      bgColor: "bg-[#dbeafe]",
    },
    {
      id: 3,
      name: "Hébergement d'urgence",
      icon: Home,
      description: "Gestion des centres",
      color: "text-[#059669]",
      bgColor: "bg-[#d1fae5]",
    },
    {
      id: 4,
      name: "Collecte de dons",
      icon: Briefcase,
      description: "Vêtements, nourriture",
      color: "text-[#f59e0b]",
      bgColor: "bg-[#fef3c7]",
    },
  ];

  const schedules = [
    { id: 1, day: "Lundi - Vendredi", time: "Matin (8h-12h)" },
    { id: 2, day: "Lundi - Vendredi", time: "Après-midi (14h-18h)" },
    { id: 3, day: "Week-end", time: "Journée (9h-17h)" },
    { id: 4, day: "Soirées", time: "Maraudes (19h-22h)" },
  ];

  const associations = [
    {
      id: 1,
      name: "Restos du Cœur",
      volunteers: 45,
      icon: "🍽️",
      nextTraining: "15 Jan. 2025",
    },
    {
      id: 2,
      name: "Secours Populaire",
      volunteers: 32,
      icon: "🤝",
      nextTraining: "20 Jan. 2025",
    },
    {
      id: 3,
      name: "Médecins du Monde",
      volunteers: 28,
      icon: "🏥",
      nextTraining: "25 Jan. 2025",
    },
  ];

  const toggleActivity = (id: number) => {
    setSelectedActivities((prev) =>
      prev.includes(id) ? prev.filter((actId) => actId !== id) : [...prev, id],
    );
  };

  const toggleSchedule = (id: number) => {
    setSelectedSchedule((prev) =>
      prev.includes(id) ? prev.filter((schId) => schId !== id) : [...prev, id],
    );
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const canProceed = () => {
    return (
      formData.name.trim() !== "" &&
      formData.email.trim() !== "" &&
      formData.phone.trim() !== "" &&
      selectedActivities.length > 0 &&
      selectedSchedule.length > 0 &&
      selectedAssociation !== null
    );
  };

  return (
    <div className="min-h-screen pb-6">
      {/* Header */}
      <header className="bg-gradient-to-br from-[#3b82f6] to-[#60a5fa] text-white px-6 pt-6 pb-6 rounded-b-3xl shadow-md mb-6">
        <div className="flex items-center gap-4 mb-2">
          <button
            onClick={onBack}
            className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm hover:bg-white/30 transition-colors"
            aria-label="Retour"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="flex-1">Devenir bénévole</h1>
        </div>
        <p className="text-sm opacity-90 ml-16">Donnez de votre temps</p>
      </header>

      <main className="px-6 space-y-6">
        {/* Info Banner */}
        <div className="bg-gradient-to-br from-[#dbeafe] to-[#e0e7ff] border-2 border-[#3b82f6]/30 rounded-2xl p-5">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 bg-[#3b82f6] rounded-xl flex items-center justify-center flex-shrink-0">
              <HandHeart className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="mb-1">Rejoignez la communauté</h2>
              <p className="text-sm text-muted-foreground">
                Aucune expérience requise • Formation offerte
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#3b82f6]">
            <Star className="w-4 h-4" />
            <span>+200 bénévoles actifs dans votre région</span>
          </div>
        </div>

        {/* Contact Information */}
        <section>
          <h2 className="mb-4">Vos coordonnées</h2>
          <div className="space-y-3">
            <div className="bg-white border-2 border-border rounded-2xl p-4">
              <label className="block mb-2 text-sm font-medium">
                Nom complet
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Entrez votre nom"
                className="w-full px-4 py-3 border-2 border-border rounded-xl focus:border-primary focus:outline-none"
              />
            </div>

            <div className="bg-white border-2 border-border rounded-2xl p-4">
              <label className="block mb-2 text-sm font-medium">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="votre.email@exemple.fr"
                className="w-full px-4 py-3 border-2 border-border rounded-xl focus:border-primary focus:outline-none"
              />
            </div>

            <div className="bg-white border-2 border-border rounded-2xl p-4">
              <label className="block mb-2 text-sm font-medium">
                Téléphone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="06 12 34 56 78"
                className="w-full px-4 py-3 border-2 border-border rounded-xl focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Activity Selection */}
        <section>
          <h2 className="mb-4">Activités qui vous intéressent</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Sélectionnez une ou plusieurs activités
          </p>
          <div className="grid grid-cols-2 gap-3">
            {activities.map((activity) => {
              const Icon = activity.icon;
              const isSelected = selectedActivities.includes(activity.id);
              return (
                <button
                  key={activity.id}
                  onClick={() => toggleActivity(activity.id)}
                  className={`rounded-2xl p-4 border-2 transition-all text-left relative ${
                    isSelected
                      ? "bg-primary/10 border-primary shadow-md"
                      : "bg-white border-border hover:border-primary/50"
                  }`}
                >
                  <div
                    className={`w-12 h-12 ${activity.bgColor} rounded-xl flex items-center justify-center mb-3`}
                  >
                    <Icon className={`w-6 h-6 ${activity.color}`} />
                  </div>
                  <h3 className="mb-1 text-sm">{activity.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {activity.description}
                  </p>
                  {isSelected && (
                    <CheckCircle className="w-6 h-6 text-primary absolute top-4 right-4" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Schedule Selection */}
        <section>
          <h2 className="mb-4">Vos disponibilités</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Choisissez vos créneaux disponibles
          </p>
          <div className="space-y-3">
            {schedules.map((schedule) => {
              const isSelected = selectedSchedule.includes(schedule.id);
              return (
                <button
                  key={schedule.id}
                  onClick={() => toggleSchedule(schedule.id)}
                  className={`w-full rounded-2xl p-4 border-2 transition-all text-left ${
                    isSelected
                      ? "bg-primary/5 border-primary shadow-md"
                      : "bg-white border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isSelected ? "bg-primary" : "bg-muted"
                      }`}
                    >
                      <Clock
                        className={`w-6 h-6 ${isSelected ? "text-white" : "text-foreground"}`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="mb-0.5">{schedule.day}</h4>
                      <p className="text-sm text-muted-foreground">
                        {schedule.time}
                      </p>
                    </div>
                    {isSelected && (
                      <CheckCircle className="w-6 h-6 text-primary flex-shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Association Selection */}
        <section>
          <h2 className="mb-4">Choisir une association</h2>
          <div className="space-y-3">
            {associations.map((assoc) => {
              const isSelected = selectedAssociation === assoc.id;
              return (
                <button
                  key={assoc.id}
                  onClick={() => setSelectedAssociation(assoc.id)}
                  className={`w-full rounded-2xl p-4 border-2 transition-all text-left ${
                    isSelected
                      ? "bg-primary/5 border-primary shadow-md"
                      : "bg-white border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-3xl flex-shrink-0">{assoc.icon}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="mb-1">{assoc.name}</h3>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{assoc.volunteers} bénévoles</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <GraduationCap className="w-4 h-4" />
                          <span>{assoc.nextTraining}</span>
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle className="w-6 h-6 text-primary flex-shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Formation Info */}
        <div className="bg-gradient-to-r from-[#fef3c7] to-[#fde68a] border-2 border-amber-300 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <GraduationCap className="w-6 h-6 text-amber-700 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="mb-1 text-amber-900">Formation gratuite</h3>
              <p className="text-sm text-amber-800 leading-relaxed">
                Une demi-journée de formation vous sera proposée pour vous
                accompagner dans vos premières missions. Aucune expérience
                préalable n'est nécessaire !
              </p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          disabled={!canProceed()}
          className={`w-full py-5 rounded-2xl transition-all ${
            canProceed()
              ? "bg-[#3b82f6] text-white shadow-lg hover:shadow-xl active:scale-95"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <HandHeart className="w-6 h-6" />
            <span className="font-medium">
              {canProceed()
                ? "Envoyer ma candidature"
                : "Remplissez tous les champs"}
            </span>
          </div>
        </button>

        {/* Privacy Note */}
        <div className="text-center text-xs text-muted-foreground space-y-1 pt-2">
          <p className="flex items-center justify-center gap-2">
            <Heart className="w-4 h-4" />
            Vos données sont protégées et confidentielles
          </p>
          <p>Vous serez contacté sous 48h maximum</p>
        </div>
      </main>
    </div>
  );
}
