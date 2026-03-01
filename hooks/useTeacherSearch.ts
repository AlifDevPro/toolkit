"use client";

import { useState, useEffect } from "react";

export interface Teacher {
  teacherApiId: string;
  name: string;
  designation?: string;
  department?: string;
  email?: string;
  phone?: string;
}

/** Pass the search query - fetches when query has 1+ chars, debounced 300ms */
export function useTeacherSearch(searchQuery: string) {
  const [results, setResults] = useState<Teacher[]>([]);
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
        const res = await fetch(`/api/teacher-proxy?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setResults(data.teachers ?? []);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return { results, loading };
}
