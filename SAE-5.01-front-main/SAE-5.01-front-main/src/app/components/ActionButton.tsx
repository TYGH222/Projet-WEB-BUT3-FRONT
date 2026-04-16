import { LucideIcon } from "lucide-react";

interface ActionButtonProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary" | "outline";
  size?: "sm" | "md" | "lg";
}

export function ActionButton({
  icon: Icon,
  label,
  onClick,
  variant = "primary",
  size = "md",
}: ActionButtonProps) {
  const baseClasses =
    "flex items-center justify-center gap-2 rounded-xl transition-all active:scale-95";

  const variantClasses = {
    primary: "bg-primary text-primary-foreground hover:opacity-90 shadow-sm",
    secondary:
      "bg-secondary text-secondary-foreground hover:opacity-90 shadow-sm",
    outline: "bg-white border-2 border-border text-foreground hover:bg-muted",
  };

  const sizeClasses = {
    sm: "px-4 py-2 min-h-[40px]",
    md: "px-6 py-3 min-h-[48px]",
    lg: "px-8 py-4 min-h-[56px]",
  };

  const iconSizes = {
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-7 h-7",
  };

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`}
    >
      <Icon className={iconSizes[size]} />
      <span>{label}</span>
    </button>
  );
}
