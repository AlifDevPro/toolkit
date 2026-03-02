"use client";

import React, { useEffect, useState } from "react";
import { useCoverPageStore, type CoverTemplateId } from "@/store/coverpageStore";
import { TEMPLATES, generateTemplateThumbnail } from "@/lib/generateCoverPdf";

interface TemplateSelectorProps {
  type: "assignment" | "lab-report" | "final-lab-report";
}

const AVAILABLE_IDS = new Set(TEMPLATES.map((t) => t.id));

export default function TemplateSelector({ type }: TemplateSelectorProps) {
  const selectedTemplate = useCoverPageStore((s) => s.selectedTemplate);
  const setTemplate = useCoverPageStore((s) => s.setTemplate);
  // When selected template is disabled, fallback to first available (DIU)
  const effectiveTemplate = AVAILABLE_IDS.has(selectedTemplate) ? selectedTemplate : TEMPLATES[0]?.id ?? "diu";
  useEffect(() => {
    if (!AVAILABLE_IDS.has(selectedTemplate)) setTemplate("diu");
  }, [selectedTemplate, setTemplate]);
  const [thumbnails, setThumbnails] = useState<Record<CoverTemplateId, string | null>>({
    default: null,
    diu: null,
    minimal: null,
  });

  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];

    Promise.all(
      TEMPLATES.map(async (t) => {
        const bytes = await generateTemplateThumbnail(t.id, type);
        const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        urls.push(url);
        return { id: t.id, url };
      })
    ).then((results) => {
      if (cancelled) {
        urls.forEach((u) => URL.revokeObjectURL(u));
        return;
      }
      const next: Record<CoverTemplateId, string | null> = { default: null, diu: null, minimal: null };
      results.forEach((r) => {
        next[r.id] = r.url;
      });
      setThumbnails(next);
    });

    return () => {
      cancelled = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [type]);

  return (
    <div className="mb-3 flex flex-wrap gap-2">
      <span className="w-full text-xs font-medium uppercase tracking-wide text-gray-500">Template</span>
      <div className="flex gap-2">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTemplate(t.id)}
            className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1 transition-all ${
              effectiveTemplate === t.id
                ? "border-indigo-500 bg-indigo-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <div className="h-[96px] w-[72px] overflow-hidden rounded border border-gray-200 bg-gray-100">
              {thumbnails[t.id] ? (
                <iframe
                  src={`${thumbnails[t.id]}#toolbar=0&navpanes=0&scrollbar=0&view=Fit`}
                  title={`${t.label} preview`}
                  className="h-full w-full border-0"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[10px] text-gray-400">
                  …
                </div>
              )}
            </div>
            <span className="text-[11px] font-medium text-gray-700">{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
