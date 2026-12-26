import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { Suspense, type ReactNode } from "react";
import { ChatBar } from "@/app/_components/chat-bar";
import { SiteFooter } from "@/app/_components/site-footer";
import { SiteNav } from "@/app/_components/site-nav";
import { SteadyScroll } from "@/app/_components/steady-scroll";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <ReactLenis root options={{ anchors: true, stopInertiaOnNavigate: true }}>
      <SteadyScroll />
      <div className="flex min-h-screen flex-col">
        <SiteNav />
        <div className="grow">{children}</div>
        <SiteFooter />
        {/* An unknown commission's URL is only known on request. */}
        <Suspense>
          <ChatBar />
        </Suspense>
      </div>
    </ReactLenis>
  );
}
