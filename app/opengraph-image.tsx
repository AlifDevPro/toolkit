import { ImageResponse } from "next/og";

export const alt = "DIU Toolkit – Free tools for Daffodil International University students";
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
          background: "linear-gradient(135deg, #f8fafc 0%, #ffffff 50%, #eef2ff 100%)",
          fontFamily: "system-ui, sans-serif",
          padding: 48,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 16px",
            borderRadius: 9999,
            border: "1px solid rgba(79, 57, 246, 0.2)",
            background: "rgba(79, 57, 246, 0.05)",
            marginBottom: 24,
            fontSize: 14,
            color: "#4f39f6",
            fontWeight: 500,
          }}
        >
          <span>✨</span>
          <span>Free tools for Daffodil International University</span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontSize: 52,
              fontWeight: 700,
              color: "#0f172a",
              margin: 0,
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
            }}
          >
            DIU Toolkit – Free Tools for{" "}
            <span
              style={{
                background: "linear-gradient(90deg, #4f39f6, #6366f1)",
                backgroundClip: "text",
                color: "transparent",
                WebkitBackgroundClip: "text",
              }}
            >
              DIU Students
            </span>
          </h1>

          <p
            style={{
              fontSize: 22,
              color: "#475569",
              marginTop: 24,
              maxWidth: 700,
              lineHeight: 1.5,
            }}
          >
            Cover page generator • PDF merger • Assignment editor — all free
          </p>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 32,
            right: 48,
            fontSize: 20,
            fontWeight: 600,
            color: "#64748b",
          }}
        >
          DIU Toolkit
        </div>
      </div>
    ),
    { ...size }
  );
}
