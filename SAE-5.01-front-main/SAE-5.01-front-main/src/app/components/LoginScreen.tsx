import { useState, type FormEvent } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Heart,
  Users,
  HandHeart,
  LogIn,
  ArrowRight,
  User as UserIcon,
  Phone as PhoneIcon,
} from "lucide-react";

import { setCurrentUser } from "../lib/auth";

interface LoginScreenProps {
  onNavigate?: (screen: string) => void;
  onLogin?: () => void;
}

type Mode = "login" | "register";

const API_BASE = "http://localhost:8080";

function normalizeRole(role: unknown): "beneficiary" | "volunteer" | null {
  if (typeof role !== "string") return null;
  const r = role.trim().toUpperCase();
  if (r === "BENEFICIARY" || r === "BENEFICIAIRE") return "beneficiary";
  if (r === "VOLUNTEER" || r === "BENEVOLE") return "volunteer";
  return null;
}

async function readErrorMessage(res: Response): Promise<string> {
  // Spring renvoie souvent un JSON { timestamp, status, error, message, path }
  const contentType = res.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      const data: any = await res.json();
      if (typeof data?.message === "string" && data.message.trim() !== "") {
        return data.message;
      }
      if (typeof data?.error === "string" && data.error.trim() !== "") {
        return data.error;
      }
      return "Erreur serveur";
    }
    const text = await res.text();
    return text?.trim() || "Erreur serveur";
  } catch {
    return "Erreur serveur";
  }
}

export function LoginScreen({ onNavigate, onLogin }: LoginScreenProps) {
  const [mode, setMode] = useState<Mode>("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Champs register
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loginType, setLoginType] = useState<"beneficiary" | "volunteer">(
    "beneficiary",
  );

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canSubmit =
    email.trim() !== "" &&
    password.trim() !== "" &&
    (mode === "login" || fullName.trim() !== "");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const url =
        mode === "login"
          ? `${API_BASE}/api/auth/login`
          : `${API_BASE}/api/auth/register`;

      const body =
        mode === "login"
          ? { email, password, role: loginType }
          : {
              email,
              password,
              fullName,
              phone,
              role: loginType,
            };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const msg = await readErrorMessage(res);

        if (mode === "login") {
          throw new Error(msg || "Email ou mot de passe incorrect");
        }

        throw new Error(msg || "Impossible de créer le compte");
      }

      const user = await res.json();
      console.log(mode === "login" ? "Login OK:" : "Register OK:", user);

      if (mode === "register") {
        setSuccess("Compte créé ✅ Vous pouvez maintenant vous connecter.");
        // On repasse en mode login (en gardant email/password pré-remplis)
        setMode("login");
        // (optionnel) auto-login :
        // onLogin?.();
      } else {
        // ✅ Sécurité côté front : on refuse la connexion si le rôle choisi ne correspond pas
        // (même si le backend a un bug / un compte ancien sans rôle).
        const actual = normalizeRole((user as any)?.role);
        if (actual && actual !== loginType) {
          throw new Error(
            `Rôle incorrect : ce compte est "${
              actual === "volunteer" ? "bénévole" : "bénéficiaire"
            }". ` + `Sélectionnez le bon profil pour vous connecter.`,
          );
        }

        // 🔐 Mémorise l'utilisateur connecté pour les autres écrans (profil, etc.)
        setCurrentUser(user);
        onLogin?.();
      }
    } catch (err: any) {
      setError(err?.message ?? "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-br from-[#059669] to-[#10b981] text-white px-6 pt-8 pb-12 rounded-b-3xl shadow-md">
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <Heart className="w-10 h-10" />
          </div>
          <h1 className="mb-2">Solidarité Proximité</h1>
          <p className="text-sm opacity-90">Ensemble, faisons la différence</p>
        </div>
      </header>

      <main className="flex-1 px-6 -mt-6 pb-6">
        {/* Feedback */}
        {(error || success) && (
          <section className="mb-6">
            <div
              className={`rounded-2xl p-4 border-2 ${
                error
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              }`}
            >
              <p className="text-sm leading-relaxed">{error ?? success}</p>
            </div>
          </section>
        )}
        {/* Login Type Selection */}
        <section className="mb-6">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setLoginType("beneficiary")}
              className={`rounded-2xl p-4 border-2 transition-all ${
                loginType === "beneficiary"
                  ? "bg-white border-primary shadow-md"
                  : "bg-white/50 border-border"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2 ${
                  loginType === "beneficiary" ? "bg-primary/10" : "bg-muted"
                }`}
              >
                <Users
                  className={`w-6 h-6 ${
                    loginType === "beneficiary"
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                />
              </div>
              <h3 className="text-sm mb-1">Bénéficiaire</h3>
              <p className="text-xs text-muted-foreground">
                Accéder aux services
              </p>
            </button>

            <button
              onClick={() => setLoginType("volunteer")}
              className={`rounded-2xl p-4 border-2 transition-all ${
                loginType === "volunteer"
                  ? "bg-white border-primary shadow-md"
                  : "bg-white/50 border-border"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2 ${
                  loginType === "volunteer" ? "bg-[#3b82f6]/10" : "bg-muted"
                }`}
              >
                <HandHeart
                  className={`w-6 h-6 ${
                    loginType === "volunteer"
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

        {/* Login Form */}
        <section className="bg-white border-2 border-border rounded-2xl p-6 mb-6">
          <h2 className="mb-6 text-center">Connexion</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block mb-2 text-sm font-medium">
                Email
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
            </div>

            {/* Forgot Password */}
            <div className="text-right">
              <button
                type="button"
                className="text-sm text-primary hover:underline"
              >
                Mot de passe oublié ?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!canSubmit || loading}
              className={`w-full py-4 rounded-xl transition-all flex items-center justify-center gap-2 ${
                canSubmit
                  ? "bg-primary text-white shadow-lg hover:shadow-xl active:scale-95"
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              }`}
            >
              <LogIn className="w-5 h-5" />
              <span className="font-medium">Se connecter</span>
            </button>
          </form>
        </section>

        {/* Create Account */}
        <section className="text-center">
          <p className="text-sm text-muted-foreground mb-3">
            Vous n'avez pas de compte ?
          </p>
          <button
            onClick={() => onNavigate?.("register")}
            className="w-full bg-white border-2 border-primary text-primary py-4 rounded-xl hover:bg-primary/5 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <span className="font-medium">Créer un compte</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </section>

        {/* Info Banner */}
        <section className="mt-6">
          <div className="bg-gradient-to-r from-[#d1fae5] to-[#dbeafe] border border-primary/20 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <Heart className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="mb-1">Accès anonyme disponible</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Vous pouvez utiliser l'application sans créer de compte.
                  Certaines fonctionnalités nécessitent toutefois une connexion.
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
