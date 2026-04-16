import {
  ChevronLeft,
  Shield,
  Eye,
  EyeOff,
  Lock,
  Trash2,
  Download,
  FileText,
  AlertCircle,
  CheckCircle,
  MapPin,
  Bell,
  Camera,
  Smartphone,
} from "lucide-react";

interface PrivacyScreenProps {
  onBack: () => void;
}

export function PrivacyScreen({ onBack }: PrivacyScreenProps) {
  const permissions = [
    {
      id: 1,
      name: "Localisation",
      description: "Pour trouver les services près de vous",
      icon: MapPin,
      enabled: true,
      required: false,
    },
    {
      id: 2,
      name: "Notifications",
      description: "Recevoir les alertes importantes",
      icon: Bell,
      enabled: true,
      required: false,
    },
    {
      id: 3,
      name: "Appareil photo",
      description: "Pour ajouter une photo de profil",
      icon: Camera,
      enabled: false,
      required: false,
    },
    {
      id: 4,
      name: "Stockage",
      description: "Pour fonctionner hors ligne",
      icon: Smartphone,
      enabled: true,
      required: true,
    },
  ];

  const dataCollected = [
    {
      category: "Données de localisation",
      items: [
        "Position GPS approximative (uniquement quand vous utilisez la carte)",
        "Ville et code postal",
      ],
      icon: MapPin,
    },
    {
      category: "Données d'utilisation",
      items: [
        "Services consultés (pour améliorer nos recommandations)",
        "Heures de connexion",
      ],
      icon: Eye,
    },
    {
      category: "Données de profil (optionnelles)",
      items: [
        "Prénom (jamais votre nom complet)",
        "Type de profil (bénéficiaire ou bénévole)",
        "Préférences d'affichage",
      ],
      icon: Shield,
    },
  ];

  const privacyPrinciples = [
    {
      title: "Minimisation des données",
      description:
        "Nous collectons uniquement les données strictement nécessaires au fonctionnement de l'application.",
      icon: "🎯",
    },
    {
      title: "Anonymat garanti",
      description:
        "Aucune donnée permettant de vous identifier personnellement n'est partagée avec les associations.",
      icon: "👤",
    },
    {
      title: "Chiffrement sécurisé",
      description:
        "Toutes vos données sont chiffrées et stockées de manière sécurisée.",
      icon: "🔒",
    },
    {
      title: "Contrôle total",
      description:
        "Vous pouvez consulter, modifier ou supprimer vos données à tout moment.",
      icon: "✅",
    },
  ];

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
          <h1 className="flex-1">Confidentialité</h1>
        </div>
        <p className="text-sm opacity-90 ml-16">Protection de vos données</p>
      </header>

      <main className="px-6 space-y-6">
        {/* Privacy Status */}
        <section>
          <div className="bg-gradient-to-br from-[#d1fae5] to-[#dbeafe] border-2 border-primary/30 rounded-2xl p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="mb-2">Vos données sont protégées</h2>
                <p className="text-sm text-muted-foreground">
                  Solidarité Proximité respecte votre vie privée et ne collecte
                  que le minimum de données nécessaire.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-primary">
              <CheckCircle className="w-4 h-4" />
              <span>Conforme RGPD • Données chiffrées</span>
            </div>
          </div>
        </section>

        {/* Our Principles */}
        <section>
          <h2 className="mb-4">Nos engagements</h2>
          <div className="grid grid-cols-1 gap-3">
            {privacyPrinciples.map((principle) => (
              <div
                key={principle.title}
                className="bg-white border border-border rounded-xl p-4 flex gap-3"
              >
                <div className="text-2xl flex-shrink-0">{principle.icon}</div>
                <div className="flex-1">
                  <h4 className="mb-1">{principle.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    {principle.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Permissions */}
        <section>
          <h2 className="mb-4">Autorisations</h2>
          <div className="bg-white border border-border rounded-2xl overflow-hidden divide-y divide-border">
            {permissions.map((permission) => {
              const Icon = permission.icon;
              return (
                <div
                  key={permission.id}
                  className="px-4 py-4 flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h4>{permission.name}</h4>
                      {permission.required && (
                        <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded">
                          Requis
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {permission.description}
                    </p>
                  </div>
                  <button
                    className={`relative w-14 h-8 rounded-full transition-colors flex-shrink-0 ${
                      permission.enabled ? "bg-primary" : "bg-muted"
                    } ${permission.required && "opacity-50 cursor-not-allowed"}`}
                    disabled={permission.required}
                    aria-label={`${permission.name}: ${permission.enabled ? "activé" : "désactivé"}`}
                  >
                    <div
                      className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${
                        permission.enabled ? "translate-x-7" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Data Collected */}
        <section>
          <h2 className="mb-4">Données collectées</h2>
          <div className="space-y-3">
            {dataCollected.map((data) => {
              const Icon = data.icon;
              return (
                <div
                  key={data.category}
                  className="bg-white border border-border rounded-xl overflow-hidden"
                >
                  <div className="bg-muted px-4 py-3 flex items-center gap-3">
                    <Icon className="w-5 h-5 text-foreground" />
                    <h4>{data.category}</h4>
                  </div>
                  <div className="px-4 py-3">
                    <ul className="space-y-2">
                      {data.items.map((item, index) => (
                        <li
                          key={index}
                          className="text-sm text-muted-foreground flex items-start gap-2"
                        >
                          <span className="text-primary mt-1">•</span>
                          <span className="flex-1">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Data Management */}
        <section>
          <h2 className="mb-4">Gestion de vos données</h2>
          <div className="space-y-3">
            <button className="w-full bg-white border border-border rounded-xl px-4 py-4 flex items-center gap-3 hover:bg-muted/50 transition-colors text-left">
              <div className="w-10 h-10 bg-[#3b82f6]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Download className="w-5 h-5 text-[#3b82f6]" />
              </div>
              <div className="flex-1">
                <h4 className="mb-0.5">Télécharger mes données</h4>
                <p className="text-xs text-muted-foreground">
                  Recevoir une copie de vos données
                </p>
              </div>
            </button>

            <button className="w-full bg-white border border-border rounded-xl px-4 py-4 flex items-center gap-3 hover:bg-muted/50 transition-colors text-left">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <h4 className="mb-0.5">Politique de confidentialité</h4>
                <p className="text-xs text-muted-foreground">
                  Lire le document complet
                </p>
              </div>
            </button>

            <button className="w-full bg-white border-2 border-red-200 rounded-xl px-4 py-4 flex items-center gap-3 hover:bg-red-50 transition-colors text-left">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <h4 className="mb-0.5 text-red-600">Supprimer mon compte</h4>
                <p className="text-xs text-muted-foreground">
                  Effacer définitivement toutes mes données
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Warning */}
        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-amber-900 mb-1">Important</h4>
            <p className="text-sm text-amber-800">
              Cette application est conçue pour aider les personnes en
              difficulté. Elle ne collecte pas d'informations sensibles et ne
              nécessite pas de justificatif d'identité.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground pt-2">
          <p>Dernière mise à jour : 22 décembre 2024</p>
          <p className="mt-1">
            Pour toute question : confidentialite@solidarite-proximite.fr
          </p>
        </div>
      </main>
    </div>
  );
}
