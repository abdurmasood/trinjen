import type { ReactNode } from "react";

function FooterHeading({ children }: { children: ReactNode }) {
  return <div className="micro-caps mb-[8px] text-[#666]">{children}</div>;
}

function FooterLink({ children }: { children: ReactNode }) {
  return (
    <a href="#" className="micro-caps nav-link">
      {children}
    </a>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-col">
        <FooterHeading>Locations</FooterHeading>
        <FooterLink>Lahore</FooterLink>
        <FooterLink>London (By Appt)</FooterLink>
        <FooterLink>Dubai (By Appt)</FooterLink>
      </div>
      <div className="footer-col">
        <FooterHeading>Inquiries</FooterHeading>
        <FooterLink>commission@trinjen.com</FooterLink>
        <FooterLink>press@trinjen.com</FooterLink>
      </div>
      <div className="footer-col">
        <FooterHeading>Legal</FooterHeading>
        <FooterLink>Terms of Service</FooterLink>
        <FooterLink>Privacy Policy</FooterLink>
        <div className="micro-caps mt-auto">© 2024 Trinjen By Saima</div>
      </div>
    </footer>
  );
}
