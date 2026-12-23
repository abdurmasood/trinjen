import Link from "next/link";

export function SiteNav() {
  return (
    <nav className="global-nav">
      <Link href="/#top" className="nav-logo text-pure-white">
        <span>Trinjen</span>
        <span className="nav-logo-byline">By Saima</span>
      </Link>
    </nav>
  );
}
