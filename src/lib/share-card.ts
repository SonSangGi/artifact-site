/** sanggi fork: link-preview card for shared artifacts (/s/<slug>, /v/<token>).
 *  Upstream ships title-only "summary" cards; Slack, KakaoTalk etc. then show a single line.
 *  This adds a fixed brand image and a fallback description so the card always has a body.
 *  The image is static on purpose — it never reveals anything about the artifact itself. */
import type { Metadata } from "next";
import { translatorFor } from "@/lib/i18n";

const CARD_IMAGE_PATH = "/brand/artifact-site-social.png";

const DEFAULT_SHARE_DESCRIPTION = "A document shared on artifact-site";

/** Shown when an artifact carries no description of its own. Always Korean: link scrapers
 *  (Slackbot etc.) send no Accept-Language, so the request locale would fall back to English. */
export function defaultShareDescription(): string {
  return translatorFor("ko")(DEFAULT_SHARE_DESCRIPTION);
}

export function shareCard({ base, url, title }: { base: string; url: string; title: string }): Pick<Metadata, "openGraph" | "twitter"> {
  const image = new URL(CARD_IMAGE_PATH, `${base}/`).toString();
  // og:/twitter: descriptions stay unset so Next derives them from the page's top-level one.
  return {
    openGraph: {
      type: "article", siteName: "artifact-site", title, url,
      images: [{ url: image, width: 2000, height: 1000, alt: "artifact-site" }],
    },
    twitter: { card: "summary_large_image", title, images: [image] },
  };
}
