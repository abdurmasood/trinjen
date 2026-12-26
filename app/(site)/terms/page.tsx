import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/app/_components/legal-page";

export const metadata: Metadata = {
  title: "Trinjen By Saima | Terms of Service",
  description:
    "The terms that cover your use of the Trinjen By Saima website and the commissions you place with us.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" lastUpdated="December 24, 2026">
      <h2>About these terms</h2>
      <p>
        These terms cover your use of this website and the commissions you place with Trinjen By
        Saima (“Trinjen”, “we”, “us”). By using the website, you agree to them. If you don’t
        agree, please don’t use it.
      </p>

      <h2>Consultations and commissions</h2>
      <p>
        This website shows our work and lets you contact us. You can’t place an order or pay
        through it. Asking for a consultation doesn’t commit you or us to a commission.
      </p>
      <p>A commission begins only when we have both agreed the details in writing, including:</p>
      <ul>
        <li>the design, materials and measurements</li>
        <li>the price, any deposit, and when payments are due</li>
        <li>the expected timeline, fittings and delivery</li>
        <li>how alterations, changes, cancellations and refunds will work</li>
      </ul>
      <p>
        Email and WhatsApp messages count as writing. If what we agree for your commission differs
        from these terms, the commission agreement applies.
      </p>

      <h2>Your part in a commission</h2>
      <p>
        Please give us accurate measurements and information, and tell us promptly if anything
        changes. Mistakes in what we’re given can affect the fit, the price or the timeline.
      </p>

      <h2>Handmade work</h2>
      <p>
        Our garments are made by hand, so small variations in color, texture and embroidery are
        natural. Colors can also look different on a screen. This doesn’t affect your rights if a
        garment is faulty or isn’t what we agreed.
      </p>

      <h2>Designs and content</h2>
      <p>
        The designs, photographs, text and branding on this website belong to Trinjen or are used
        with permission. Please don’t copy, publish or sell them without our written consent.
        Buying a garment doesn’t transfer the rights in its design.
      </p>

      <h2>Using this website</h2>
      <p>
        Please don’t misuse the website, disrupt it or try to gain unauthorized access to it. We
        may change it or take it offline, and we can’t promise it will always be available or free
        of errors.
      </p>

      <h2>Other services</h2>
      <p>
        Our WhatsApp link opens a service we don’t control. Its own terms and privacy policy apply
        when you use it.
      </p>

      <h2>Our responsibility to you</h2>
      <p>
        As far as the law allows, we aren’t responsible for losses that neither of us could
        reasonably have expected, or for losses caused by events outside our reasonable control.
      </p>
      <p>
        Nothing in these terms limits any responsibility that can’t be limited by law, or takes
        away the consumer rights you have where you live.
      </p>

      <h2>Privacy</h2>
      <p>
        Our <Link href="/privacy">Privacy Policy</Link> explains how we handle your personal
        information.
      </p>

      <h2>Changes to these terms</h2>
      <p>
        We may update these terms and will change the date at the top when we do. A change won’t
        alter a commission we have already agreed with you.
      </p>

      <h2>Contact</h2>
      <p>
        If you have a question or a concern, write to{" "}
        <a href="mailto:commission@trinjen.com">commission@trinjen.com</a>.
      </p>
    </LegalPage>
  );
}
