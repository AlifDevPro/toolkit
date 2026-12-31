"use client";

import { useState, useEffect } from "react";
import { useLocalProfiles, type StudentProfileLocal } from "@/hooks/useLocalProfiles";
import { getStudentProfiles, deleteStudentProfile } from "@/actions/student.actions";
import { X, User, GraduationCap, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface SavedProfilesPopupProps {
  onSelect: (profile: StudentProfileLocal) => void;
}

function mergeProfiles(
  local: StudentProfileLocal[],
  remote: { studentId: string; studentName: string; department: string; section: string; semester: string; batch: string; lastUsed: string }[]
): StudentProfileLocal[] {
  const byId = new Map<string, StudentProfileLocal>();
  const toProfile = (p: StudentProfileLocal | (typeof remote)[0]): StudentProfileLocal => ({
    studentId: p.studentId,
    studentName: p.studentName,
    department: p.department,
    section: p.section,
    semester: p.semester,
    batch: p.batch,
    lastUsed: "lastUsed" in p && typeof p.lastUsed === "string" ? p.lastUsed : new Date().toISOString(),
  });
  for (const p of [...local, ...remote]) {
    const prof = toProfile(p);
    const existing = byId.get(prof.studentId);
    if (!existing || new Date(prof.lastUsed) > new Date(existing.lastUsed)) {
      byId.set(prof.studentId, prof);
    }
  }
  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime()
  );
}

export default function SavedProfilesPopup({ onSelect }: SavedProfilesPopupProps) {
  const { getProfiles, removeProfile } = useLocalProfiles();
  const [profiles, setProfiles] = useState<StudentProfileLocal[]>([]);
  const [dismissed, setDismissed] = useState(false);
  const router = useRouter();

  const loadProfiles = () => {
    const local = getProfiles();
    getStudentProfiles().then((res) => {
      if (res.success && res.data.length > 0) {
        setProfiles(mergeProfiles(local, res.data));
      } else {
        setProfiles(local);
      }
    });
  };

  useEffect(() => {
    loadProfiles();
  }, []);

  const handleDelete = async (e: React.MouseEvent, studentId: string) => {
    e.stopPropagation();
    if (!confirm("Delete this profile?")) return;
    removeProfile(studentId);
    await deleteStudentProfile(studentId);
    const local = getProfiles();
    const res = await getStudentProfiles();
    if (res.success && res.data.length > 0) {
      setProfiles(mergeProfiles(local, res.data));
    } else {
      setProfiles(local);
    }
  };

  const handleEdit = (e: React.MouseEvent, studentId: string) => {
    e.stopPropagation();
    setDismissed(true);
    router.push(`/profile?load=${encodeURIComponent(studentId)}`);
  };

  if (profiles.length === 0 || dismissed) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        aria-hidden
        onClick={() => setDismissed(true)}
      />
      <div
        className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 animate-fadeIn rounded-[22px] bg-white p-6 shadow-[0_24px_80px_rgba(0,0,0,0.18)]"
        role="dialog"
        aria-label="Saved profiles"
        aria-modal="true"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-full" style={{ backgroundColor: 'rgba(29, 29, 31, 0.06)' }}>
              <User className="size-5" style={{ color: '#0071e3' }} />
            </div>
            <h3 className="text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">Saved Profiles</h3>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDismissed(true)}
            aria-label="Close"
            className="rounded-full"
          >
            <X className="size-5" />
          </Button>
        </div>
        <p className="mb-4 text-sm text-gray-500">Select a profile to fill the form instantly</p>
        <ul className="space-y-2">
          {profiles.map((p) => (
            <li key={p.studentId}>
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 transition-colors hover:bg-[#f5f5f7]">
                <button
                  type="button"
                  onClick={() => {
                    onSelect(p);
                    setDismissed(true);
                  }}
                  className="flex flex-1 items-center gap-3 px-4 py-3 text-left"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: 'rgba(29, 29, 31, 0.06)' }}>
                    <GraduationCap className="size-5" style={{ color: '#0071e3' }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block font-mono text-sm font-medium text-gray-900">{p.studentId}</span>
                    <span className="block text-sm text-gray-600">{p.studentName}</span>
                    <span className="block text-xs text-gray-500">{p.department} • {p.section} • {p.semester}</span>
                  </div>
                </button>
                <div className="flex shrink-0 gap-1 pr-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleEdit(e, p.studentId)}
                    className="size-8"
                    aria-label="Edit profile"
                    style={{ color: '#0071e3' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(29, 29, 31, 0.06)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <Edit className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleDelete(e, p.studentId)}
                    className="size-8 hover:bg-red-100"
                    aria-label="Delete profile"
                  >
                    <Trash2 className="size-3.5 text-red-600" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
