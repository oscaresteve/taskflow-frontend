import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface StepProgressProps {
  step: number;
  total: number;
  className?: string;
}

// Arriba del paso y con el número delante: lo primero que se quiere saber de un flujo así es cuánto
// queda, y las barras solas no lo dicen.
export function StepProgress({ step, total, className }: StepProgressProps) {
  const t = useTranslations("common");

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="text-xs text-muted-foreground">{t("stepProgress.counter", { step, total })}</span>
      <div className="flex gap-1.5">
        {Array.from({ length: total }, (_, index) => index + 1).map((s) => (
          <span key={s} className={cn("h-1 w-8 rounded-full", s <= step ? "bg-foreground" : "bg-muted")} />
        ))}
      </div>
    </div>
  );
}
