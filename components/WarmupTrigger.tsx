"use client";

import { useEffect } from "react";

/**
 * Triggers a hidden API call on page load to warm up Next.js (serverless + DB).
 * Reduces cold start latency for subsequent real requests.
 */
export function WarmupTrigger() {
  useEffect(() => {
    const warm = () => {
      fetch("/api/warm", {
        method: "GET",
        keepalive: true,
      }).catch(() => {
        // Silent fail; warm-up is best-effort
      });
    };
    // Minimal delay to avoid blocking hydration
    const t = setTimeout(warm, 50);
    return () => clearTimeout(t);
  }, []);
  return null;
}
