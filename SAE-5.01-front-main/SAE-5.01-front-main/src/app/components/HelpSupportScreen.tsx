import {
  ChevronLeft,
  HelpCircle,
  Phone,
  Mail,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  MapPin,
  Heart,
  User,
  Shield,
  Bell,
} from "lucide-react";
import { useState } from "react";

interface HelpSupportScreenProps {
  onBack: () => void;
}

export function HelpSupportScreen({ onBack }: HelpSupportScreenProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const emergencyContacts = [
    {
      id: 1,
      name: "Urgence 115",
      description: "Hébergement d'urgence",
      number: "115",
      icon: "🏠",
      color: "from-red-500 to-red-600",
    },
    {
      id: 2,
      name: "SAMU Social",
      description: "Aide médicale et sociale",
      number: "01 45 45 67 89",
      icon: "🚑",
      color: "from-blue-500 to-blue-600",
    },
    {
      id: 3,
      name: "Croix Rouge",
      description: "Assistance 24h/24",
      number: "08 00 85 88 26",
      icon: "❤️",
      color: "from-rose-500 to-rose-600",
    },
  ];

  const faqCategories = [
    {
      category: "Utilisation de l'application",
      icon: User,
      questions: [
        {
          id: 1,
          question: "Comment trouver un service près de moi ?",
          answer:
            "Allez dans l'onglet \"Carte\" en bas de l'écran. L'application utilisera votre position pour afficher les services à proximité. Vous pouvez également utiliser les filtres pour choisir le type de service (repas, douche, hébergement, etc.).",
        },
        {
          id: 2,
          question: "Comment ajouter un lieu en favori ?",
          answer:
            "Sur la page d'un service, appuyez sur l'icône ❤️ en haut à droite. Vous retrouverez tous vos favoris dans la section \"Mes lieux favoris\" de votre profil.",
        },
        {
          id: 3,
          question: "L'application fonctionne-t-elle sans connexion ?",
          answer:
            "Oui ! Les informations des services que vous avez consultés sont disponibles hors ligne. Cependant, pour la géolocalisation en temps réel et les horaires mis à jour, une connexion internet est recommandée.",
        },
      ],
    },
    {
      category: "Services disponibles",
      icon: MapPin,
      questions: [
        {
          id: 4,
          question: "Quels types de services sont proposés ?",
          answer:
            "L'application référence 6 types de services : Repas chauds, Douches et hygiène, Hébergement d'urgence, Distribution de vêtements, Soins médicaux, et Points d'eau potable. Tous sont gratuits et accessibles sans condition.",
        },
        {
          id: 5,
          question: "Les horaires sont-ils à jour ?",
          answer:
            'Les horaires sont mis à jour régulièrement par les associations partenaires. Si vous constatez une erreur, vous pouvez la signaler via le bouton "Signaler" sur la fiche du service.',
        },
        {
          id: 6,
          question: "Comment signaler un nouveau service ?",
          answer:
            "Dans l'onglet \"Je veux aider\", vous pouvez proposer d'ajouter un nouveau service. Nous vérifions chaque suggestion avant de l'ajouter à l'application.",
        },
      ],
    },
    {
      category: "Bénévolat et aide",
      icon: Heart,
      questions: [
        {
          id: 7,
          question: "Comment devenir bénévole ?",
          answer:
            "Rendez-vous dans l'onglet \"Je veux aider\" pour découvrir les missions disponibles. Vous pouvez vous inscrire directement via l'application ou contacter l'association de votre choix.",
        },
        {
          id: 8,
          question: "Puis-je faire un don ?",
          answer:
            'Oui ! Dans la section "Je veux aider", vous trouverez des options pour faire des dons (argent, vêtements, nourriture) aux associations partenaires. Chaque don compte !',
        },
      ],
    },
    {
      category: "Confidentialité et sécurité",
      icon: Shield,
      questions: [
        {
          id: 9,
          question: "Mes données sont-elles protégées ?",
          answer:
            "Absolument. Nous ne collectons que les données strictement nécessaires au fonctionnement de l'application. Vos informations personnelles ne sont jamais partagées avec des tiers. Consultez notre politique de confidentialité pour plus de détails.",
        },
        {
          id: 10,
          question: "Puis-je utiliser l'application de manière anonyme ?",
          answer:
            "Oui. Vous pouvez utiliser toutes les fonctionnalités de recherche de services sans créer de compte. Un compte est uniquement nécessaire pour sauvegarder vos favoris et participer au bénévolat.",
        },
      ],
    },
  ];

  const toggleFaq = (id: number) => {
    setOpenFaq(openFaq === id ? null : id);
  };

  return (
    <div className="min-h-screen pb-6">
      {/* Header */}
      <header className="bg-gradient-to-br from-[#059669] to-[#10b981] text-white px-6 pt-6 pb-6 rounded-b-3xl shadow-md mb-6">
        <div className="flex items-center gap-4 mb-2">
          <button
            onClick={onBack}
            className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm hover:bg-white/30 transition-colors"
            aria-label="Retour"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="flex-1">Aide et support</h1>
        </div>
        <p className="text-sm opacity-90 ml-16">
          Nous sommes là pour vous aider
        </p>
      </header>

      <main className="px-6 space-y-6">
        {/* Emergency Contacts */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Phone className="w-5 h-5 text-red-600" />
            <h2>Numéros d'urgence</h2>
          </div>
          <div className="space-y-3">
            {emergencyContacts.map((contact) => (
              <a
                key={contact.id}
                href={`tel:${contact.number}`}
                className="block bg-white border-2 border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className={`bg-gradient-to-r ${contact.color} px-4 py-3 flex items-center gap-3`}
                >
                  <div className="text-3xl">{contact.icon}</div>
                  <div className="flex-1 text-white">
                    <h3 className="mb-0.5">{contact.name}</h3>
                    <p className="text-sm opacity-90">{contact.description}</p>
                  </div>
                </div>
                <div className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Phone className="w-5 h-5 text-foreground" />
                    <span className="text-lg">{contact.number}</span>
                  </div>
                  <span className="text-sm text-primary">Appeler</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Contact Support */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <MessageCircle className="w-5 h-5 text-primary" />
            <h2>Nous contacter</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button className="bg-[#3b82f6] text-white rounded-2xl p-4 flex flex-col items-center gap-2 hover:bg-[#3b82f6]/90 transition-colors">
              <Mail className="w-6 h-6" />
              <span className="text-sm">Email</span>
            </button>
            <button className="bg-primary text-white rounded-2xl p-4 flex flex-col items-center gap-2 hover:bg-primary/90 transition-colors">
              <MessageCircle className="w-6 h-6" />
              <span className="text-sm">Chat</span>
            </button>
          </div>
        </section>

        {/* FAQ */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-primary" />
            <h2>Questions fréquentes</h2>
          </div>

          <div className="space-y-4">
            {faqCategories.map((category) => {
              const CategoryIcon = category.icon;
              return (
                <div key={category.category}>
                  <div className="flex items-center gap-2 mb-3">
                    <CategoryIcon className="w-4 h-4 text-muted-foreground" />
                    <h3 className="text-sm text-muted-foreground">
                      {category.category}
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {category.questions.map((faq) => {
                      const isOpen = openFaq === faq.id;
                      return (
                        <div
                          key={faq.id}
                          className="bg-white border border-border rounded-xl overflow-hidden"
                        >
                          <button
                            onClick={() => toggleFaq(faq.id)}
                            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-muted/30 transition-colors"
                          >
                            <span className="flex-1">{faq.question}</span>
                            {isOpen ? (
                              <ChevronUp className="w-5 h-5 text-primary flex-shrink-0" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                            )}
                          </button>
                          {isOpen && (
                            <div className="px-4 pb-4 pt-0">
                              <p className="text-sm text-muted-foreground leading-relaxed">
                                {faq.answer}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Help Card */}
        <div className="bg-[#dbeafe] border-2 border-[#3b82f6]/20 rounded-2xl p-4">
          <p className="text-sm text-[#1e40af]">
            💬 Vous ne trouvez pas de réponse ? Contactez-nous directement via
            email ou chat. Nous répondons en moins de 24h.
          </p>
        </div>
      </main>
    </div>
  );
}
