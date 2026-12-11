import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { SiteData } from "@/lib/siteContent";

vi.mock("@/lib/api", () => ({
  submitContact: vi.fn(),
  isNetworkError: vi.fn(() => false),
  isUnauthorized: vi.fn(() => false),
  fetchContent: vi.fn(),
  saveContent: vi.fn(),
  login: vi.fn(),
  fetchMe: vi.fn(),
  fetchSubmissions: vi.fn(),
  uploadLogo: vi.fn(),
  mediaUrl: vi.fn((p: string) => (p ? `http://api.test${p}` : "")),
  getToken: vi.fn(() => "tok"),
  setToken: vi.fn(),
  clearToken: vi.fn(),
}));

// The admin imports `qrcode` lazily inside the "Generează din link" handler.
vi.mock("qrcode", () => ({
  default: {
    // A tiny valid base64 payload — its bytes are what the File carries.
    toDataURL: vi.fn(async () => "data:image/png;base64,iVBORw0KGgo="),
  },
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

import * as api from "@/lib/api";
import QRCode from "qrcode";
import AdminPage from "@/app/admin-tbs-digital/page";

const sampleContent: SiteData = {
  stats: [{ id: "s1", value: "50+", label: { ro: "PROIECTE", ru: "", en: "" } }],
  services: [
    {
      id: "landing",
      name: { ro: "Landing page", ru: "", en: "" },
      desc: { ro: "O pagina.", ru: "", en: "" },
      price: { ro: "€500", ru: "", en: "" },
    },
  ],
  team: [],
  partners: [],
  projects: [],
  contacts: [{ id: "c1", type: "email", value: "a@b.com" }],
  qrCodes: [],
  socials: [{ id: "so-telegram", type: "telegram", url: "" }],
};

/** Log in (mocked), open the Contact tab and add one empty QR row. */
async function openContactWithOneQr() {
  const user = userEvent.setup();
  render(<AdminPage />);
  await screen.findByText("Editează conținutul site-ului");
  await user.click(screen.getByRole("button", { name: "Contact" }));
  expect(screen.getByText("QR CODES")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "+ Adaugă QR" }));
  return user;
}

const urlInput = () => screen.getByPlaceholderText("ex. https://t.me/tbsdigital");
const saveBtn = () => screen.getByRole("button", { name: "Salvează modificările" });

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(api.getToken).mockReturnValue("tok");
  vi.mocked(api.isNetworkError).mockReturnValue(false);
  vi.mocked(api.isUnauthorized).mockReturnValue(false);
  vi.mocked(api.fetchMe).mockResolvedValue({ username: "admin" });
  vi.mocked(api.fetchContent).mockResolvedValue(sampleContent);
  vi.mocked(api.fetchSubmissions).mockResolvedValue([]);
  vi.mocked(api.saveContent).mockResolvedValue(undefined);
});

describe("Admin editor — QR codes (Contact tab)", () => {
  it("adds a QR row with no image, flagged as hidden on the site, and Save stays allowed", async () => {
    await openContactWithOneQr();

    expect(screen.getByText("QR 1")).toBeInTheDocument();
    expect(screen.getByText("Fără imagine — nu apare pe site")).toBeInTheDocument();
    expect(screen.getByLabelText("Etichetă QR (RO)")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Generează din link" })).toBeDisabled();
    expect(saveBtn()).toBeEnabled();
  });

  it("edits label and link, and saves them trimmed", async () => {
    const user = await openContactWithOneQr();

    await user.type(screen.getByLabelText("Etichetă QR (RO)"), "  Telegram ");
    await user.type(screen.getByLabelText("Etichetă QR (EN)"), "Telegram");
    await user.type(urlInput(), " https://t.me/tbs ");
    await user.click(saveBtn());

    await waitFor(() => expect(api.saveContent).toHaveBeenCalledTimes(1));
    const saved = vi.mocked(api.saveContent).mock.calls[0][0] as SiteData;
    expect(saved.qrCodes).toHaveLength(1);
    expect(saved.qrCodes[0]).toMatchObject({
      label: { ro: "Telegram", ru: "", en: "Telegram" },
      url: "https://t.me/tbs",
      image: "",
    });
    expect(saved.qrCodes[0].id).toMatch(/^qr-/);
  });

  it("rejects a link that is not absolute http(s) and blocks Save", async () => {
    const user = await openContactWithOneQr();

    await user.type(urlInput(), "javascript:alert(1)");
    expect(saveBtn()).toBeDisabled();
    expect(
      screen.getByText("Corectează câmpurile marcate înainte de salvare."),
    ).toBeInTheDocument();

    // A site-relative path is a valid link elsewhere, but a phone can't scan it.
    await user.clear(urlInput());
    await user.type(urlInput(), "/contact");
    expect(screen.getByText("Introdu un link complet (https://…).")).toBeInTheDocument();
    expect(saveBtn()).toBeDisabled();

    await user.clear(urlInput());
    await user.type(urlInput(), "https://tbs.md");
    expect(saveBtn()).toBeEnabled();
  });

  it("removes a QR row", async () => {
    const user = await openContactWithOneQr();

    await user.click(screen.getByRole("button", { name: "Șterge codul QR" }));
    expect(screen.queryByText("QR 1")).not.toBeInTheDocument();
  });

  it("generates the QR from the link and uploads it as a PNG", async () => {
    vi.mocked(api.uploadLogo).mockResolvedValue("/api/uploads/qr-abc.png");
    const user = await openContactWithOneQr();

    await user.type(urlInput(), "https://t.me/tbs");
    await user.click(screen.getByRole("button", { name: "Generează din link" }));

    await waitFor(() => expect(api.uploadLogo).toHaveBeenCalledTimes(1));
    expect(QRCode.toDataURL).toHaveBeenCalledWith(
      "https://t.me/tbs",
      expect.objectContaining({ errorCorrectionLevel: "M", margin: 2, width: 512 }),
    );
    const [file, token] = vi.mocked(api.uploadLogo).mock.calls[0];
    expect(token).toBe("tok");
    expect(file).toBeInstanceOf(File);
    expect(file.type).toBe("image/png");
    expect(file.size).toBeGreaterThan(0);

    const img = await screen.findByRole("img", { name: "Cod QR" });
    expect(img).toHaveAttribute("src", "http://api.test/api/uploads/qr-abc.png");
    expect(screen.queryByText("Fără imagine — nu apare pe site")).not.toBeInTheDocument();

    // The image can be removed again.
    await user.click(screen.getByRole("button", { name: "Elimină imaginea" }));
    expect(screen.getByText("Fără imagine — nu apare pe site")).toBeInTheDocument();
  });

  it("uploads a picked image file through the same upload path", async () => {
    vi.mocked(api.uploadLogo).mockResolvedValue("/api/uploads/picked.png");
    const user = await openContactWithOneQr();

    const file = new File(["png"], "qr.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("Încarcă imaginea QR"), file);

    await waitFor(() => expect(api.uploadLogo).toHaveBeenCalledWith(file, "tok"));
    expect(await screen.findByRole("img", { name: "Cod QR" })).toHaveAttribute(
      "src",
      "http://api.test/api/uploads/picked.png",
    );
  });
});
