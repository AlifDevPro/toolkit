"use client";

import { useState, useEffect } from "react";
import type { Session } from "next-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Mail, Shield, Trash2, Edit } from "lucide-react";
import { useLocalProfiles, type StudentProfileLocal } from "@/hooks/useLocalProfiles";
import { getStudentProfiles, deleteStudentProfile, clearAllStudentProfiles } from "@/actions/student.actions";
import { useRouter } from "next/navigation";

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

export default function SettingsForm({ session }: { session: Session }) {
  const { getProfiles, clearProfiles, removeProfile } = useLocalProfiles();
  const [profiles, setProfiles] = useState<StudentProfileLocal[]>([]);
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

  const handleClearProfiles = async () => {
    if (!confirm("Are you sure you want to clear all saved profiles? This cannot be undone.")) return;
    clearProfiles();
    await clearAllStudentProfiles();
    setProfiles(getProfiles());
  };

  const handleDeleteProfile = async (studentId: string) => {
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

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="size-16">
              <AvatarImage src={session.user?.image ?? undefined} alt={session.user?.name ?? ""} />
              <AvatarFallback className="text-lg text-white" style={{ backgroundColor: '#0071e3' }}>
                {session.user?.name?.[0]?.toUpperCase() ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-xl">{session.user?.name ?? "User"}</CardTitle>
              <CardDescription className="mt-1">{session.user?.email}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-4">
            <User className="size-5 text-gray-500" />
            <div className="flex-1">
              <p className="text-sm font-medium">Name</p>
              <p className="text-sm text-gray-600">{session.user?.name ?? "Not set"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-4">
            <Mail className="size-5 text-gray-500" />
            <div className="flex-1">
              <p className="text-sm font-medium">Email</p>
              <p className="text-sm text-gray-600">{session.user?.email ?? "Not set"}</p>
            </div>
          </div>
          {(session.user as { role?: string }).role === "admin" && (
            <div className="flex items-center gap-3 rounded-lg p-4" style={{ border: '1px solid rgba(0, 113, 227, 0.25)', backgroundColor: 'rgba(0, 113, 227, 0.06)' }}>
              <Shield className="size-5" style={{ color: '#0071e3' }} />
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color: '#0071e3' }}>Role</p>
                <p className="text-sm" style={{ color: '#0071e3' }}>Administrator</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Saved Profiles</CardTitle>
          <CardDescription>
            You have {profiles.length} saved profile{profiles.length !== 1 ? "s" : ""} (local & account)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {profiles.length > 0 ? (
            <div className="space-y-3">
              {profiles.map((profile) => (
                <div
                  key={profile.studentId}
                  className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:border-gray-300"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm font-medium text-gray-900">{profile.studentId}</p>
                    <p className="text-sm text-gray-700">{profile.studentName}</p>
                    <p className="text-xs text-gray-500">
                      {profile.department} • {profile.section} • {profile.semester} • Batch {profile.batch}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Navigate to profile page and load this profile
                        router.push(`/profile?load=${encodeURIComponent(profile.studentId)}`);
                      }}
                      className="gap-1.5"
                    >
                      <Edit className="size-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteProfile(profile.studentId)}
                      className="gap-1.5 text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
              <div className="flex justify-between border-t border-gray-200 pt-4">
                <p className="text-sm text-gray-600">{profiles.length} saved profile{profiles.length !== 1 ? "s" : ""}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={handleClearProfiles}
                >
                  <Trash2 className="size-4" />
                  Clear All
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">No saved profiles yet. Profiles are automatically saved when you generate cover pages.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Manage your account settings</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <a href="/api/auth/signout">Sign out of your account</a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
