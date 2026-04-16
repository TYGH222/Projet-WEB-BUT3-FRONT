import { useState } from "react";
import {
  ChevronLeft,
  Euro,
  Heart,
  Shield,
  CheckCircle,
  CreditCard,
  Smartphone,
  Building,
  Info,
} from "lucide-react";

interface DonationScreenProps {
  onBack: () => void;
}

export function DonationScreen({ onBack }: DonationScreenProps) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [selectedAssociation, setSelectedAssociation] = useState<number | null>(
    null,
  );
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);

  const predefinedAmounts = [5, 10, 20, 50, 100];

  const associations = [
    {
      id: 1,
      name: "Restos du Cœur",
      description: "Aide alimentaire et accompagnement",
      icon: "🍽️",
    },
    {
      id: 2,
      name: "Secours Populaire",
      description: "Solidarité et insertion",
      icon: "🤝",
    },
    {
      id: 3,
      name: "Médecins du Monde",
      description: "Soins médicaux gratuits",
      icon: "🏥",
    },
    {
      id: 4,
      name: "Toutes les associations",
      description: "Répartir équitablement",
      icon: "❤️",
    },
  ];

  const paymentMethods = [
    {
      id: "card",
      name: "Carte bancaire",
      icon: CreditCard,
      description: "Paiement sécurisé",
    },
    {
      id: "mobile",
      name: "Paiement mobile",
      icon: Smartphone,
      description: "Apple Pay, Google Pay",
    },
    {
      id: "transfer",
      name: "Virement",
      icon: Building,
      description: "Virement bancaire",
    },
  ];

  const handleAmountClick = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value);
    setSelectedAmount(null);
  };

  const getFinalAmount = () => {
    if (customAmount) return parseFloat(customAmount);
    if (selectedAmount) return selectedAmount;
    return 0;
  };

  const canProceed = () => {
    return (
      getFinalAmount() > 0 &&
      selectedAssociation !== null &&
      paymentMethod !== null
    );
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
          <h1 className="flex-1">Faire un don</h1>
        </div>
        <p className="text-sm opacity-90 ml-16">Soutenez les associations</p>
      </header>

      <main className="px-6 space-y-6">
        {/* Impact Info */}
        <div className="bg-gradient-to-br from-[#d1fae5] to-[#dbeafe] border-2 border-primary/30 rounded-2xl p-5">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center flex-shrink-0">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="mb-1">Votre don fait la différence</h2>
              <p className="text-sm text-muted-foreground">
                100% de votre don va directement aux associations
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-primary">
            <Shield className="w-4 h-4" />
            <span>Paiement sécurisé • Reçu fiscal automatique</span>
          </div>
        </div>

        {/* Amount Selection */}
        <section>
          <h2 className="mb-4">Montant du don</h2>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {predefinedAmounts.map((amount) => (
              <button
                key={amount}
                onClick={() => handleAmountClick(amount)}
                className={`py-6 rounded-2xl border-2 transition-all ${
                  selectedAmount === amount
                    ? "bg-primary border-primary text-white shadow-lg scale-105"
                    : "bg-white border-border hover:border-primary hover:shadow-md"
                }`}
              >
                <div className="text-2xl font-bold">{amount}€</div>
              </button>
            ))}
          </div>

          {/* Custom Amount */}
          <div className="bg-white border-2 border-border rounded-2xl p-4">
            <label className="block mb-2 text-sm">Montant personnalisé</label>
            <div className="relative">
              <input
                type="number"
                value={customAmount}
                onChange={(e) => handleCustomAmountChange(e.target.value)}
                placeholder="Entrez un montant"
                className="w-full px-4 py-4 pr-12 border-2 border-border rounded-xl focus:border-primary focus:outline-none text-lg"
                min="1"
              />
              <Euro className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
            </div>
          </div>
        </section>

        {/* Impact Examples */}
        {getFinalAmount() > 0 && (
          <div className="bg-[#dbeafe] border border-[#3b82f6]/20 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-[#3b82f6] flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-[#1e40af] mb-2">Impact de votre don :</h4>
                <ul className="space-y-1 text-sm text-[#1e40af]">
                  {getFinalAmount() >= 5 && <li>• 1 repas chaud offert</li>}
                  {getFinalAmount() >= 10 && (
                    <li>• 3 jours de produits d'hygiène</li>
                  )}
                  {getFinalAmount() >= 20 && <li>• 1 consultation médicale</li>}
                  {getFinalAmount() >= 50 && (
                    <li>• 1 semaine d'hébergement d'urgence</li>
                  )}
                  {getFinalAmount() >= 100 && (
                    <li>• 1 mois d'accompagnement social</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Association Selection */}
        <section>
          <h2 className="mb-4">Choisir l'association</h2>
          <div className="space-y-3">
            {associations.map((assoc) => (
              <button
                key={assoc.id}
                onClick={() => setSelectedAssociation(assoc.id)}
                className={`w-full rounded-2xl p-4 border-2 transition-all text-left ${
                  selectedAssociation === assoc.id
                    ? "bg-primary/5 border-primary shadow-md"
                    : "bg-white border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="text-3xl flex-shrink-0">{assoc.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="mb-0.5">{assoc.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {assoc.description}
                    </p>
                  </div>
                  {selectedAssociation === assoc.id && (
                    <CheckCircle className="w-6 h-6 text-primary flex-shrink-0" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Payment Method */}
        <section>
          <h2 className="mb-4">Moyen de paiement</h2>
          <div className="space-y-3">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              return (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={`w-full rounded-2xl p-4 border-2 transition-all text-left ${
                    paymentMethod === method.id
                      ? "bg-primary/5 border-primary shadow-md"
                      : "bg-white border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6 text-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="mb-0.5">{method.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        {method.description}
                      </p>
                    </div>
                    {paymentMethod === method.id && (
                      <CheckCircle className="w-6 h-6 text-primary flex-shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Tax Deduction Info */}
        {getFinalAmount() > 0 && (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4">
            <h4 className="text-amber-900 mb-2 flex items-center gap-2">
              <Info className="w-5 h-5" />
              Avantage fiscal
            </h4>
            <p className="text-sm text-amber-800">
              Votre don de <strong>{getFinalAmount()}€</strong> ne vous coûtera
              réellement que{" "}
              <strong>{(getFinalAmount() * 0.34).toFixed(2)}€</strong> après
              déduction fiscale (66% de réduction d'impôt).
            </p>
          </div>
        )}

        {/* Confirm Button */}
        <button
          disabled={!canProceed()}
          className={`w-full py-5 rounded-2xl transition-all ${
            canProceed()
              ? "bg-primary text-white shadow-lg hover:shadow-xl active:scale-95"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <Heart className="w-6 h-6" />
            <span className="font-medium">
              {canProceed()
                ? `Donner ${getFinalAmount()}€`
                : "Sélectionnez un montant"}
            </span>
          </div>
        </button>

        {/* Security Note */}
        <div className="text-center text-xs text-muted-foreground space-y-1 pt-2">
          <p className="flex items-center justify-center gap-2">
            <Shield className="w-4 h-4" />
            Paiement 100% sécurisé et crypté
          </p>
          <p>Vous recevrez un reçu fiscal par email</p>
        </div>
      </main>
    </div>
  );
}
