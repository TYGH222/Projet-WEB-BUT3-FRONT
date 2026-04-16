export type UserRole = "BENEFICIARY" | "VOLUNTEER" | "ADMIN";

export interface AuthUser {
  id: string;
  fullName?: string | null;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  role?: UserRole | null;
  createdAt?: string | null; // ISO string
}

const STORAGE_KEY = "solidariteProximite.currentUser";

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function getCurrentUser(): AuthUser | null {
  return safeParse<AuthUser>(localStorage.getItem(STORAGE_KEY));
}

export function setCurrentUser(user: AuthUser): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearCurrentUser(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function roleLabel(role: UserRole | null | undefined): string {
  switch (role) {
    case "VOLUNTEER":
      return "Bénévole";
    case "ADMIN":
      return "Administrateur";
    case "BENEFICIARY":
    default:
      return "Bénéficiaire";
  }
}

export function formatMemberSince(createdAtIso?: string | null): string {
  if (!createdAtIso) return "—";
  const d = new Date(createdAtIso);
  if (Number.isNaN(d.getTime())) return "—";

  // Exemple attendu : "nov. 2024"
  return new Intl.DateTimeFormat("fr-FR", {
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatVolunteerHours(minutes?: number | null): string {
  if (minutes == null || Number.isNaN(minutes)) return "0h";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs <= 0) return `${mins}min`;
  if (mins <= 0) return `${hrs}h`;
  return `${hrs}h${String(mins).padStart(2, "0")}`;
}
