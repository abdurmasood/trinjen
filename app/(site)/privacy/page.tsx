import type { Metadata } from "next";
import { LegalPage } from "@/app/_components/legal-page";

export const metadata: Metadata = {
  title: "Trinjen By Saima | Privacy Policy",
  description:
    "How Trinjen By Saima handles personal information when you visit this website, contact us or order a garment.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" lastUpdated="January 2, 2027">
      <h2>About this policy</h2>
      <p>
        This policy explains how Trinjen By Saima (“Trinjen”, “we”, “us”) handles personal
        information when you visit this website, contact us or order a garment.
      </p>

      <h2>Information we receive</h2>
      <ul>
        <li>
          <strong>When you contact us:</strong> your name, email address or phone number, and
          anything you include in your message.
        </li>
        <li>
          <strong>When you order a garment:</strong> the details we need to make and deliver
          it, such as measurements, design preferences, photographs you send, a delivery address
          and payment records.
        </li>
        <li>
          <strong>When you visit the website:</strong> the company that hosts it may process
          technical information, such as your IP address, browser type and the pages requested, to
          deliver the site and keep it secure.
        </li>
      </ul>

      <h2>Website analytics</h2>
      <p>
        We use a service called PostHog to see how people use this website, find errors and make
        the site better. PostHog processes this information for us. It collects:
      </p>
      <ul>
        <li>the pages you visit, how far you scroll, how long you stay and what you click</li>
        <li>
          when you open a WhatsApp, booking or email link, turn a page of the catalogue or choose
          a city at the foot of the page
        </li>
        <li>
          technical details, such as your browser, device, screen size, language and time zone, and
          the website or link that brought you here
        </li>
        <li>your IP address, and the country and city it suggests you are in</li>
        <li>errors that happen in your browser while you use the site</li>
      </ul>
      <p>
        PostHog also records visits, so that we can play them back and see what worked and what
        didn’t. A recording shows the pages as you saw them, including their text, pictures and the
        catalogue, and how you moved, scrolled and clicked. Anything typed into a form field is
        hidden. Recordings don’t show your WhatsApp chats or emails. We keep
        recordings for 30 days.
      </p>

      <h2>Cookies and browser storage</h2>
      <p>
        We don’t use advertising cookies. PostHog sets analytics cookies, with names that start
        with “ph_”, and also saves information in your browser’s local and session storage. These
        hold random IDs that let us tell when visits come from the same browser, and details such
        as the website that first brought you here. The cookies can stay for up to a year after
        your last visit. You can delete them and the stored information in your browser’s settings.
      </p>

      <h2>How we use your information</h2>
      <p>We use personal information to:</p>
      <ul>
        <li>reply to you and arrange consultations</li>
        <li>agree, make, fit and deliver your order</li>
        <li>keep business records and meet our legal obligations</li>
        <li>see how the website is used, fix errors and improve it</li>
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
        <li>artisans and delivery companies working on your order</li>
        <li>
          providers of services such as website hosting, analytics, email, messaging and payments
        </li>
        <li>professional advisers, or authorities when the law requires it</li>
      </ul>
      <p>
        If you message us on WhatsApp, WhatsApp also handles your information under its own
        privacy policy.
      </p>

      <h2>Information across borders</h2>
      <p>
        We take orders in Pakistan and the United Kingdom, and our service providers may work in
        other countries. PostHog handles our website analytics in the United States. Your
        information may therefore be handled outside the country where you live. When it is, we
        follow the legal requirements that apply to the transfer.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep personal information only for as long as we need it to answer you, complete and
        support your order, keep required records and resolve disputes. After that, we delete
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
        <a href="mailto:trinjenbysaima@gmail.com">trinjenbysaima@gmail.com</a>.
      </p>
    </LegalPage>
  );
}
