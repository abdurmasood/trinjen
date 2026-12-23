import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import type { ReactNode } from "react";
import { SiteFooter } from "@/app/_components/site-footer";
import { SiteNav } from "@/app/_components/site-nav";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <ReactLenis root options={{ anchors: true, stopInertiaOnNavigate: true }}>
      <div className="flex min-h-screen flex-col">
        <SiteNav />
        <div className="grow">{children}</div>
        <SiteFooter />
      </div>
    </ReactLenis>
  );
}
