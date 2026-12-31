"use client";

import { useEffect, useState } from "react";

export interface CatalogCourseSuggestion {
  id: string;
  section: string;
  term: string;
  termLabel: string;
  courseCode: string;
  courseTitle: string;
  department: string;
  semester: string;
}

export function useCourseSearch(searchQuery: string) {
  const [results, setResults] = useState<CatalogCourseSuggestion[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 1) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/courses?q=${encodeURIComponent(q)}`);
        const data = (await res.json()) as { courses?: CatalogCourseSuggestion[] };
        setResults(data.courses ?? []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  return { results, loading };
}
