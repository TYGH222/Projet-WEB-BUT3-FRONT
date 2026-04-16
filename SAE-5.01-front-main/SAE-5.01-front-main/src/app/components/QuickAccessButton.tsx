import { LucideIcon } from "lucide-react";

interface QuickAccessButtonProps {
  icon: LucideIcon;
  label: string;
  color: "green" | "blue" | "orange" | "purple" | "red";
  onClick: () => void;
}

export function QuickAccessButton({
  icon: Icon,
  label,
  color,
  onClick,
}: QuickAccessButtonProps) {
  const colorClasses = {
    green: "bg-[#d1fae5] text-[#059669]",
    blue: "bg-[#dbeafe] text-[#3b82f6]",
    orange: "bg-[#fed7aa] text-[#ea580c]",
    purple: "bg-[#e9d5ff] text-[#9333ea]",
    red: "bg-[#fee2e2] text-[#dc2626]",
  };

  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white border border-border hover:shadow-md transition-all active:scale-95"
    >
      <div
        className={`w-16 h-16 rounded-xl flex items-center justify-center ${colorClasses[color]}`}
      >
        <Icon className="w-8 h-8" />
      </div>
      <span className="text-center text-sm leading-tight">{label}</span>
    </button>
  );
}
