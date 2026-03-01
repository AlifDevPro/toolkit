"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Course {
  courseTitle: string;
  courseCode: string;
}

interface CourseSelectorProps {
  courseTitle: string;
  courseCode: string;
  onCourseTitleChange: (v: string) => void;
  onCourseCodeChange: (v: string) => void;
  savedCourses?: Course[];
  onSelectCourse?: (course: Course) => void;
}

export default function CourseSelector({
  courseTitle,
  courseCode,
  onCourseTitleChange,
  onCourseCodeChange,
  savedCourses = [],
  onSelectCourse,
}: CourseSelectorProps) {
  return (
    <div className="space-y-4">
      {savedCourses.length > 0 && onSelectCourse && (
        <div>
          <Label>Saved courses</Label>
          <select
            className="mt-2 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-[var(--primary-light)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-light)]/20"
            onChange={(e) => {
              const idx = Number(e.target.value);
              if (idx >= 0 && savedCourses[idx]) {
                onSelectCourse(savedCourses[idx]);
              }
            }}
            value=""
          >
            <option value="">Select a saved course...</option>
            {savedCourses.map((c, i) => (
              <option key={i} value={i}>
                {c.courseTitle} ({c.courseCode})
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="courseTitle">Course Title</Label>
          <Input
            id="courseTitle"
            value={courseTitle}
            onChange={(e) => onCourseTitleChange(e.target.value)}
            placeholder="e.g. Data Structures"
            className="mt-2 rounded-lg"
          />
        </div>
        <div>
          <Label htmlFor="courseCode">Course Code</Label>
          <Input
            id="courseCode"
            value={courseCode}
            onChange={(e) => onCourseCodeChange(e.target.value)}
            placeholder="e.g. CSE 201"
            className="mt-2 font-mono rounded-lg"
          />
        </div>
      </div>
    </div>
  );
}
