"use client";

import { useState } from "react";
import type { Session } from "next-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Mail, Shield, Trash2, Edit } from "lucide-react";
import { useLocalProfiles } from "@/hooks/useLocalProfiles";
import { useRouter } from "next/navigation";

export default function SettingsForm({ session }: { session: Session }) {
  const { getProfiles, clearProfiles, removeProfile } = useLocalProfiles();
  const [localProfiles, setLocalProfiles] = useState(getProfiles());
  const router = useRouter();

  const handleClearProfiles = () => {
    if (confirm("Are you sure you want to clear all saved profiles? This cannot be undone.")) {
      clearProfiles();
      setLocalProfiles([]);
    }
  };

  const handleDeleteProfile = (studentId: string) => {
    if (confirm("Delete this profile?")) {
      removeProfile(studentId);
      setLocalProfiles(getProfiles());
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="size-16">
              <AvatarImage src={session.user?.image ?? undefined} alt={session.user?.name ?? ""} />
              <AvatarFallback className="text-lg text-white" style={{ backgroundColor: '#4f39f6' }}>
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
            <div className="flex items-center gap-3 rounded-lg p-4" style={{ border: '1px solid rgba(79, 57, 246, 0.3)', backgroundColor: 'rgba(79, 57, 246, 0.05)' }}>
              <Shield className="size-5" style={{ color: '#4f39f6' }} />
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color: '#4f39f6' }}>Role</p>
                <p className="text-sm" style={{ color: '#4f39f6' }}>Administrator</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Saved Profiles</CardTitle>
          <CardDescription>
            You have {localProfiles.length} profile{localProfiles.length !== 1 ? "s" : ""} saved locally
          </CardDescription>
        </CardHeader>
        <CardContent>
          {localProfiles.length > 0 ? (
            <div className="space-y-3">
              {localProfiles.map((profile) => (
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
                <p className="text-sm text-gray-600">{localProfiles.length} saved profile{localProfiles.length !== 1 ? "s" : ""}</p>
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
