"use client";

import { useCallback } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { localePath } from "@/components/intern/shared/links";
import { useSiteContent } from "@/lib/siteContent";

/** Fallback when the admin content has no email contact. */
export const OFFICE_EMAIL = "office@tbs.md";

/** Builds an in-site path in the active language: `/intern` → `/ru/intern` for Russian. */
export function useLocalePath(): (path: string) => string {
  const { locale } = useLanguage();
  return useCallback((path: string) => localePath(locale, path), [locale]);
}

/** The studio's email and phone, from the admin-editable contacts (email defaults to office@). */
export function useOfficeContacts(): { email: string; phone: string | null } {
  const { contacts } = useSiteContent();
  const email = contacts.find((c) => c.type === "email")?.value.trim() || OFFICE_EMAIL;
  const phone = contacts.find((c) => c.type === "phone")?.value.trim() || null;
  return { email, phone };
}

/** A `mailto:` link with an encoded subject line. */
export function mailto(email: string, subject: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}
