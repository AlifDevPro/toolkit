"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

export default function AiInsightsPanel() {
  const [insights, setInsights] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchInsights = async () => {
    setLoading(true);
    setInsights("");
    try {
      const res = await fetch("/api/ai/analytics");
      if (!res.ok || !res.body) {
        setInsights("Unable to fetch insights. Ensure GROQ_API_KEY is set.");
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value);
        setInsights(text);
      }
    } catch {
      setInsights("Failed to load AI insights.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Groq-powered analytics</p>
        <Button onClick={fetchInsights} disabled={loading} size="sm" className="gap-2">
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Loading..." : "Refresh Insights"}
        </Button>
      </div>
      <div className="min-h-[120px] rounded-lg bg-[var(--surface)] p-4 text-sm">
        {insights || (
          <p className="text-muted-foreground">Click Refresh to load AI-generated insights from your platform data.</p>
        )}
      </div>
    </div>
  );
}
