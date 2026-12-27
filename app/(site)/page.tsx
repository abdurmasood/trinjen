import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_URL } from "@/app/site";
import { Archive } from "./_sections/archive";
import { Catalogue } from "./_sections/catalogue";
import { Consultation } from "./_sections/consultation";
import { Hero } from "./_sections/hero";
import { HomeEntrance } from "./_sections/home-entrance";
import { HomeReveal } from "./_sections/home-reveal";
import { Manifesto } from "./_sections/manifesto";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Tells search engines the site's name and who is behind it.
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Trinjen By Saima",
      alternateName: "Trinjen",
      url: `${SITE_URL}/`,
    },
    {
      "@type": "Organization",
      name: "Trinjen By Saima",
      alternateName: "Trinjen",
      description: SITE_DESCRIPTION,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/images/logo.png`,
      email: "trinjenbysaima@gmail.com",
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <HomeEntrance>
        <Hero />
      </HomeEntrance>
      <HomeReveal>
        <Manifesto />
        <Archive />
        <Catalogue />
        <Consultation />
      </HomeReveal>
    </>
  );
}
