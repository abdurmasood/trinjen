import type { Metadata } from "next";
import { LegalPage } from "@/app/_components/legal-page";

export const metadata: Metadata = {
  title: "Trinjen By Saima | Privacy Policy",
  description:
    "How Trinjen By Saima handles personal information when you visit this website, contact us or commission a garment.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" lastUpdated="December 24, 2026">
      <h2>About this policy</h2>
      <p>
        This policy explains how Trinjen By Saima (“Trinjen”, “we”, “us”) handles personal
        information when you visit this website, contact us or commission a garment.
      </p>

      <h2>Information we receive</h2>
      <ul>
        <li>
          <strong>When you contact us:</strong> your name, email address or phone number, and
          anything you include in your message.
        </li>
        <li>
          <strong>When you commission a garment:</strong> the details we need to make and deliver
          it, such as measurements, design preferences, photographs you send, a delivery address
          and payment records.
        </li>
        <li>
          <strong>When you visit the website:</strong> the company that hosts it may process
          technical information, such as your IP address, browser type and the pages requested, to
          deliver the site and keep it secure.
        </li>
      </ul>

      <h2>Cookies and browser storage</h2>
      <p>
        We don’t use advertising or analytics cookies. The home page saves your scroll position in
        your browser’s session storage so that it reloads properly. We don’t receive that
        information, and your browser normally clears it when you close the tab.
      </p>

      <h2>How we use your information</h2>
      <p>We use personal information to:</p>
      <ul>
        <li>reply to you and arrange consultations</li>
        <li>agree, make, fit and deliver your commission</li>
        <li>keep business records and meet our legal obligations</li>
        <li>keep the website secure and resolve disputes</li>
      </ul>
      <p>
        Where the law requires a legal basis, we rely on our agreement with you or the steps you
        ask us to take before one, our legal obligations, our legitimate interest in running and
        protecting our business, or your consent.
      </p>

      <h2>Client photographs and stories</h2>
      <p>
        We publish a client’s name, photograph or story only with their permission. You can
        withdraw that permission at any time by writing to us, and we will remove the material
        from this website.
      </p>

      <h2>Who we share it with</h2>
      <p>We don’t sell your personal information. We share it only when needed with:</p>
      <ul>
        <li>artisans and delivery companies working on your commission</li>
        <li>providers of services such as website hosting, email, messaging and payments</li>
        <li>professional advisers, or authorities when the law requires it</li>
      </ul>
      <p>
        If you message us on WhatsApp, WhatsApp also handles your information under its own
        privacy policy.
      </p>

      <h2>Information across borders</h2>
      <p>
        We take orders in Pakistan and the United Kingdom, and our service providers may work in
        other countries. Your information may therefore be handled outside the country where you
        live. When it is, we follow the legal requirements that apply to the transfer.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep personal information only for as long as we need it to answer you, complete and
        support your commission, keep required records and resolve disputes. After that, we delete
        it or make it anonymous.
      </p>

      <h2>Security</h2>
      <p>
        We take reasonable steps to protect personal information, but no way of sending or storing
        it is completely secure.
      </p>

      <h2>Your rights</h2>
      <p>
        Depending on where you live, you may have the right to see, correct, delete or receive a
        copy of your information, to object to or limit how we use it, and to withdraw your
        consent. To make a request, write to us at the address below.
      </p>
      <p>
        You can also complain to your local data protection authority. In the United Kingdom, that
        is the <a href="https://ico.org.uk/">Information Commissioner’s Office</a>.
      </p>

      <h2>Changes to this policy</h2>
      <p>We may update this policy and will change the date at the top when we do.</p>

      <h2>Contact</h2>
      <p>
        For any question or request about your personal information, write to{" "}
        <a href="mailto:commission@trinjen.com">commission@trinjen.com</a>.
      </p>
    </LegalPage>
  );
}
