import { playerScope } from "@/lib/nox/playerScope";
import { World, Wardrobe } from "@/components/Nox/Universe";

import AccountMenu from "@/components/Auth/AccountMenu";
import ProductWorkspace from "@/components/Layout/ProductWorkspace";
import ExperienceSettings from "@/components/Settings/ExperienceSettings";
import BetaOnboarding from "@/components/Beta/BetaOnboarding";
import BetaRuntime from "@/components/Beta/BetaRuntime";
import { auth } from "@/auth";
import { getAnalysisEntitlement } from "@/lib/billing/subscriptionStore";
import RitualPreview from "@/components/Diagnostics/RitualPreview";
import { resolveRitualPreview } from "@/lib/nox/ritualRules";
import { notFound } from "next/navigation";

export default async function Home({ searchParams }: { searchParams: Promise<{ ritualPreview?: string }> }) {
  const { ritualPreview } = await searchParams;
  if (ritualPreview) {
    if (!resolveRitualPreview(ritualPreview, process.env.NODE_ENV)) notFound();
    return <RitualPreview />;
  }
  const session = await auth();
  const currentUser = session?.user?.email
    ? {
        name: session.user.name ?? session.user.email.split("@")[0],
        email: session.user.email,
        scope: playerScope(session.user.email.trim().toLocaleLowerCase("fr")),
      }
    : null;
  const entitlement = await getAnalysisEntitlement(
    currentUser?.email.trim().toLocaleLowerCase("fr") ?? null,
  );

  return (
    <World scope={currentUser ? currentUser.scope : "guest"}>
    <main className="safe-page-bottom min-h-screen bg-gray-950 px-3 pt-3 text-white sm:px-6 sm:pt-6 lg:pt-8">
      <BetaRuntime />
      <BetaOnboarding />
      <div className="mx-auto flex max-w-[1500px] flex-col items-center">
        <header className="mb-4 flex w-full items-center justify-between gap-1 border-b border-gray-800/80 pb-3 sm:mb-6 sm:pb-4">
          <div className="flex items-center gap-4">
            <h1 className="sr-only text-3xl font-black md:not-sr-only">Nox</h1>
            <Wardrobe />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ExperienceSettings
              isAuthenticated={Boolean(
                currentUser,
              )}
            />
            <AccountMenu />
          </div>
        </header>

        <ProductWorkspace
          currentUser={currentUser}
          analysisEntitlement={entitlement}
        />
      </div>
    </main>
    </World>
  );
}
