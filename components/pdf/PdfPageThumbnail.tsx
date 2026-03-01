"use client";

import { useEffect, useState, useRef } from "react";

interface PdfPageThumbnailProps {
  pdfBytes: Uint8Array;
  pageIndex: number;
  width?: number;
  height?: number;
  className?: string;
}

let renderQueue: Array<() => Promise<void>> = [];
let activeRenders = 0;
const MAX_CONCURRENT_RENDERS = 3;

async function processQueue() {
  while (renderQueue.length > 0 && activeRenders < MAX_CONCURRENT_RENDERS) {
    const task = renderQueue.shift();
    if (task) {
      activeRenders++;
      await task();
      activeRenders--;
      processQueue();
    }
  }
}

export default function PdfPageThumbnail({
  pdfBytes,
  pageIndex,
  width = 80,
  height = 96,
  className = "",
}: PdfPageThumbnailProps) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e?.isIntersecting) setVisible(true); },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;

    const renderTask = async () => {
      try {
        const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
        if (cancelled) return;
        
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        
        // Clone bytes to prevent detached ArrayBuffer errors when multiple thumbnails load
        const clonedBytes = pdfBytes.slice();
        
        const loadingTask = pdfjsLib.getDocument({ 
          data: clonedBytes,
          disableAutoFetch: true,
          disableStream: true,
        });
        const pdf = await loadingTask.promise;
        if (cancelled) return;
        
        if (pageIndex >= pdf.numPages) {
          setError(true);
          return;
        }
        
        const page = await pdf.getPage(pageIndex + 1);
        if (cancelled) return;
        
        const viewport = page.getViewport({ scale: 1 });
        const scale = Math.min(width / viewport.width, height / viewport.height, 1);
        const scaledViewport = page.getViewport({ scale });
        
        const canvas = document.createElement("canvas");
        canvas.width = scaledViewport.width;
        canvas.height = scaledViewport.height;
        
        const ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) {
          setError(true);
          return;
        }
        
        await page.render({
          canvasContext: ctx,
          viewport: scaledViewport,
          canvas,
        }).promise;
        
        if (cancelled) return;
        setThumbUrl(canvas.toDataURL("image/jpeg", 0.8));
      } catch (err) {
        console.error("Thumbnail render error:", err);
        if (!cancelled) setError(true);
      }
    };

    renderQueue.push(renderTask);
    processQueue();

    return () => {
      cancelled = true;
      renderQueue = renderQueue.filter(t => t !== renderTask);
    };
  }, [visible, pdfBytes, pageIndex, width, height]);

  return (
    <div
      ref={ref}
      className={`flex items-center justify-center ${className}`}
      style={{ width, height, minWidth: width, minHeight: height }}
    >
      {!visible ? (
        <div className="flex h-full w-full items-center justify-center bg-gray-100 text-xs text-gray-400">
          {pageIndex + 1}
        </div>
      ) : error ? (
        <div className="flex h-full w-full items-center justify-center bg-gray-100 text-xs text-red-500">
          Error
        </div>
      ) : thumbUrl ? (
        <img
          src={thumbUrl}
          alt={`Page ${pageIndex + 1}`}
          className="h-full w-full object-contain"
          loading="lazy"
        />
      ) : (
        <div className="h-full w-full animate-pulse bg-gray-200" />
      )}
    </div>
  );
}
