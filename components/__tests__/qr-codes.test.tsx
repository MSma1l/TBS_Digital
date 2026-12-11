import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { mediaUrl } from "@/lib/api";
import type { QrCodeItem, SiteData } from "@/lib/siteContent";

/*
 * Owner's rule for the admin QR codes: a code is rendered ONLY when its `image` is set, its
 * link ONLY when `url` is a valid http(s) address — with no QR data there is no QR block,
 * no empty box, no heading or placeholder anywhere (main footer and /intern contact blocks).
 */

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/intern",
}));

vi.mock("next/font/google", () => {
  const font = () => ({ className: "font", variable: "font-var", style: { fontFamily: "serif" } });
  return { Rubik: font, Playfair_Display: font, DM_Serif_Display: font };
});

const site = vi.hoisted(() => ({ override: {} as Partial<SiteData> }));
vi.mock("@/lib/siteContent", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/siteContent")>();
  return { ...actual, useSiteContent: () => ({ ...actual.defaultSiteData, ...site.override }) };
});

vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const { QrCodes } = await import("@/components/redesign/QrCodes");
const { SiteFooter } = await import("@/components/redesign/SiteFooter");
const { default: InternContact } = await import("@/components/intern/shared/InternContact");
const { default: StudioContact } = await import("@/components/intern/products/ultimul-loc/StudioContact");
const { default: StudioContactFooter } = await import(
  "@/components/intern/products/soft-security/StudioContactFooter"
);
const { default: ContactFooter } = await import("@/components/intern/products/crowe-portal/ContactFooter");

afterEach(() => {
  site.override = {};
});

const renderRo = (ui: ReactElement) => render(<LanguageProvider initialLocale="ro">{ui}</LanguageProvider>);

const qr = (over: Partial<QrCodeItem> = {}): QrCodeItem => ({
  id: "q-1",
  label: { ro: "Telegram", ru: "Телеграм", en: "Telegram" },
  url: "https://t.me/tbsdigital",
  image: "/api/uploads/qr-telegram.png",
  ...over,
});

const HOSTS: [string, () => ReactElement][] = [
  ["main SiteFooter", () => <SiteFooter />],
  ["InternContact", () => <InternContact />],
  ["StudioContact", () => <StudioContact />],
  ["StudioContactFooter", () => <StudioContactFooter tone="mint" />],
  ["ContactFooter", () => <ContactFooter tone="dark" />],
];

describe.each(HOSTS)("%s", (_name, host) => {
  it("draws no QR block at all with an empty qrCodes list", () => {
    site.override = { qrCodes: [] };
    const { container } = renderRo(host());
    expect(container.textContent ?? "").not.toMatch(/QR/i);
    expect(screen.queryByRole("list", { name: "Coduri QR" })).toBeNull();
    expect(container.querySelector('img[alt*="QR"]')).toBeNull();
  });

  it("draws the QR image once the admin set one", () => {
    site.override = { qrCodes: [qr()] };
    renderRo(host());
    const list = screen.getByRole("list", { name: "Coduri QR" });
    const img = list.querySelector("img") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe(mediaUrl("/api/uploads/qr-telegram.png"));
    expect(list.textContent).toContain("Telegram");
  });
});

describe("QrCodes", () => {
  it("renders nothing for an entry without an image (even with label + url)", () => {
    site.override = { qrCodes: [qr({ image: "" }), qr({ id: "q-2", image: "   " })] };
    const { container } = renderRo(<QrCodes />);
    expect(container.innerHTML).toBe("");
  });

  it("renders the image with the mediaUrl'd src, label, alt and a safe link", () => {
    site.override = { qrCodes: [qr()] };
    renderRo(<QrCodes />);
    const img = screen.getByRole("img", { name: "Cod QR — Telegram" });
    expect(img).toHaveAttribute("src", mediaUrl("/api/uploads/qr-telegram.png"));
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("width", "128");
    expect(screen.getByText("Telegram")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Deschide link/ });
    expect(link).toHaveAttribute("href", "https://t.me/tbsdigital");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("keeps a bundled /… image as is and falls back to a generic alt without a label", () => {
    site.override = { qrCodes: [qr({ image: "/qr/office.png", label: { ro: "", ru: "", en: "" }, url: "" })] };
    const { container } = renderRo(<QrCodes />);
    expect(screen.getByRole("img", { name: "Cod QR" })).toHaveAttribute("src", "/qr/office.png");
    expect(container.querySelector("a")).toBeNull();
  });

  it("shows no link for a javascript: (or any non-http) url", () => {
    site.override = {
      qrCodes: [qr({ url: "javascript:alert(1)" }), qr({ id: "q-2", url: "ftp://example.com" })],
    };
    const { container } = renderRo(<QrCodes />);
    expect(screen.getAllByRole("img")).toHaveLength(2);
    expect(container.querySelector("a")).toBeNull();
  });

  it("ignores an off-site or protocol-relative image (CSP img-src 'self')", () => {
    site.override = {
      qrCodes: [qr({ image: "https://evil.example/qr.png" }), qr({ id: "q-2", image: "//evil.example/qr.png" })],
    };
    const { container } = renderRo(<QrCodes />);
    expect(container.innerHTML).toBe("");
  });

  it("localizes the copy", () => {
    site.override = { qrCodes: [qr()] };
    render(
      <LanguageProvider initialLocale="en">
        <QrCodes />
      </LanguageProvider>,
    );
    expect(screen.getByRole("list", { name: "QR codes" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "QR code — Telegram" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open link/ })).toBeInTheDocument();
  });
});
