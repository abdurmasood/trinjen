import type { ReactNode } from "react";
import "./legal-page.css";

type LegalPageProps = {
  title: string;
  lastUpdated: string;
  children: ReactNode;
};

export function LegalPage({ title, lastUpdated, children }: LegalPageProps) {
  return (
    <main className="legal-page">
      <h1>{title}</h1>
      <p className="micro-caps">Last updated {lastUpdated}</p>
      {children}
    </main>
  );
}
