import { useEffect } from "react";
import { SEO, SITE_URL, absoluteUrl } from "./config.js";

function upsertMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLink(rel, href, extras = {}) {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
  Object.entries(extras).forEach(([name, value]) => {
    if (value != null) el.setAttribute(name, value);
  });
}

function buildStructuredData() {
  const imageUrl = absoluteUrl(SEO.image);
  const sameAs = Object.values(SEO.social).filter(Boolean);

  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SEO.siteName,
      description: SEO.description,
      inLanguage: SEO.language,
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profile`,
      url: SITE_URL,
      name: SEO.title,
      description: SEO.description,
      inLanguage: SEO.language,
      mainEntity: { "@id": `${SITE_URL}/#person` },
      isPartOf: { "@id": `${SITE_URL}/#website` },
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: SEO.person.name,
      givenName: SEO.person.givenName,
      familyName: SEO.person.familyName,
      jobTitle: SEO.person.jobTitle,
      description: SEO.description,
      url: SITE_URL,
      image: {
        "@type": "ImageObject",
        url: imageUrl,
        width: SEO.imageWidth,
        height: SEO.imageHeight,
        caption: SEO.imageAlt,
      },
      email: `mailto:${SEO.email}`,
      nationality: SEO.country,
      knowsAbout: SEO.person.knowsAbout,
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: SEO.person.alumniOf,
        url: "https://www.neduet.edu.pk/",
      },
      worksFor: {
        "@type": "Organization",
        name: "Freelance / Open to Opportunities",
      },
      sameAs,
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${SITE_URL}/#projects`,
      name: "Engineering Projects by Salwa Sheikh",
      itemListElement: SEO.projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "CreativeWork",
          name: project.name,
          description: project.description,
          keywords: project.keywords.join(", "),
          author: { "@id": `${SITE_URL}/#person` },
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "@id": `${SITE_URL}/#breadcrumbs`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: SITE_URL,
        },
        ...SEO.sections.map((section, index) => ({
          "@type": "ListItem",
          position: index + 2,
          name: section.name,
          item: `${SITE_URL}/#${section.id}`,
        })),
      ],
    },
  ];
}

export default function SeoHead() {
  useEffect(() => {
    const imageUrl = absoluteUrl(SEO.image);

    document.documentElement.lang = SEO.language;

    document.title = SEO.title;
    upsertMeta("name", "description", SEO.description);
    upsertMeta("name", "keywords", SEO.keywords);
    upsertMeta("name", "author", SEO.author);
    upsertMeta("name", "robots", "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");
    upsertMeta("name", "googlebot", "index, follow");
    upsertMeta("name", "theme-color", SEO.themeColor);
    upsertMeta("name", "color-scheme", "dark");
    upsertMeta("name", "format-detection", "telephone=no");

    upsertMeta("property", "og:type", "profile");
    upsertMeta("property", "og:site_name", SEO.siteName);
    upsertMeta("property", "og:title", SEO.title);
    upsertMeta("property", "og:description", SEO.description);
    upsertMeta("property", "og:url", SITE_URL);
    upsertMeta("property", "og:locale", SEO.locale);
    upsertMeta("property", "og:image", imageUrl);
    upsertMeta("property", "og:image:secure_url", imageUrl);
    upsertMeta("property", "og:image:alt", SEO.imageAlt);
    upsertMeta("property", "og:image:width", String(SEO.imageWidth));
    upsertMeta("property", "og:image:height", String(SEO.imageHeight));
    upsertMeta("property", "profile:first_name", SEO.person.givenName);
    upsertMeta("property", "profile:last_name", SEO.person.familyName);

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", SEO.title);
    upsertMeta("name", "twitter:description", SEO.description);
    upsertMeta("name", "twitter:image", imageUrl);
    upsertMeta("name", "twitter:image:alt", SEO.imageAlt);

    upsertLink("canonical", SITE_URL);
    upsertLink("alternate", SITE_URL, { hreflang: SEO.language });
    upsertLink("icon", "/favicon.svg", { type: "image/svg+xml" });
    upsertLink("apple-touch-icon", absoluteUrl(SEO.image));

    const jsonLdId = "portfolio-jsonld";
    let script = document.getElementById(jsonLdId);
    if (!script) {
      script = document.createElement("script");
      script.id = jsonLdId;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(buildStructuredData());

    return () => {
      script?.remove();
    };
  }, []);

  return null;
}
