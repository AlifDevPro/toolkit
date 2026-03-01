"use client";

import { useCallback } from "react";
import {
  DndContext,
  closestCenter,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { PdfPage } from "@/store/pdfStore";
import PdfPageThumbnail from "./PdfPageThumbnail";

interface PdfPageListProps {
  pdfBytes: Uint8Array | null;
  pages: PdfPage[];
  onPagesChange: (pages: PdfPage[]) => void;
  onPdfChange: (bytes: Uint8Array) => void;
  /** Set false to show "Page N" only - faster, no thumbnail rendering lag */
  showThumbnails?: boolean;
}

async function reorderPdfBytes(
  pdfBytes: Uint8Array,
  oldOrder: number[],
  newOrder: number[]
): Promise<Uint8Array> {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(pdfBytes);
  const newDoc = await PDFDocument.create();
  const copied = await newDoc.copyPages(doc, newOrder);
  copied.forEach((p) => newDoc.addPage(p));
  return newDoc.save();
}

function PageItem({
  page,
  index,
  pdfBytes,
  showThumbnail,
  onDelete,
}: {
  page: PdfPage;
  index: number;
  pdfBytes: Uint8Array;
  showThumbnail: boolean;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative flex cursor-grab touch-none flex-col rounded-lg border border-border bg-white p-2 shadow-sm active:cursor-grabbing ${
        isDragging ? "z-10 opacity-70 shadow-lg" : ""
      }`}
      {...attributes}
      {...listeners}
    >
      <div className="flex h-28 w-24 flex-shrink-0 overflow-hidden rounded border border-gray-200 bg-white">
        {showThumbnail ? (
          <PdfPageThumbnail
            pdfBytes={pdfBytes}
            pageIndex={index}
            width={96}
            height={112}
            className="h-full w-full"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted text-xs text-muted-foreground">
            {index + 1}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
        aria-label={`Delete page ${index + 1}`}
      >
        ×
      </button>
    </div>
  );
}

export default function PdfPageList({
  pdfBytes,
  pages,
  onPagesChange,
  onPdfChange,
  showThumbnails = true,
}: PdfPageListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDelete = useCallback(
    async (pageIndex: number) => {
      if (!pdfBytes) return;
      const newOrder = pages
        .map((p) => p.pageIndex)
        .filter((_, i) => i !== pageIndex);
      if (newOrder.length === 0) return;
      const newBytes = await reorderPdfBytes(
        pdfBytes,
        pages.map((p) => p.pageIndex),
        newOrder
      );
      onPdfChange(newBytes);
      onPagesChange(
        newOrder.map((_, i) => ({
          id: `page-${i}`,
          fileIndex: 0,
          pageIndex: i,
        }))
      );
    },
    [pdfBytes, pages, onPdfChange, onPagesChange]
  );

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id || !pdfBytes) return;
      const oldIndex = pages.findIndex((p) => p.id === active.id);
      const newIndex = pages.findIndex((p) => p.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;
      const reordered = arrayMove(pages, oldIndex, newIndex);
      const newOrder = reordered.map((p) => p.pageIndex);
      const newBytes = await reorderPdfBytes(
        pdfBytes,
        pages.map((p) => p.pageIndex),
        newOrder
      );
      onPdfChange(newBytes);
      onPagesChange(
        newOrder.map((_, i) => ({
          ...reordered[i],
          id: `page-${i}`,
          pageIndex: i,
        }))
      );
    },
    [pdfBytes, pages, onPdfChange, onPagesChange]
  );

  if (!pdfBytes || pages.length === 0) return null;

  return (
    <div>
      <h4 className="mb-3 text-sm font-medium">Pages (drag to reorder)</h4>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={pages.map((p) => p.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-wrap gap-3">
            {pages.map((page, idx) => (
              <PageItem
                key={page.id}
                page={page}
                index={idx}
                pdfBytes={pdfBytes}
                showThumbnail={showThumbnails}
                onDelete={() => handleDelete(idx)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
