import { hasWorkspaces } from "@/lib/api/workspaces.server";
import { redirect } from "next/navigation";
import { OnboardingFlow } from "./_components/onboarding-flow";
import { OnboardingLogoutButton } from "./_components/onboarding-logout-button";
import TaskflowLogo from "@/components/layout/taskflow-logo";
import { ColorSchemeToggle } from "@/components/common/color-scheme-toggle";
import { getCurrentUser } from "@/lib/api/auth.server";

export default async function OnboardingPage() {
  if (await hasWorkspaces()) {
    redirect("/my-space");
  }
  // El proxy ya garantiza sesión aquí; si aun así no hay usuario, la salida es volver a entrar, no
  // pintar la pantalla vacía.
  const me = await getCurrentUser();
  if (!me) {
    redirect("/auth/sign-in");
  }

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center gap-8 py-10">
      <div className="absolute top-4 right-4 flex items-center">
        <ColorSchemeToggle />
        <OnboardingLogoutButton />
      </div>
      <TaskflowLogo />
      <OnboardingFlow name={me.firstName} />
    </main>
  );
}
