import Link from "next/link";
import { LiquidArrowLink } from "./liquid-arrow-link";

export function SiteNav() {
  return (
    <nav className="global-nav">
      {/* Empty on purpose: balances the right side so the logo stays centred. */}
      <div className="nav-group left" />
      <div className="nav-group center">
        <Link href="/#top" className="nav-logo text-pure-white">
          <span>Trinjen</span>
          <span className="nav-logo-byline">By Saima</span>
        </Link>
      </div>
      <div className="nav-group right">
        <LiquidArrowLink href="/#consultation" className="micro-caps">
          Talk To Us
        </LiquidArrowLink>
      </div>
    </nav>
  );
}
