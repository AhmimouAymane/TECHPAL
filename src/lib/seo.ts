import type { Metadata } from "next";
import { site } from "@/content/site";
import { hideFr, localePath, type Locale } from "@/lib/i18n";

export interface PageSeoOptions {
  locale: Locale;
  path: string; // e.g. "" for home, "/expertise", "/projets/marketplaces"
  title: string;
  description: string;
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
}

export function constructMetadata({
  locale,
  path,
  title,
  description,
  image = "/og.jpg",
  type = "website",
  noindex = false,
}: PageSeoOptions): Metadata {
  const cleanPath = path ? (path.startsWith("/") ? path : `/${path}`) : "";
  const canonicalUrl = `${site.url}${localePath(locale, cleanPath)}`;
  const frUrl = `${site.url}${localePath("fr", cleanPath)}`;
  const enUrl = `${site.url}${localePath("en", cleanPath)}`;

  return {
    title,
    description,
    ...(noindex
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    // Search Console (Google) : jeton de vérification ajouté sur toutes les pages.
    verification: {
      google: "BV-SO6dG7vOCw9ofe6F9sjzSe2Sjy_JcmawdqYFeOEM",
    },
    alternates: {
      canonical: canonicalUrl,
      // FR momentanément redirigé vers EN : seules les URLs EN sont publiées.
      languages: hideFr
        ? { en: enUrl, "x-default": enUrl }
        : { fr: frUrl, en: enUrl, "x-default": frUrl },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: site.fullName,
      locale: locale === "fr" ? "fr_MA" : "en_US",
      type,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
