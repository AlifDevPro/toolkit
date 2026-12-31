"use client";

import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StudentProfileLocal } from "@/hooks/useLocalProfiles";

interface StudentNameSearchProps {
  value: string;
  onInputChange: (value: string) => void;
  onSelectProfile: (profile: StudentProfileLocal) => void;
  profiles: StudentProfileLocal[];
  className?: string;
}

export default function StudentNameSearch({
  value,
  onInputChange,
  onSelectProfile,
  profiles,
  className,
}: StudentNameSearchProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [lastSelected, setLastSelected] = useState("");

  const filteredProfiles = profiles.filter(
    (p) =>
      p.studentName.toLowerCase().includes(value.toLowerCase()) ||
      p.studentId.toLowerCase().includes(value.toLowerCase())
  );

  useEffect(() => {
    // Only show if value changed from last selected and has results
    setShowDropdown(value.length > 0 && filteredProfiles.length > 0 && value !== lastSelected);
  }, [value, filteredProfiles.length, lastSelected]);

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
      <Input
        type="text"
        placeholder="e.g. John Doe"
        value={value}
        onChange={(e) => onInputChange(e.target.value)}
        onFocus={() => value.length > 0 && filteredProfiles.length > 0 && setShowDropdown(true)}
        className={cn(
          "rounded-lg border-border focus:border-[var(--primary-light)] focus:ring-2 focus:ring-[var(--primary-light)]/20",
          className
        )}
        aria-label="Student name"
        aria-expanded={showDropdown}
        aria-autocomplete="list"
      />
      {showDropdown && (
        <div
          className="absolute top-full z-50 mt-2 max-h-60 w-full overflow-auto rounded-2xl border border-black/5 bg-white/95 shadow-[0_12px_40px_rgba(0,0,0,0.12)] backdrop-blur-xl"
          role="listbox"
        >
          <div className="px-3 py-2 text-xs font-medium text-gray-500">Saved Profiles</div>
          {filteredProfiles.map((profile) => (
            <button
              key={profile.studentId}
              type="button"
              role="option"
              onClick={() => {
                onSelectProfile(profile);
                setLastSelected(profile.studentName);
                setShowDropdown(false);
              }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors"
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 113, 227, 0.06)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: 'rgba(29, 29, 31, 0.06)' }}>
                <GraduationCap className="size-4" style={{ color: '#0071e3' }} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900">{profile.studentName}</p>
                <p className="text-xs text-gray-600">
                  <span className="font-mono">{profile.studentId}</span>
                  <span className="text-gray-400"> • </span>
                  {profile.department} • {profile.section} • {profile.semester}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
