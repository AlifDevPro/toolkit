"use client";

import { DndContext, closestCenter, type DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import PdfFileCard from "./PdfFileCard";

interface PdfFileListProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
}

export default function PdfFileList({ files, onFilesChange }: PdfFileListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    
    const oldIndex = files.findIndex((_, i) => `file-${i}` === active.id);
    const newIndex = files.findIndex((_, i) => `file-${i}` === over.id);
    
    if (oldIndex === -1 || newIndex === -1) return;
    
    onFilesChange(arrayMove(files, oldIndex, newIndex));
  };

  const handleDelete = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  if (files.length === 0) return null;

  return (
    <div>
      <h4 className="mb-3 text-sm font-medium text-gray-700">
        {files.length} file{files.length !== 1 ? "s" : ""} to merge (drag to reorder)
      </h4>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={files.map((_, i) => `file-${i}`)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {files.map((file, idx) => (
              <PdfFileCard
                key={`${file.name}-${idx}`}
                file={file}
                index={idx}
                onDelete={() => handleDelete(idx)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
