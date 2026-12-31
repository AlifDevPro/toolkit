"use client";

import { useState, useRef, useEffect } from "react";
import { useTeacherSearch, type Teacher } from "@/hooks/useTeacherSearch";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TeacherSearchProps {
  onChange: (teacher: Teacher & { profileUrl?: string } | null) => void;
  onDesignation?: (d: string) => void;
  onDepartment?: (d: string) => void;
  onEmail?: (e: string) => void;
  onPhone?: (p: string) => void;
  /** Controlled value – when provided, input shows this and triggers search */
  value?: string;
  /** Called when user types – use to sync with form (e.g. form.setValue) */
  onInputChange?: (value: string) => void;
  className?: string;
}

export default function TeacherSearch({
  onChange,
  onDesignation,
  onDepartment,
  onEmail,
  onPhone,
  value,
  onInputChange,
  className,
}: TeacherSearchProps) {
  const [internalValue, setInternalValue] = useState("");
  const searchQuery = value !== undefined ? value : internalValue;
  const { results, loading } = useTeacherSearch(searchQuery);
  const [showDropdown, setShowDropdown] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(false);
  const [lastSelected, setLastSelected] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const handleChange = (v: string) => {
    if (onInputChange) onInputChange(v);
    else setInternalValue(v);
  };

  useEffect(() => {
    // Only show if we have results, not fetching, and value changed from last selection
    setShowDropdown(
      searchQuery.length > 0 && 
      results.length > 0 && 
      !fetchingProfile && 
      searchQuery !== lastSelected
    );
  }, [searchQuery, results, fetchingProfile, lastSelected]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectTeacher = async (t: Teacher) => {
    const profileUrl = `https://faculty.daffodilvarsity.edu.bd/profile/${(t.department ?? "").toLowerCase()}/${t.teacherApiId}.html`;
    
    setFetchingProfile(true);
    setShowDropdown(false);

    try {
      const res = await fetch(`/api/teacher-profile?url=${encodeURIComponent(profileUrl)}`);
      const data = await res.json();
      
      if (data.profile) {
        const profile = data.profile;
        setLastSelected(profile.name);
        handleChange(profile.name);
        onChange({ ...t, name: profile.name, designation: profile.designation, department: profile.department, email: profile.email, phone: profile.phone, profileUrl });
        onDesignation?.(profile.designation);
        onDepartment?.(profile.department);
        onEmail?.(profile.email);
        onPhone?.(profile.phone);
      } else {
        setLastSelected(t.name);
        handleChange(t.name);
        onChange({ ...t, profileUrl });
        onDesignation?.(t.designation ?? "");
        onDepartment?.(t.department ?? "");
      }
    } catch {
      setLastSelected(t.name);
      handleChange(t.name);
      onChange({ ...t, profileUrl });
      onDesignation?.(t.designation ?? "");
      onDepartment?.(t.department ?? "");
    } finally {
      setFetchingProfile(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Input
          type="text"
          placeholder="Search teacher by name..."
          value={searchQuery}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => searchQuery.length > 0 && setShowDropdown(true)}
          disabled={fetchingProfile}
          className={cn(
            "rounded-lg border-border focus:border-[var(--primary-light)] focus:ring-2 focus:ring-[var(--primary-light)]/20",
            className
          )}
          aria-label="Teacher search"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
        />
        {(loading || fetchingProfile) && (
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
          {results.length === 0 && !loading ? (
            <div className="px-4 py-3 text-sm text-muted-foreground">
              No teachers found. Try a different search.
            </div>
          ) : (
            results.map((t) => (
              <button
                key={`${(t.department ?? "").toLowerCase()}:${t.teacherApiId}`}
                type="button"
                role="option"
                onClick={() => handleSelectTeacher(t)}
                className="w-full px-4 py-2 text-left text-sm hover:bg-[var(--surface)]"
              >
                <span className="font-medium">{t.name}</span>
                {t.designation && (
                  <span className="text-muted-foreground"> — {t.designation}</span>
                )}
                {t.department && (
                  <span className="text-xs text-muted-foreground"> • {t.department}</span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
