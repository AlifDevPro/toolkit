"use client";

import { DndContext, closestCenter, type DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, rectSortingStrategy } from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import PdfPageThumbnail from "./PdfPageThumbnail";
import type { PdfPageItem, UploadedPdfFile } from "./AdvancedPdfEditor";
import { useState, useEffect } from "react";

interface PdfPageManagerProps {
  pages: PdfPageItem[];
  files: UploadedPdfFile[];
  onPagesChange: (pages: PdfPageItem[]) => void;
  onDeletePage: (pageId: string) => void;
}

function PageCard({
  page,
  fileBytes,
  onDelete,
}: {
  page: PdfPageItem;
  fileBytes: Uint8Array;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: page.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative flex cursor-grab flex-col rounded-lg border border-gray-200 bg-white p-2 shadow-sm transition-all active:cursor-grabbing ${
        isDragging ? "z-10 opacity-70 shadow-lg" : "hover:shadow-md"
      }`}
      onMouseEnter={(e) => !isDragging && (e.currentTarget.style.borderColor = '#4f39f6')}
      onMouseLeave={(e) => !isDragging && (e.currentTarget.style.borderColor = 'rgb(229, 231, 235)')}
      {...attributes}
      {...listeners}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <GripVertical className="size-3.5 text-gray-400" />
          <span className="text-xs font-medium text-gray-600">{page.fileName}</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="size-6 hover:bg-red-50 hover:text-red-600"
          aria-label="Delete page"
        >
          <Trash2 className="size-3" />
        </Button>
      </div>
      <div className="flex h-[180px] w-[140px] items-center justify-center overflow-hidden rounded border border-gray-200 bg-gray-50">
        <PdfPageThumbnail
          pdfBytes={fileBytes}
          pageIndex={page.pageIndex}
          width={140}
          height={180}
        />
      </div>
    </div>
  );
}

export default function PdfPageManager({ pages, files, onPagesChange, onDeletePage }: PdfPageManagerProps) {
  const [fileBytesCache, setFileBytesCache] = useState<Map<string, Uint8Array>>(new Map());

  useEffect(() => {
    const loadBytes = async () => {
      const cache = new Map<string, Uint8Array>();
      for (const file of files) {
        // Create a fresh copy for each file to avoid detached buffer errors
        const buffer = await file.file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        cache.set(file.id, bytes);
      }
      setFileBytesCache(cache);
    };
    loadBytes();
  }, [files]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = pages.findIndex((p) => p.id === active.id);
    const newIndex = pages.findIndex((p) => p.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    onPagesChange(arrayMove(pages, oldIndex, newIndex));
  };

  return (
    <div>
      <h3 className="mb-3 text-sm font-medium text-gray-700">
        {pages.length} page{pages.length !== 1 ? "s" : ""} (drag to reorder)
      </h3>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={pages.map((p) => p.id)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {pages.map((page) => {
              const fileBytes = fileBytesCache.get(page.fileId);
              return fileBytes ? (
                <PageCard
                  key={page.id}
                  page={page}
                  fileBytes={fileBytes}
                  onDelete={() => onDeletePage(page.id)}
                />
              ) : null;
            })}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
