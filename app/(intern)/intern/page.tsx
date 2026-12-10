import type { Metadata } from "next";
import StudioPage from "@/components/intern/studio/StudioPage";
import { internMetadata } from "@/components/intern/shared/internMetadata";
import { studioCopy } from "@/lib/intern/copy/studio";

export async function generateMetadata(): Promise<Metadata> {
  return internMetadata("/intern", studioCopy.meta.title, studioCopy.meta.description);
}

/**
 * /intern — Think & Build Studio: the in-house products and the same care offered to clients.
 * /ru/intern and /en/intern are this route behind the language prefix (next.config.ts rewrites).
 */
export default function InternStudioPage() {
  return <StudioPage />;
}
