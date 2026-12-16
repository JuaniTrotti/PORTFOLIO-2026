import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Image shown when a link to the site is shared (WhatsApp, LinkedIn, X...).
export const alt = "Portfolio Juan Ignacio Trotti";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logo = await readFile(join(process.cwd(), "public/logos/LOGO-AZUL.svg"));
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f5fafa",
          color: "#1c1c1f",
          padding: 80,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} alt="" width={246} height={123} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 124, fontWeight: 700, letterSpacing: -6, lineHeight: 1 }}>
            PORTFOLIO
          </div>
          <div
            style={{
              marginTop: 16,
              fontSize: 64,
              letterSpacing: -2,
              lineHeight: 1.1,
              color: "#004df3",
            }}
          >
            Juan Ignacio Trotti
          </div>
          <div style={{ marginTop: 24, fontSize: 30, opacity: 0.6 }}>
            Full Stack Developer & UX/UI Designer
          </div>
        </div>
      </div>
    ),
    size,
  );
}
