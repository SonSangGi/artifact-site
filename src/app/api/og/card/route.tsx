// sanggi fork: link-preview card image for shared artifacts. See src/lib/share-card.ts.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { config } from "@/lib/config";
import { readCard, type CardContent } from "@/lib/share-card";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FONT_DIR = path.join(process.cwd(), "src/assets/fonts");
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 700; style: "normal" }[]> | null = null;
function loadFonts() {
  fonts ??= Promise.all([
    readFile(path.join(FONT_DIR, "Pretendard-Regular.ttf")).then(data => ({ name: "Pretendard", data, weight: 400 as const, style: "normal" as const })),
    readFile(path.join(FONT_DIR, "Pretendard-Bold.ttf")).then(data => ({ name: "Pretendard", data, weight: 700 as const, style: "normal" as const })),
  ]);
  return fonts;
}

const INK = "#171a17";
const MUTED = "#5f665f";
const ACCENT = "#4f6f3a";

function Card({ card, host }: { card: CardContent | null; host: string }) {
  const label = !card ? "공유 문서" : card.locked ? "보호된 문서" : "공유 문서";
  const title = card?.title ?? host;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#fbfbf8", fontFamily: "Pretendard", position: "relative" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 190, display: "flex", background: "linear-gradient(180deg, rgba(232,239,214,0) 0%, rgba(226,236,204,0.85) 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 14, display: "flex", background: ACCENT }} />
      <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, padding: "68px 88px 0 100px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", padding: "8px 20px", borderRadius: 999, background: card?.locked ? "#f1ece4" : "#e8efdc", color: card?.locked ? "#7a5b2e" : ACCENT, fontSize: 26, fontWeight: 700 }}>
            {label}
          </div>
        </div>
        <div style={{ display: "block", marginTop: 40, fontSize: title.length > 40 ? 58 : 68, fontWeight: 700, color: INK, lineHeight: 1.25, lineClamp: 3, overflow: "hidden", wordBreak: "keep-all" }}>
          {title}
        </div>
        {card?.text ? (
          <div style={{ display: "block", marginTop: 26, fontSize: 30, fontWeight: 400, color: MUTED, lineHeight: 1.45, lineClamp: 2, overflow: "hidden", wordBreak: "keep-all" }}>
            {card.text}
          </div>
        ) : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", padding: "0 88px 52px 100px", fontSize: 28, fontWeight: 700, color: INK }}>
        <div style={{ display: "flex", width: 34, height: 34, borderRadius: 8, background: INK, marginRight: 16 }} />
        {host}
      </div>
    </div>
  );
}

export async function GET(request: Request) {
  const { searchParams, host: requestHost } = new URL(request.url);
  const card = await readCard(searchParams.get("p"), searchParams.get("sig"));
  let host = requestHost;
  try { if (config.publicUrl) host = new URL(config.publicUrl).host; } catch { /* keep request host */ }
  return new ImageResponse(<Card card={card} host={host} />, {
    width: 1200,
    height: 630,
    fonts: await loadFonts(),
    headers: {
      // The URL is content-addressed (signed payload), so a rendered card never changes.
      "Cache-Control": card ? "public, max-age=604800, immutable" : "public, max-age=300",
    },
  });
}
