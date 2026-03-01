"use client";

import { FileText, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface PdfFileCardProps {
  file: File;
  index: number;
  onDelete: () => void;
}

export default function PdfFileCard({ file, index, onDelete }: PdfFileCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `file-${index}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all ${
        isDragging ? "z-10 opacity-70 shadow-lg" : "hover:shadow-md"
      }`}
      onMouseEnter={(e) => !isDragging && (e.currentTarget.style.borderColor = '#4f39f6')}
      onMouseLeave={(e) => !isDragging && (e.currentTarget.style.borderColor = 'rgb(229, 231, 235)')}
    >
      <div
        className="cursor-grab touch-none active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-5 text-gray-400" />
      </div>
      <div className="flex size-12 items-center justify-center rounded-lg" style={{ backgroundColor: 'rgba(79, 57, 246, 0.1)' }}>
        <FileText className="size-6" style={{ color: '#4f39f6' }} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-900">{file.name}</p>
        <p className="text-xs text-gray-500">
          {(file.size / 1024 / 1024).toFixed(2)} MB
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={onDelete}
        className="shrink-0 hover:bg-red-50 hover:text-red-600"
        aria-label="Delete file"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}
