"use client";

export interface StudentProfileLocal {
  studentId: string;
  studentName: string;
  department: string;
  section: string;
  semester: string;
  batch: string;
  lastUsed: string;
}

const STORAGE_KEY = "coverpage_profiles";
const MAX_PROFILES = 5;

export function useLocalProfiles() {
  const getProfiles = (): StudentProfileLocal[] => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored) as StudentProfileLocal[];
      return Array.isArray(parsed) ? parsed.sort((a, b) => 
        new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime()
      ) : [];
    } catch {
      return [];
    }
  };

  const saveProfile = (profile: Omit<StudentProfileLocal, "lastUsed">) => {
    if (typeof window === "undefined") return;
    const profiles = getProfiles().filter((p) => p.studentId !== profile.studentId);
    const newProfile: StudentProfileLocal = {
      ...profile,
      lastUsed: new Date().toISOString(),
    };
    const updated = [newProfile, ...profiles].slice(0, MAX_PROFILES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  /** Update an existing localStorage profile (e.g. when editing). If studentId changed, removes old entry. */
  const updateProfile = (oldStudentId: string, newProfile: Omit<StudentProfileLocal, "lastUsed">) => {
    if (typeof window === "undefined") return;
    const profiles = getProfiles()
      .filter((p) => p.studentId !== oldStudentId)
      .filter((p) => p.studentId !== newProfile.studentId);
    const updatedProfile: StudentProfileLocal = {
      ...newProfile,
      lastUsed: new Date().toISOString(),
    };
    const updated = [updatedProfile, ...profiles].slice(0, MAX_PROFILES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const removeProfile = (studentId: string) => {
    if (typeof window === "undefined") return;
    const profiles = getProfiles().filter((p) => p.studentId !== studentId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
  };

  const clearProfiles = () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_KEY);
  };

  return { getProfiles, saveProfile, updateProfile, removeProfile, clearProfiles };
}
