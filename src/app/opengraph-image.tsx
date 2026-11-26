import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Image metadata
export const alt = "ENBUILT | Spatial & Structural Design";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

// Matches src/app/globals.css design tokens (dark theme).
const BG_PRIMARY = "#11131A";
const TEXT_SECONDARY = "#8A8FA8";
const ACCENT = "#FF3B3B";
const GRID_LINE = "rgba(240, 242, 245, 0.06)";

// public/logo.svg viewBox is 1249.59 × 158.07 — keep that ratio when sizing.
const LOGO_WIDTH = 880;
const LOGO_HEIGHT = Math.round((LOGO_WIDTH * 158.07) / 1249.59);

export default async function Image() {
  const logoData = await readFile(join(process.cwd(), "public/logo.svg"), "base64");
  const logoSrc = `data:image/svg+xml;base64,${logoData}`;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: BG_PRIMARY,
          backgroundImage: `linear-gradient(to right, ${GRID_LINE} 1px, transparent 1px), linear-gradient(to bottom, ${GRID_LINE} 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          position: "relative",
        }}
      >
        {/* Architectural corner marks, echoing the site's section corners */}
        <div
          style={{
            position: "absolute",
            top: 48,
            left: 48,
            width: 40,
            height: 40,
            borderLeft: `2px solid ${ACCENT}`,
            borderTop: `2px solid ${ACCENT}`,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 48,
            right: 48,
            width: 40,
            height: 40,
            borderRight: `2px solid ${ACCENT}`,
            borderBottom: `2px solid ${ACCENT}`,
            display: "flex",
          }}
        />

        <div
          style={{
            display: "flex",
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 8,
            textTransform: "uppercase",
            color: ACCENT,
            marginBottom: 24,
          }}
        >
          Jeddah / Saudi Arabia
        </div>

        <img src={logoSrc} alt="ENBUILT" width={LOGO_WIDTH} height={LOGO_HEIGHT} />

        <div
          style={{
            display: "flex",
            width: 160,
            height: 3,
            backgroundColor: ACCENT,
            marginTop: 28,
            marginBottom: 28,
          }}
        />

        <div
          style={{
            display: "flex",
            fontSize: 28,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: TEXT_SECONDARY,
          }}
        >
          Spatial &amp; Structural Design
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
