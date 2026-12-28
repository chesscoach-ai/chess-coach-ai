import Link from "next/link";
import AcademyExperience from "@/components/Academy/AcademyExperience";
import { getAcademyAccess } from "@/lib/academy/access";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata = { title: "Les premiers pas — Académie Nox" };

export default async function AcademyPage({ searchParams }: { searchParams: Promise<{ start?: string | string[] }> }) {
  const firstMove = (await searchParams).start === "first";
  const access = await getAcademyAccess().catch(() => null);
  if (!access?.allowed) {
    return <main className="mx-auto max-w-lg px-4 py-10 text-white">
      <section className="space-y-4 rounded-2xl border border-gray-800 bg-gray-900 p-6">
        <h1 className="text-xl font-extrabold">{access ? "Ta partie passe en premier" : "L’Académie se prépare"}</h1>
        <p className="text-gray-300">{access ? "Les leçons sont mises en pause pendant une partie en ligne. Tu pourras reprendre après le résultat." : "Nous n’avons pas pu vérifier que tu peux accéder aux leçons. Réessaie dans un instant."}</p>
        <Link href={access ? "/?mode=multiplayer&kind=online" : "/academy"} className="inline-flex min-h-12 items-center rounded-xl bg-indigo-600 px-4 font-bold">{access ? "Revenir à ma partie" : "Réessayer"}</Link>
        <Link href="/?mode=progression" className="block min-h-11 text-sm font-bold text-indigo-300">Retour à Progresser</Link>
      </section>
    </main>;
  }
  return <AcademyExperience key={JSON.stringify([access.scope, firstMove])} firstMove={firstMove} scope={access.scope} authenticated={access.authenticated} />;
}
