import type { ReactNode } from "react";

export default function AcademyLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-gray-950 text-white">{children}</div>;
}
