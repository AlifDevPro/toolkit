"use client";

import { DndContext, closestCenter, type DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FileText, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UploadedPdfFile } from "./AdvancedPdfEditor";

interface PdfFileManagerProps {
  files: UploadedPdfFile[];
  onFilesChange: (files: UploadedPdfFile[]) => void;
  onDeleteFile: (fileId: string) => void;
}

function FileCard({ file, onDelete }: { file: UploadedPdfFile; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: file.id });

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
      <div className="cursor-grab touch-none active:cursor-grabbing" {...attributes} {...listeners}>
        <GripVertical className="size-5 text-gray-400" />
      </div>
      <div className="flex size-12 items-center justify-center rounded-lg" style={{ backgroundColor: 'rgba(79, 57, 246, 0.1)' }}>
        <FileText className="size-6" style={{ color: '#4f39f6' }} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-900">{file.file.name}</p>
        <p className="text-xs text-gray-500">
          {file.pageCount} page{file.pageCount !== 1 ? "s" : ""} • {(file.file.size / 1024 / 1024).toFixed(2)} MB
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

export default function PdfFileManager({ files, onFilesChange, onDeleteFile }: PdfFileManagerProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = files.findIndex((f) => f.id === active.id);
    const newIndex = files.findIndex((f) => f.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    onFilesChange(arrayMove(files, oldIndex, newIndex));
  };

  return (
    <div>
      <h3 className="mb-3 text-sm font-medium text-gray-700">
        {files.length} file{files.length !== 1 ? "s" : ""} uploaded (drag to reorder)
      </h3>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={files.map((f) => f.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {files.map((file) => (
              <FileCard key={file.id} file={file} onDelete={() => onDeleteFile(file.id)} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
