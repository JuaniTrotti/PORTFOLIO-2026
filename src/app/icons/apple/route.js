import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Icon for "add to home screen" on iOS.
// A route instead of the `icon` file convention, whose link ignores `basePath`.
export async function GET() {
  const logo = await readFile(join(process.cwd(), "public/logos/LOGO-AZUL.svg"));
  const src = `data:image/svg+xml;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f5fafa",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" width={140} height={70} />
      </div>
    ),
    { width: 180, height: 180 },
  );
}
