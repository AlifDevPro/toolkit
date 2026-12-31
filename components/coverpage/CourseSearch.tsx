"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCourseSearch, type CatalogCourseSuggestion } from "@/hooks/useCourseSearch";

interface CourseSearchProps {
  value: string;
  onInputChange: (value: string) => void;
  onSelectCourse: (course: CatalogCourseSuggestion) => void;
  placeholder?: string;
  className?: string;
  mono?: boolean;
  ariaLabel: string;
}

export default function CourseSearch({
  value,
  onInputChange,
  onSelectCourse,
  placeholder,
  className,
  mono = false,
  ariaLabel,
}: CourseSearchProps) {
  const { results, loading } = useCourseSearch(value);
  const [showDropdown, setShowDropdown] = useState(false);
  const [lockedValue, setLockedValue] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setShowDropdown(value.trim().length > 0 && results.length > 0 && value !== lockedValue);
  }, [value, results, lockedValue]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Input
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onInputChange(e.target.value)}
          onFocus={() => value.trim().length > 0 && results.length > 0 && setShowDropdown(true)}
          className={cn(mono && "font-mono", className)}
          aria-label={ariaLabel}
          aria-expanded={showDropdown}
          aria-autocomplete="list"
        />
        {loading && (
          <Loader2
            className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
            aria-hidden
          />
        )}
      </div>
      {showDropdown && (
        <div
          className="absolute top-full z-50 mt-2 max-h-60 w-full overflow-auto rounded-2xl border border-black/5 bg-white/95 shadow-[0_12px_40px_rgba(0,0,0,0.12)] backdrop-blur-xl"
          role="listbox"
        >
          {results.map((course, index) => (
            <button
              key={course.id || `${course.courseCode}-${course.section}-${course.term}-${index}`}
              type="button"
              role="option"
              onClick={() => {
                setLockedValue(mono ? course.courseCode : course.courseTitle);
                onSelectCourse(course);
                setShowDropdown(false);
              }}
              className="flex w-full flex-col px-4 py-2.5 text-left hover:bg-[#f5f5f7]"
            >
              <span className="text-sm font-medium text-[#1d1d1f]">{course.courseTitle}</span>
              <span className="font-mono text-xs text-[#6e6e73]">
                {course.courseCode}
                {course.section ? ` • Batch ${course.section}` : ""}
                {course.term ? ` • ${course.term}` : ""}
                {course.department ? ` • ${course.department}` : ""}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
