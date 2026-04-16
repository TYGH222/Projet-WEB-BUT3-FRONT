import { useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Heart,
  Users,
  HandHeart,
  UserPlus,
  ArrowLeft,
  User,
  CheckCircle2,
} from "lucide-react";

import { setCurrentUser } from "../lib/auth";

interface RegisterScreenProps {
  onNavigate?: (screen: string) => void;
  onRegister?: () => void;
}

export function RegisterScreen({
  onNavigate,
  onRegister,
}: RegisterScreenProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [accountType, setAccountType] = useState<"beneficiary" | "volunteer">(
    "beneficiary",
  );
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    if (!acceptTerms) {
      setError("Vous devez accepter les conditions d'utilisation");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          fullName: formData.name,
          role: accountType,
          phone: "",
        }),
      });

      if (!res.ok) {
        let msg = "Erreur lors de l'inscription";
        try {
          const text = await res.text();
          if (text) msg = text;
        } catch {}
        throw new Error(msg);
      }

      const user = await res.json();
      console.log("Register OK:", user);

      // 🔐 Auto-login après création de compte : on stocke l'utilisateur
      setCurrentUser(user);

      onRegister?.();
    } catch (err: any) {
      setError(err.message ?? "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  const canSubmit =
    formData.name.trim() !== "" &&
    formData.email.trim() !== "" &&
    formData.password.trim() !== "" &&
    formData.confirmPassword.trim() !== "" &&
    formData.password === formData.confirmPassword &&
    acceptTerms;

  const passwordsMatch = formData.password === formData.confirmPassword;
  const showPasswordMismatch =
    formData.confirmPassword !== "" && !passwordsMatch;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-br from-[#059669] to-[#10b981] text-white px-6 pt-8 pb-12 rounded-b-3xl shadow-md">
        <button
          onClick={() => onNavigate?.("login")}
          className="flex items-center gap-2 mb-6 hover:opacity-80 transition-opacity"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Retour</span>
        </button>

        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <UserPlus className="w-10 h-10" />
          </div>
          <h1 className="mb-2">Créer un compte</h1>
          <p className="text-sm opacity-90">
            Rejoignez la communauté solidaire
          </p>
        </div>
      </header>

      <main className="flex-1 px-6 -mt-6 pb-6">
        {/* Feedback */}
        {error && (
          <section className="mb-6">
            <div className="rounded-2xl p-4 border-2 bg-red-50 border-red-200 text-red-700">
              <p className="text-sm leading-relaxed">{error}</p>
            </div>
          </section>
        )}
        {/* Account Type Selection */}
        <section className="mb-6">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAccountType("beneficiary")}
              className={`rounded-2xl p-4 border-2 transition-all ${
                accountType === "beneficiary"
                  ? "bg-white border-primary shadow-md"
                  : "bg-white/50 border-border"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2 ${
                  accountType === "beneficiary" ? "bg-primary/10" : "bg-muted"
                }`}
              >
                <Users
                  className={`w-6 h-6 ${
                    accountType === "beneficiary"
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                />
              </div>
              <h3 className="text-sm mb-1">Bénéficiaire</h3>
              <p className="text-xs text-muted-foreground">Accéder aux services</p>
            </button>

            <button
              type="button"
              onClick={() => setAccountType("volunteer")}
              className={`rounded-2xl p-4 border-2 transition-all ${
                accountType === "volunteer"
                  ? "bg-white border-primary shadow-md"
                  : "bg-white/50 border-border"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2 ${
                  accountType === "volunteer" ? "bg-[#3b82f6]/10" : "bg-muted"
                }`}
              >
                <HandHeart
                  className={`w-6 h-6 ${
                    accountType === "volunteer"
                      ? "text-[#3b82f6]"
                      : "text-muted-foreground"
                  }`}
                />
              </div>
              <h3 className="text-sm mb-1">Bénévole</h3>
              <p className="text-xs text-muted-foreground">Aider les autres</p>
            </button>
          </div>
        </section>


        {/* Registration Form */}
        <section className="bg-white border-2 border-border rounded-2xl p-6 mb-6">
          <h2 className="mb-6 text-center">Informations du compte</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Input */}
            <div>
              <label htmlFor="name" className="block mb-2 text-sm font-medium">
                Nom complet
              </label>
              <div className="relative">
                <input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Jean Martin"
                  className="w-full px-4 py-4 pl-12 border-2 border-border rounded-xl focus:border-primary focus:outline-none transition-colors"
                  required
                />
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              </div>
            </div>

            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block mb-2 text-sm font-medium">
                Email
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="votre.email@exemple.fr"
                  className="w-full px-4 py-4 pl-12 border-2 border-border rounded-xl focus:border-primary focus:outline-none transition-colors"
                  required
                />
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="password"
                className="block mb-2 text-sm font-medium"
              >
                Mot de passe
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full px-4 py-4 pl-12 pr-12 border-2 border-border rounded-xl focus:border-primary focus:outline-none transition-colors"
                  required
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                Minimum 8 caractères
              </p>
            </div>

            {/* Confirm Password Input */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block mb-2 text-sm font-medium"
              >
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
                  placeholder="••••••••"
                  className={`w-full px-4 py-4 pl-12 pr-12 border-2 rounded-xl focus:outline-none transition-colors ${
                    showPasswordMismatch
                      ? "border-destructive focus:border-destructive"
                      : "border-border focus:border-primary"
                  }`}
                  required
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={
                    showConfirmPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {showPasswordMismatch && (
                <p className="text-xs text-destructive mt-1.5">
                  Les mots de passe ne correspondent pas
                </p>
              )}
              {passwordsMatch && formData.confirmPassword !== "" && (
                <p className="text-xs text-primary mt-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Les mots de passe correspondent
                </p>
              )}
            </div>

            {/* Terms and Conditions */}
            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-1 w-5 h-5 rounded border-2 border-border text-primary focus:ring-2 focus:ring-primary/20"
                />
                <span className="text-sm text-muted-foreground leading-relaxed">
                  J'accepte les{" "}
                  <button
                    type="button"
                    className="text-primary hover:underline"
                  >
                    conditions d'utilisation
                  </button>{" "}
                  et la{" "}
                  <button
                    type="button"
                    className="text-primary hover:underline"
                  >
                    politique de confidentialité
                  </button>
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!canSubmit}
              className={`w-full py-4 rounded-xl transition-all flex items-center justify-center gap-2 ${
                canSubmit
                  ? "bg-primary text-white shadow-lg hover:shadow-xl active:scale-95"
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              }`}
            >
              <UserPlus className="w-5 h-5" />
              <span className="font-medium">Créer mon compte</span>
            </button>
          </form>
        </section>

        {/* Login Link */}
        <section className="text-center">
          <p className="text-sm text-muted-foreground mb-3">
            Vous avez déjà un compte ?
          </p>
          <button
            onClick={() => onNavigate?.("login")}
            className="text-primary hover:underline font-medium"
          >
            Se connecter
          </button>
        </section>

        {/* Info Banner */}
        <section className="mt-6">
          <div className="bg-gradient-to-r from-[#d1fae5] to-[#dbeafe] border border-primary/20 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <Heart className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="mb-1">Protection de vos données</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Vos informations personnelles sont protégées et ne seront
                  jamais partagées sans votre consentement.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground mt-8">
          <p>Solidarité Proximité</p>
          <p>Version 1.0.0 • SAÉ S5.01 2024</p>
        </div>
      </main>
    </div>
  );
}
