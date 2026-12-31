import { ImageResponse } from "next/og";

export const alt =
  "DIU Toolkit – Free tools for Daffodil International University students";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          fontFamily: "system-ui, sans-serif",
          padding: 64,
        }}
      >
        <div
          style={{
            fontSize: 28,
            fontWeight: 600,
            color: "#1d1d1f",
            letterSpacing: "-0.02em",
          }}
        >
          DIU Toolkit
        </div>
        <div
          style={{
            marginTop: 16,
            fontSize: 72,
            fontWeight: 600,
            color: "#1d1d1f",
            letterSpacing: "-0.04em",
            textAlign: "center",
            lineHeight: 1.05,
          }}
        >
          Cover pages. Done in seconds.
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 28,
            color: "#6e6e73",
            textAlign: "center",
            maxWidth: 820,
            lineHeight: 1.35,
          }}
        >
          Free academic tools for Daffodil International University students.
        </div>
      </div>
    ),
    { ...size }
  );
}
