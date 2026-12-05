import { useEffect } from "react";

export interface PageMetaConfig {
  title: string;
  description: string;
  canonicalPath?: string;
  ogImage?: string;
  ogType?: "website" | "article";
  noindex?: boolean;
}

export const SITE_URL = (
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SITE_URL) ||
  (typeof process !== "undefined" && process.env?.VITE_SITE_URL) ||
  `https://${
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_FIREBASE_PROJECT_ID) ||
    (typeof process !== "undefined" && process.env?.VITE_FIREBASE_PROJECT_ID) ||
    "genius-champs-preschool"
  }.web.app`
).replace(/\/$/, "");

export const PAGE_META: Record<string, PageMetaConfig> = {
  home: {
    title: "Home | Genius Champ's Pre-School, Pune",
    description:
      "Vibrant, child-centric preschool in Pune nurturing young minds with love, learning, and values through play, moral education, and activities.",
    canonicalPath: "/",
    noindex: false,
  },
  about: {
    title: "About Us | Genius Champ's Pre-School, Pune",
    description:
      "Founded in 2020 by Mrs. Suvarna Bande & Mrs. Kaveri Shinde to nurture little geniuses into future champs with love, learning, and values in Pune.",
    canonicalPath: "/about",
    noindex: false,
  },
  programs: {
    title: "Programs | Genius Champ's Pre-School, Pune",
    description:
      "Play Group, Nursery, Junior KG, and Senior KG programs with age-appropriate milestones, moral values, and joyful learning in Pune.",
    canonicalPath: "/programs",
    noindex: false,
  },
  faculty: {
    title: "Faculty | Genius Champ's Pre-School, Pune",
    description:
      "Meet our caring educators and founders Mrs. Suvarna Bande and Mrs. Kaveri Shinde, dedicated to nurturing curiosity and values in every child.",
    canonicalPath: "/faculty",
    noindex: false,
  },
  admission: {
    title: "Admissions | Genius Champ's Pre-School, Pune",
    description:
      "Admissions open for Play Group, Nursery, Jr KG & Sr KG at our Bharti Vidyapeeth (Katraj) & Ambegaon campuses. Apply online or schedule a visit.",
    canonicalPath: "/admission",
    noindex: false,
  },
  gallery: {
    title: "Gallery | Genius Champ's Pre-School, Pune",
    description:
      "Explore vibrant moments of celebration, art, creative discovery, and classroom joy across our Genius Champ's Pre-School Pune campuses.",
    canonicalPath: "/gallery",
    noindex: false,
  },
  contact: {
    title: "Contact & Branches | Genius Champ's Pre-School, Pune",
    description:
      "Connect with our 2 Pune preschool branches in Bharti Vidyapeeth (Katraj) and Ambegaon. Plan a campus visit or get in touch for admissions.",
    canonicalPath: "/contact",
    noindex: false,
  },
  privacy: {
    title: "Privacy Policy | Genius Champ's Pre-School, Pune",
    description:
      "Privacy policy for Edukids Foundation's Genius Champ's Pre-School, Pune, detailing how we protect applicant, parent, and student data.",
    canonicalPath: "/privacy",
    noindex: false,
  },
  login: {
    title: "Staff Portal Sign In | Genius Champ's Pre-School, Pune",
    description: "Secure staff and principal portal login for Genius Champ's Pre-School, Pune.",
    canonicalPath: "/login",
    noindex: true,
  },
  signup: {
    title: "Staff Registration | Genius Champ's Pre-School, Pune",
    description: "Staff access request registration for Genius Champ's Pre-School, Pune.",
    canonicalPath: "/signup",
    noindex: true,
  },
  admin: {
    title: "Admin Dashboard | Genius Champ's Pre-School, Pune",
    description: "Staff and principal management portal for Genius Champ's Pre-School, Pune.",
    canonicalPath: "/admin",
    noindex: true,
  },
  notFound: {
    title: "Page Not Found | Genius Champ's Pre-School, Pune",
    description: "The requested page could not be found. Return to Genius Champ's Pre-School homepage.",
    noindex: true,
  },
};

/**
 * Checks if a given pathname belongs to a private route that must not be indexed.
 */
export function isPrivateRoute(path: string): boolean {
  const normalized = path.toLowerCase().split("?")[0].replace(/\/+$/, "") || "/";
  return (
    normalized === "/login" ||
    normalized.startsWith("/login/") ||
    normalized === "/signup" ||
    normalized.startsWith("/signup/") ||
    normalized === "/admin" ||
    normalized.startsWith("/admin/")
  );
}

export function usePageMeta({
  title,
  description,
  canonicalPath,
  ogImage = "/og-image.jpg",
  ogType = "website",
  noindex,
}: PageMetaConfig) {
  useEffect(() => {
    // 1. document.title
    document.title = title;

    // Helper: upsert <meta> tag
    const setMeta = (attrName: "name" | "property", attrValue: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attrName, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    // Helper: upsert <link> tag
    const setLink = (rel: string, href: string) => {
      let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement("link");
        el.setAttribute("rel", rel);
        document.head.appendChild(el);
      }
      el.setAttribute("href", href);
    };

    // 2. Meta Description
    setMeta("name", "description", description);

    // 3. Canonical Link
    const currentPath =
      canonicalPath || (typeof window !== "undefined" ? window.location.pathname : "/");
    const cleanPath = currentPath.startsWith("/") ? currentPath : `/${currentPath}`;
    const canonicalUrl = `${SITE_URL}${cleanPath === "/" ? "" : cleanPath}`;
    setLink("canonical", canonicalUrl || SITE_URL);

    // 4. OpenGraph tags
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonicalUrl || SITE_URL);
    setMeta("property", "og:type", ogType);

    const fullImageUrl = ogImage.startsWith("http")
      ? ogImage
      : `${SITE_URL}${ogImage.startsWith("/") ? ogImage : `/${ogImage}`}`;
    setMeta("property", "og:image", fullImageUrl);

    // 5. Twitter Card tags
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", fullImageUrl);

    // 6. Robots: noindex / index
    const shouldNoindex =
      noindex !== undefined
        ? noindex
        : isPrivateRoute(typeof window !== "undefined" ? window.location.pathname : "");

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (shouldNoindex) {
      if (!robotsMeta) {
        robotsMeta = document.createElement("meta");
        robotsMeta.setAttribute("name", "robots");
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute("content", "noindex, nofollow");
    } else {
      if (!robotsMeta) {
        robotsMeta = document.createElement("meta");
        robotsMeta.setAttribute("name", "robots");
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute("content", "index, follow");
    }
  }, [title, description, canonicalPath, ogImage, ogType, noindex]);
}
