import type { Metadata } from "next";
import { FeedbackView } from "@/components/connect/FeedbackView";
import { connectMetadata } from "@/lib/connect/metadata";

export function generateMetadata(): Promise<Metadata> {
  return connectMetadata(
    "/feedback",
    { ro: "Feedback — TBS Digital", ru: "Отзывы — TBS Digital", en: "Feedback — TBS Digital" },
    {
      ro: "Spune-ne cum a fost experiența ta cu TBS Digital și citește recenziile celorlalți.",
      ru: "Расскажите, как прошла ваша работа с TBS Digital, и прочитайте отзывы других.",
      en: "Tell us how your experience with TBS Digital was and read what others say.",
    },
  );
}

/** /feedback — leave a star rating (public, live) and read everyone else's. */
export default function FeedbackPage() {
  return (
    <main id="main" tabIndex={-1}>
      <FeedbackView />
    </main>
  );
}
