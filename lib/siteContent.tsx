"use client";

/*
 * Client-side content store.
 *
 * The public sections read their editable content from here instead of directly
 * from `content.ts`. The source of truth is the FastAPI backend (`GET /api/content`);
 * `content.ts` provides the defaults and `localStorage` is an offline cache.
 *
 * Rendering strategy (SSR-safe): defaults are rendered on the server and on the
 * first client paint so the markup matches and hydration never mismatches. After
 * mount we swap in the cached copy (instant) and then the freshest API copy. If
 * the API is unreachable, we keep the cache/defaults so the site never breaks.
 */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  services as defaultServices,
  partners as defaultPartners,
  projects as defaultProjects,
  statPlaceholders,
  contacts as defaultContacts,
  qrCodes as defaultQrCodes,
  team as defaultTeam,
  socials as defaultSocials,
  type ContactType,
  type SocialNetwork,
} from "@/lib/content";
import { fetchContent } from "@/lib/api";
import { locRo, type LocalizedText } from "@/lib/i18n/content";

// Localizable fields are `{ ro, ru, en }` — the admin edits all three, and the component
// resolves the active language with `loc()` (lib/i18n/content). A bare string is still
// tolerated at runtime (legacy data) and treated as Romanian-only.
export type StatItem = { id: string; value: string; label: LocalizedText };
export type ServiceItem = {
  id: string;
  name: LocalizedText;
  desc: LocalizedText;
  price: LocalizedText;
  estimatorOnly?: boolean;
};
/**
 * A team member. `name` is a proper noun (single string). `role`/`bio` are localized.
 * `photo` is a bundled asset or an uploaded path; with none set the card falls back to its
 * gradient avatar. Each social URL is optional — the card shows an icon only for the ones
 * that are set.
 */
export type TeamItem = {
  id: string;
  name: string;
  role: LocalizedText;
  bio: LocalizedText;
  photo: string;
  website: string;
  linkedin: string;
  instagram: string;
  facebook: string;
  github: string;
};
export type SocialItem = { id: string; type: SocialNetwork; url: string };
export type ContactItem = { id: string; type: ContactType; value: string };
/** A QR code (see `QrCode` in lib/content.ts) — shown only once `image` is set. */
export type QrCodeItem = { id: string; label: LocalizedText; url: string; image: string };
export type PartnerItem = {
  id: string;
  name: string;
  /** Bundled asset (`/partners/…`) or an uploaded logo (`/api/uploads/…`). */
  logo: string;
  url: string;
  /** Screenshot of the partner's site, revealed on hover (shown outright on mobile). */
  preview: string;
};

/** A delivered project on the /04 grid. `name` is a proper noun; `tag`/`desc` are localized. */
export type ProjectItem = {
  id: string;
  name: string;
  tag: LocalizedText;
  desc: LocalizedText;
  url: string;
  appStore: string;
  playStore: string;
  images: string[];
  /** A capture of the whole site, top to bottom, that /portofoliu's screen scrolls through.
   *  Optional at runtime: older caches and payloads have no key at all. */
  fullPage?: string;
  /** The project’s interactive demo: a manifest (`/projects/demo/<id>/demo.json`, lib/siteDemo.ts)
   *  of a few pages with their links and buttons. Optional at runtime, like `fullPage`. */
  demo?: string;
};

export type SiteData = {
  stats: StatItem[];
  /** Single source for the /03 cards and the /07 estimator (name + price). */
  services: ServiceItem[];
  team: TeamItem[];
  projects: ProjectItem[];
  socials: SocialItem[];
  partners: PartnerItem[];
  contacts: ContactItem[];
  /** QR codes added in the admin (contact tab); empty = no QR block anywhere. */
  qrCodes: QrCodeItem[];
};

/** Baseline content — stats and team start blank (they are placeholders). */
export const defaultSiteData: SiteData = {
  stats: statPlaceholders.map((s) => ({ id: s.id, value: "", label: locRo("") })),
  services: defaultServices.map((s) => ({ ...s })),
  team: defaultTeam.map((t) => ({ ...t })),
  projects: defaultProjects.map((p) => ({ ...p, images: [...p.images] })),
  socials: defaultSocials.map((s) => ({ ...s })),
  partners: defaultPartners.map((p) => ({ ...p })),
  contacts: defaultContacts.map((c) => ({ ...c })),
  qrCodes: defaultQrCodes.map((q) => ({ ...q, label: { ...q.label } })),
};

export const SITE_DATA_KEY = "tbs_site_data";

/**
 * Merge stored overrides on top of the defaults. Every list is add/remove-able
 * in the admin, so a saved list fully replaces its default (we can't key-merge
 * onto defaults without resurrecting removed items). A missing key falls back to
 * the default list, which keeps old/partial saved data from breaking the site.
 */
/**
 * A saved member with no photograph of their own keeps the BUNDLED one, matched by id.
 *
 * This is a field fallback, not the key-merge the note above rejects: it only ever reads the
 * saved list, so a member the owner deleted stays deleted and nothing is resurrected. What it
 * fixes is the case where a member exists in both and the owner has simply never uploaded a
 * picture — before this, the shipped asset was shadowed by an empty string and the card fell
 * back to its gradient initial while the file sat unused in `public/`.
 *
 * Uploading a photograph in the admin still wins outright, as it must.
 */
function withBundledPhotos(saved: TeamItem[]): TeamItem[] {
  let patched = false;
  const out = saved.map((m) => {
    if (typeof m.photo === "string" && m.photo.trim() !== "") return m;
    const bundled = defaultSiteData.team.find((d) => d.id === m.id);
    if (!bundled?.photo) return m;
    patched = true;
    return { ...m, photo: bundled.photo };
  });
  // The SAME array back when nothing needed filling, so `mergeSiteData` still hands the caller
  // the default list itself rather than a copy of it — which is what the merge has always
  // promised, and what a test pins by identity.
  return patched ? out : saved;
}

export function mergeSiteData(overrides: Partial<SiteData> | null | undefined): SiteData {
  if (!overrides) return defaultSiteData;
  return {
    stats: overrides.stats ?? defaultSiteData.stats,
    services: overrides.services ?? defaultSiteData.services,
    team: withBundledPhotos(overrides.team ?? defaultSiteData.team),
    projects: overrides.projects ?? defaultSiteData.projects,
    socials: overrides.socials ?? defaultSiteData.socials,
    partners: overrides.partners ?? defaultSiteData.partners,
    contacts: overrides.contacts ?? defaultSiteData.contacts,
    qrCodes: overrides.qrCodes ?? defaultSiteData.qrCodes,
  };
}

export function loadSiteData(): SiteData {
  if (typeof window === "undefined") return defaultSiteData;
  try {
    const raw = window.localStorage.getItem(SITE_DATA_KEY);
    return mergeSiteData(raw ? (JSON.parse(raw) as Partial<SiteData>) : null);
  } catch {
    return defaultSiteData;
  }
}

export function saveSiteData(data: SiteData) {
  try {
    window.localStorage.setItem(SITE_DATA_KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable — ignore in this UI-only phase */
  }
}

export function clearSiteData() {
  try {
    window.localStorage.removeItem(SITE_DATA_KEY);
  } catch {
    /* ignore */
  }
}

const SiteContentContext = createContext<SiteData>(defaultSiteData);

/**
 * Provides merged content to the tree. Renders defaults on the server and on the
 * first client paint (so markup matches). After mount it: (1) shows the
 * localStorage cache instantly, (2) fetches the live document from the API and
 * swaps it in, caching it for offline use. If the API is unreachable the cache
 * (or defaults) stays in place. Also listens for edits made in another tab.
 */
export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(defaultSiteData);

  useEffect(() => {
    let cancelled = false;

    // 1) Instant paint from the offline cache (or defaults if none).
    // Intentional post-mount setState: the server + first client paint MUST render
    // `defaultSiteData` to avoid a hydration mismatch (localStorage is client-only),
    // then we swap in the cache. This is the SSR-safe pattern, not a cascading-render bug.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(loadSiteData());

    // 2) Fetch the source of truth and swap it in; keep the cache on failure.
    fetchContent()
      .then((remote) => {
        if (cancelled) return;
        const merged = mergeSiteData(remote);
        setData(merged);
        saveSiteData(merged); // refresh the offline cache
      })
      .catch(() => {
        /* API unreachable — keep the cache/defaults already shown */
      });

    // 3) Reflect edits (cache writes) made in another tab.
    const onStorage = (e: StorageEvent) => {
      if (e.key === SITE_DATA_KEY) setData(loadSiteData());
    };
    window.addEventListener("storage", onStorage);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return (
    <SiteContentContext.Provider value={data}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteData {
  return useContext(SiteContentContext);
}
