export function SiteNav() {
  return (
    <nav className="global-nav">
      <div className="nav-group left">
        <a href="#atelier" className="micro-caps nav-link">
          The Atelier
        </a>
        <a href="#commission" className="micro-caps nav-link">
          Commissions
        </a>
        <a href="#contact" className="micro-caps nav-link">
          Contact
        </a>
      </div>
      <div className="nav-group center">
        <a href="#top" className="nav-logo text-pure-white">
          <span>Trinjen</span>
          <span className="nav-logo-byline">By Saima</span>
        </a>
      </div>
      <div className="nav-group right">
        <a href="#commission" className="micro-caps nav-link">
          Begin a Commission
        </a>
      </div>
    </nav>
  );
}
