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
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #f8fafc 0%, #ffffff 50%, #eef2ff 100%)",
          fontFamily: "system-ui, sans-serif",
          padding: 48,
          position: "relative",
        }}
      >
        {/* Left: Hero content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            flex: 1,
            gap: 20,
            maxWidth: 620,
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
              fontSize: 16,
              color: "#4f39f6",
              fontWeight: 500,
            }}
          >
            <span>✨</span>
            <span>Free tools for Daffodil International University</span>
          </div>

          <h1
            style={{
              fontSize: 48,
              fontWeight: 700,
              color: "#0f172a",
              margin: 0,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
            }}
          >
            DIU Toolkit – Free Tools for{" "}
            <span
              style={{
                color: "#4f39f6",
                background: "linear-gradient(90deg, #4f39f6, #6366f1)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
              }}
            >
              DIU Students
            </span>
          </h1>

          <p
            style={{
              fontSize: 20,
              color: "#475569",
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            DIU cover page generator, PDF merger, assignment editor — free
            tools, no signup.
          </p>

          <div
            style={{
              display: "flex",
              flexDirection: "row",
              gap: 16,
              marginTop: 8,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "12px 24px",
                borderRadius: 12,
                background: "#4f39f6",
                color: "white",
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              Generate Cover Page
              <span
                style={{
                  width: 20,
                  height: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                →
              </span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "12px 24px",
                borderRadius: 12,
                border: "2px solid #e2e8f0",
                color: "#475569",
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              Edit PDF Free
            </div>
          </div>
        </div>

        {/* Right: Cover page illustration (same SVG as hero) */}
        <div
          style={{
            flexShrink: 0,
            width: 340,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            viewBox="0 0 320 280"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ width: 320 }}
          >
            {/* Back document shadow */}
            <g transform="translate(45, 55) rotate(-8)">
              <rect
                x="0"
                y="0"
                width="220"
                height="280"
                rx="4"
                fill="#e2e8f0"
                opacity="0.9"
              />
            </g>
            {/* Middle document */}
            <g transform="translate(55, 35) rotate(-4)">
              <rect
                x="0"
                y="0"
                width="220"
                height="280"
                rx="4"
                fill="#f8fafc"
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <rect x="20" y="20" width="180" height="4" rx="2" fill="#e2e8f0" />
              <rect
                x="20"
                y="36"
                width="120"
                height="3"
                rx="1.5"
                fill="#cbd5e1"
                opacity="0.7"
              />
            </g>
            {/* Front cover page */}
            <g transform="translate(75, 15) rotate(2)">
              <defs>
                <linearGradient
                  id="coverGradient"
                  x1="0"
                  y1="0"
                  x2="220"
                  y2="280"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#ffffff" />
                  <stop offset="1" stopColor="#f8fafc" />
                </linearGradient>
                <linearGradient
                  id="accentBar"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                  gradientUnits="objectBoundingBox"
                >
                  <stop stopColor="#4f39f6" />
                  <stop offset="1" stopColor="#6d5bf7" />
                </linearGradient>
                <filter
                  id="coverShadow"
                  x="-20%"
                  y="-10%"
                  width="140%"
                  height="120%"
                >
                  <feDropShadow
                    dx="0"
                    dy="8"
                    stdDeviation="12"
                    floodColor="#4f39f6"
                    floodOpacity="0.15"
                  />
                  <feDropShadow
                    dx="0"
                    dy="4"
                    stdDeviation="6"
                    floodColor="#0f172a"
                    floodOpacity="0.08"
                  />
                </filter>
              </defs>
              <rect
                x="0"
                y="0"
                width="220"
                height="280"
                rx="6"
                fill="url(#coverGradient)"
                stroke="#e2e8f0"
                strokeWidth="1.5"
                filter="url(#coverShadow)"
              />
              <rect
                x="0"
                y="0"
                width="220"
                height="8"
                rx="6"
                fill="url(#accentBar)"
              />
              <rect
                x="24"
                y="40"
                width="140"
                height="5"
                rx="2.5"
                fill="#4f39f6"
                opacity="0.9"
              />
              <rect x="24" y="58" width="100" height="3" rx="1.5" fill="#94a3b8" />
              <rect
                x="24"
                y="72"
                width="80"
                height="3"
                rx="1.5"
                fill="#cbd5e1"
                opacity="0.8"
              />
              <line
                x1="24"
                y1="100"
                x2="196"
                y2="100"
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <rect
                x="24"
                y="120"
                width="172"
                height="3"
                rx="1.5"
                fill="#e2e8f0"
              />
              <rect
                x="24"
                y="132"
                width="160"
                height="3"
                rx="1.5"
                fill="#e2e8f0"
                opacity="0.9"
              />
              <rect
                x="24"
                y="144"
                width="145"
                height="3"
                rx="1.5"
                fill="#e2e8f0"
                opacity="0.8"
              />
              <rect
                x="24"
                y="156"
                width="130"
                height="3"
                rx="1.5"
                fill="#e2e8f0"
                opacity="0.7"
              />
              <rect
                x="24"
                y="168"
                width="155"
                height="3"
                rx="1.5"
                fill="#e2e8f0"
                opacity="0.6"
              />
              <rect
                x="24"
                y="210"
                width="90"
                height="4"
                rx="2"
                fill="#4f39f6"
                opacity="0.3"
              />
              <rect
                x="24"
                y="228"
                width="120"
                height="3"
                rx="1.5"
                fill="#94a3b8"
                opacity="0.6"
              />
            </g>
          </svg>
        </div>
      </div>
    ),
    { ...size }
  );
}
