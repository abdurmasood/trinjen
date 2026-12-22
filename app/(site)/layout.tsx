import type { ReactNode } from "react";
import { SiteFooter } from "@/app/_components/site-footer";
import { SiteNav } from "@/app/_components/site-nav";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteNav />
      {children}
      <SiteFooter />
    </>
  );
}
