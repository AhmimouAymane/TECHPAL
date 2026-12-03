import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { Narrative } from "@/components/sections/Narrative";
import { NeuralHero } from "@/components/ia/NeuralHero";
import fr from "@/content/fr";
import en from "@/content/en";
import { site } from "@/content/site";
import { isLocale, locales, localePath } from "@/lib/i18n";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

import { constructMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = locale === "fr" ? fr : en;
  return constructMetadata({
    locale,
    path: "/expertise",
    title: dict.meta.expertise.title,
    description: dict.meta.expertise.description,
    noindex: true,
  });
}

export default async function ExpertisePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = locale === "fr" ? fr : en;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: locale === "fr" ? "Accueil" : "Home", item: `${site.url}/${locale}` },
          { "@type": "ListItem", position: 2, name: locale === "fr" ? "Expertise" : "Expertise", item: `${site.url}/${locale}/expertise` },
        ],
      },
      ...dict.services.items.map((item) => ({
        "@type": "Service",
        name: item.title,
        description: item.desc,
        serviceType: item.title,
        url: `${site.url}/${locale}/expertise#pratiques`,
        provider: { "@id": `${site.url}/#organization` },
        areaServed: { "@type": "Country", name: "Morocco" },
      })),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <NeuralHero
        kicker={dict.services.kicker}
        title={dict.services.title}
        intro={dict.services.intro}
        words={dict.services.heroWords}
        hint={dict.services.heroHint}
        ctaLabel={dict.cta.button}
        ctaHref={`/${locale}/contact`}
        secondaryLabel={`${dict.services.anchor} ↓`}
        secondaryHref={`/${locale}/expertise#pratiques`}
      />
      <section id="pratiques" className="scroll-mt-24 border-t border-line py-20 md:py-28">
        <Container className="grid gap-6 md:grid-cols-2">
          {dict.services.items.map((item, i) => {
            const href = "href" in item && item.href ? localePath(locale, item.href) : null;
            return (
              <Reveal key={item.n} delay={i * 0.04}>
                <article className="flex h-full flex-col rounded-[var(--radius-site)] border border-line bg-card p-8 transition-colors hover:border-ink/30 md:p-10">
                  <span className="label text-accent">({item.n})</span>
                  <h2 className="display display-md mt-5">{item.title}</h2>
                  <p className="mt-3 max-w-[44ch] text-muted">{item.desc}</p>
                  <ul className="mt-8 space-y-3 border-t border-line pt-8 text-sm">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-3 text-ink/80">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                  {href && (
                    <Link
                      href={href}
                      className="link-line mt-8 text-sm font-medium transition-colors hover:text-ink"
                    >
                      {locale === "fr" ? "Page dédiée : " : "Dedicated page: "}
                      {item.title}
                      <span aria-hidden className="ml-2">→</span>
                    </Link>
                  )}
                </article>
              </Reveal>
            );
          })}
        </Container>
      </section>
      <Narrative dict={dict} />
    </>
  );
}
