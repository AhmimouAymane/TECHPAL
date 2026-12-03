export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

/**
 * Réglage temporaire (direction, oct. 2026) : seule la version anglaise est
 * accessible au public, le contenu français étant en révision. Le FR reste
 * entièrement dans le code : repasser cette valeur à false (et ajuster les
 * redirections de next.config.ts) pour remettre le français en ligne.
 */
export const hideFr = true as const;

/** Locales affichées au public (sélecteurs, sitemap). */
export const publicLocales = (hideFr ? ["en"] : locales) as readonly Locale[];

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/**
 * Slugs anglais des pages dont le dossier est en français.
 * /en/projects est servi par app/[locale]/projets (rewrite dans next.config.ts)
 * et /en/projets redirige en 301 vers /en/projects.
 */
export const enSlugs: Record<string, string> = {
  projets: "projects",
  produits: "hardware",
  "a-propos": "about",
  ia: "ai",
};

/** Traduit le premier segment d'un chemin (sans locale) vers la langue voulue. */
function translateSegment(segment: string, locale: Locale): string {
  if (locale === "en") return enSlugs[segment] ?? segment;
  return Object.keys(enSlugs).find((fr) => enSlugs[fr] === segment) ?? segment;
}

/**
 * Builds a public URL from an internal (French-folder) path.
 * localePath("en", "/projets/sirh#top") -> "/en/projects/sirh#top"
 */
export function localePath(locale: Locale, path = ""): string {
  const clean = path.replace(/^\/+/, "");
  if (!clean) return `/${locale}`;
  const [, first = "", rest = ""] = clean.match(/^([^/?#]*)(.*)$/) ?? [];
  return `/${locale}/${translateSegment(first, locale)}${rest}`;
}

/** Internal (French-folder) first segment of a public pathname: /en/projects/x -> "projets" */
export function routeSegment(pathname: string): string {
  return translateSegment(pathname.split("/")[2] ?? "", "fr");
}

/** Swap the locale segment of a pathname, e.g. /fr/projets -> /en/projects */
export function withLocale(pathname: string, locale: Locale): string {
  const parts = (pathname || "/").split("?")[0].split("/");
  if (isLocale(parts[1] ?? "")) parts[1] = locale;
  else parts.splice(1, 0, locale);
  if (parts[2]) parts[2] = translateSegment(translateSegment(parts[2], "fr"), locale);
  return parts.join("/") || `/${locale}`;
}
