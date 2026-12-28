import Link from "next/link";
import AnalysisAccess from "@/components/Analysis/AnalysisAccess";
import FirstGame from "@/components/Academy/FirstGame";

export const metadata = { title: "Ma première partie avec Nox" };

export default function GamePage() {
  return <main className="mx-auto max-w-5xl px-3 pb-10 text-white">
    <header className="flex items-center justify-between gap-2 text-sm">
      <Link href="/academy" className="inline-flex min-h-11 items-center font-bold text-indigo-200">← Académie</Link>
      <span className="text-teal-200">Entraînement · Sans classement</span>
    </header>
    <AnalysisAccess training><FirstGame /></AnalysisAccess>
  </main>;
}
