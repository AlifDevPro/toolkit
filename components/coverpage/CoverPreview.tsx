"use client";

interface CoverPreviewProps {
  pdfUrl: string | null;
  isEmpty?: boolean;
}

export default function CoverPreview({ pdfUrl, isEmpty }: CoverPreviewProps) {
  if (isEmpty || !pdfUrl) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-[var(--surface)] p-8">
        <p className="text-center text-muted-foreground">
          Your cover page preview will appear here after you generate it.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-white shadow-sm overflow-hidden">
      <iframe
        src={pdfUrl}
        title="Cover page preview"
        className="h-[500px] w-full"
      />
    </div>
  );
}
