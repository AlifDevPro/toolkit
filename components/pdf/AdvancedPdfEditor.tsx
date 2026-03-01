"use client";

import React, { useState, useCallback } from "react";
import { Upload, Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import PdfFileManager from "./PdfFileManager";
import PdfPageManager from "./PdfPageManager";
import { mergePDFsWithNormalization } from "@/lib/pdfUtils";
import { PDFDocument } from "pdf-lib";

export interface UploadedPdfFile {
  id: string;
  file: File;
  pageCount: number;
}

export interface PdfPageItem {
  id: string;
  fileId: string;
  pageIndex: number;
  fileName: string;
}

export default function AdvancedPdfEditor() {
  const [files, setFiles] = useState<UploadedPdfFile[]>([]);
  const [pages, setPages] = useState<PdfPageItem[]>([]);
  const [viewMode, setViewMode] = useState<"files" | "pages">("files");
  const [mergedPdfUrl, setMergedPdfUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFilesUpload = useCallback(async (fileList: FileList) => {
    const pdfFiles = Array.from(fileList).filter((f) => f.type === "application/pdf");
    if (pdfFiles.length === 0) return;

    setIsProcessing(true);
    const newFiles: UploadedPdfFile[] = [];
    const newPages: PdfPageItem[] = [];

    for (const file of pdfFiles) {
      const fileId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const pageCount = doc.getPageCount();

      newFiles.push({ id: fileId, file, pageCount });

      for (let i = 0; i < pageCount; i++) {
        newPages.push({
          id: `${fileId}-page-${i}`,
          fileId,
          pageIndex: i,
          fileName: file.name,
        });
      }
    }

    setFiles((prev) => [...prev, ...newFiles]);
    setPages((prev) => [...prev, ...newPages]);
    setIsProcessing(false);
  }, []);

  const handleFilesReorder = useCallback((newFiles: UploadedPdfFile[]) => {
    setFiles(newFiles);
    // Rebuild pages array in the new file order
    const newPages: PdfPageItem[] = [];
    for (const file of newFiles) {
      const filePagesInOrder = pages.filter((p) => p.fileId === file.id);
      newPages.push(...filePagesInOrder);
    }
    setPages(newPages);
  }, [pages]);

  const handleDeleteFile = useCallback((fileId: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
    setPages((prev) => prev.filter((p) => p.fileId !== fileId));
  }, []);

  const handleDeletePage = useCallback((pageId: string) => {
    setPages((prev) => prev.filter((p) => p.id !== pageId));
  }, []);

  const handleMergeAndDownload = useCallback(async () => {
    if (pages.length === 0) return;
    setIsProcessing(true);

    try {
      const STANDARD_WIDTH = 595; // A4 width
      const merged = await PDFDocument.create();

      for (const page of pages) {
        const file = files.find((f) => f.id === page.fileId);
        if (!file) continue;

        const fileBytes = await file.file.arrayBuffer();
        const fileDoc = await PDFDocument.load(fileBytes);
        const [copiedPage] = await merged.copyPages(fileDoc, [page.pageIndex]);
        
        const { width, height } = copiedPage.getSize();
        if (width !== STANDARD_WIDTH) {
          const scaleFactor = STANDARD_WIDTH / width;
          copiedPage.scale(scaleFactor, scaleFactor);
        }
        
        merged.addPage(copiedPage);
      }

      const mergedBytes = await merged.save();
      const blob = new Blob([mergedBytes as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      setMergedPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });

      const a = document.createElement("a");
      a.href = url;
      a.download = `merged-${Date.now()}.pdf`;
      a.click();
    } finally {
      setIsProcessing(false);
    }
  }, [pages, files]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">PDF Editor</h2>
            <p className="text-sm text-gray-500">Upload, reorder, delete pages, and merge PDFs</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={viewMode === "files" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("files")}
            >
              Files ({files.length})
            </Button>
            <Button
              variant={viewMode === "pages" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("pages")}
            >
              Pages ({pages.length})
            </Button>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFilesUpload(e.target.files);
            }
            e.target.value = "";
          }}
        />

        <div
          onClick={() => inputRef.current?.click()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files.length > 0) {
              handleFilesUpload(e.dataTransfer.files);
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
          }}
          className="mb-6 flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50/50 py-8 transition-colors hover:border-indigo-400 hover:bg-indigo-50/30"
        >
          <FileText className="size-10 text-gray-400" />
          <p className="mt-2 text-base font-medium text-gray-600">
            {files.length > 0 ? "Upload more PDFs" : "Upload PDF files"}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Drop files here or click to browse • Multiple files supported
          </p>
        </div>

        {viewMode === "files" && files.length > 0 && (
          <PdfFileManager
            files={files}
            onFilesChange={handleFilesReorder}
            onDeleteFile={handleDeleteFile}
          />
        )}

        {viewMode === "pages" && pages.length > 0 && (
          <PdfPageManager
            pages={pages}
            files={files}
            onPagesChange={setPages}
            onDeletePage={handleDeletePage}
          />
        )}

        {pages.length > 0 && (
          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setFiles([]);
                setPages([]);
                setMergedPdfUrl(null);
              }}
            >
              Clear All
            </Button>
            <Button
              onClick={handleMergeAndDownload}
              disabled={isProcessing}
              className="gap-2 text-white hover:text-white"
              style={{ backgroundColor: isProcessing ? '#9ca3af' : '#4f39f6' }}
              onMouseEnter={(e) => !isProcessing && (e.currentTarget.style.backgroundColor = '#4228e0')}
              onMouseLeave={(e) => !isProcessing && (e.currentTarget.style.backgroundColor = '#4f39f6')}
            >
              {isProcessing ? (
                "Processing..."
              ) : (
                <>
                  <Download className="size-4" />
                  Merge & Download
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
