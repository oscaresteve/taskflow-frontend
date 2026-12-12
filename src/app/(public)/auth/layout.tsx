import { getTranslations } from "next-intl/server";
import { ColorSchemeToggle } from "@/components/common/color-scheme-toggle";
import TaskflowLogo from "@/components/layout/taskflow-logo";

// Chrome compartido de las dos pantallas de entrada. La marca y el tema van en el mismo sitio que
// en el onboarding —arriba y en la esquina— para que las tres primeras pantallas del proyecto se
// lean como la misma pantalla, y para que se pueda probar el tema oscuro antes de tener cuenta.
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("auth");

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center gap-8 py-10">
      <div className="absolute top-4 right-4">
        <ColorSchemeToggle />
      </div>
      <div className="flex flex-col items-center gap-2">
        <TaskflowLogo />
        <p className="text-sm text-muted-foreground">{t("authLayout.tagline")}</p>
      </div>
      {children}
    </main>
  );
}
