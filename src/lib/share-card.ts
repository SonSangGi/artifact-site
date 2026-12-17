/** sanggi fork: link-preview card for shared artifacts (/s/<slug>, /v/<token>).
 *  Upstream ships title-only "summary" cards; Slack, KakaoTalk etc. then show a single line.
 *  This adds a generated card image (artifact title on a fixed design) and a fallback description.
 *
 *  The image route renders only what the page's metadata already decided to show: the metadata
 *  signs the card text, and /api/og/card refuses (renders the generic card) on a bad signature.
 *  So the route needs no access checks of its own and cannot be used to print arbitrary text. */
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Metadata } from "next";
import { translatorFor } from "@/lib/i18n";
import { previewSecret } from "@/lib/preview-secret";

const DEFAULT_SHARE_DESCRIPTION = "A document shared on artifact-site";
const MAX_TITLE = 120;
const MAX_TEXT = 180;

/** Shown when an artifact carries no description of its own. Always Korean: link scrapers
 *  (Slackbot etc.) send no Accept-Language, so the request locale would fall back to English. */
export function defaultShareDescription(): string {
  return translatorFor("ko")(DEFAULT_SHARE_DESCRIPTION);
}

/** What the card image shows. `locked` = a protected share: title plus a lock notice, no body. */
export type CardContent = { title: string; text?: string | null; locked?: boolean };

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

async function sign(payload: string): Promise<string> {
  const { secret } = await previewSecret();
  return createHmac("sha256", secret).update(`share-card-v1|${payload}`).digest("base64url");
}

/** Path of the signed card image for `content`. */
async function cardPath(content: CardContent): Promise<string> {
  const body: CardContent = { title: clip(content.title, MAX_TITLE) };
  if (content.text) body.text = clip(content.text.replace(/\s+/g, " ").trim(), MAX_TEXT);
  if (content.locked) body.locked = true;
  const p = Buffer.from(JSON.stringify(body)).toString("base64url");
  return `/api/og/card?p=${p}&sig=${await sign(p)}`;
}

/** Verify a card request. Returns null for anything not signed by cardPath. */
export async function readCard(p: string | null, sig: string | null): Promise<CardContent | null> {
  if (!p || !sig || p.length > 4096) return null;
  const want = Buffer.from(await sign(p));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const v = JSON.parse(Buffer.from(p, "base64url").toString("utf8"));
    return typeof v?.title === "string" ? { title: v.title, text: typeof v.text === "string" ? v.text : null, locked: v.locked === true } : null;
  } catch {
    return null;
  }
}

export async function shareCard({ base, url, title, card }: { base: string; url: string; title: string; card: CardContent }): Promise<Pick<Metadata, "openGraph" | "twitter">> {
  // A card failure (e.g. the secret store unreachable) must never fail the page: use the static image.
  const path = await cardPath(card).catch(() => "/brand/artifact-site-social.png");
  const image = new URL(path, `${base}/`).toString();
  // og:/twitter: descriptions stay unset so Next derives them from the page's top-level one.
  return {
    openGraph: {
      type: "article", siteName: "artifact-site", title, url,
      images: [{ url: image, width: 1200, height: 630, alt: card.title }],
    },
    twitter: { card: "summary_large_image", title, images: [image] },
  };
}
