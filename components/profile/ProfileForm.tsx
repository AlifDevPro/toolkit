"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useStudentStore } from "@/store/studentStore";
import { saveStudentProfile, getStudentProfiles } from "@/actions/student.actions";
import { useLocalProfiles } from "@/hooks/useLocalProfiles";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DEFAULT_UNIVERSITY } from "@/lib/constants";
import { User, GraduationCap, Save, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";

const profileSchema = z.object({
  studentName: z.string().min(1, "Name is required"),
  studentId: z.string().min(1, "Student ID is required"),
  department: z.string().min(1, "Department is required"),
  section: z.string().min(1, "Section is required"),
  semester: z.string().min(1, "Semester is required"),
  batch: z.string().min(1, "Batch is required"),
  university: z.string().min(1, "University is required"),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfileForm() {
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const studentStore = useStudentStore();
  const searchParams = useSearchParams();
  const { getProfiles, saveProfile, updateProfile } = useLocalProfiles();
  const [loadedFromLocal, setLoadedFromLocal] = useState<{ loadId: string } | null>(null);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      studentName: "",
      studentId: "",
      department: "",
      section: "",
      semester: "",
      batch: "",
      university: DEFAULT_UNIVERSITY,
    },
  });

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true);
      try {
        const loadId = searchParams.get("load");

        // If load param exists, try to load that specific profile from localStorage or MongoDB
        if (loadId) {
          const localProfiles = getProfiles();
          const foundLocal = localProfiles.find((p) => p.studentId === loadId);
          if (foundLocal) {
            setLoadedFromLocal({ loadId });
            form.reset({
              studentName: foundLocal.studentName,
              studentId: foundLocal.studentId,
              department: foundLocal.department,
              section: foundLocal.section,
              semester: foundLocal.semester,
              batch: foundLocal.batch,
              university: DEFAULT_UNIVERSITY,
            });
            setIsLoading(false);
            return;
          }
          // Not in local — check MongoDB for matching profile (e.g. Edit from shared link)
          const result = await getStudentProfiles();
          if (result.success && result.data.length > 0) {
            const foundRemote = result.data.find((p) => p.studentId === loadId);
            if (foundRemote) {
              setLoadedFromLocal(null);
              form.reset({
                studentName: foundRemote.studentName,
                studentId: foundRemote.studentId,
                department: foundRemote.department,
                section: foundRemote.section,
                semester: foundRemote.semester,
                batch: foundRemote.batch,
                university: DEFAULT_UNIVERSITY,
              });
              setIsLoading(false);
              return;
            }
          }
        }

        // Load main profile from MongoDB or store
        setLoadedFromLocal(null);
        const result = await getStudentProfiles();
        if (result.success && result.data.length > 0) {
          const latest = result.data[0];
          form.reset({
            studentName: latest.studentName,
            studentId: latest.studentId,
            department: latest.department,
            section: latest.section,
            semester: latest.semester,
            batch: latest.batch,
            university: DEFAULT_UNIVERSITY,
          });
        } else {
          form.reset({
            studentName: studentStore.studentName,
            studentId: studentStore.studentId,
            department: studentStore.department,
            section: studentStore.section,
            semester: studentStore.semester,
            batch: studentStore.batch,
            university: studentStore.university || DEFAULT_UNIVERSITY,
          });
        }
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();
  }, [searchParams]);

  const onSubmit = async (data: ProfileFormData) => {
    setIsSaving(true);
    try {
      // If we loaded this profile from localStorage (Edit from Settings), only update localStorage.
      // Do NOT save to MongoDB or update Zustand — keep it as a local-only profile.
      if (loadedFromLocal) {
        updateProfile(loadedFromLocal.loadId, {
          studentName: data.studentName,
          studentId: data.studentId,
          department: data.department,
          section: data.section,
          semester: data.semester,
          batch: data.batch,
        });
        setLoadedFromLocal({ loadId: data.studentId }); // Update so future saves stay local if user edits again
        setSaveStatus("success");
        setTimeout(() => setSaveStatus("idle"), 3000);
        return;
      }

      // Main profile flow: save to MongoDB (if logged in), update Zustand, and localStorage
      const result = await saveStudentProfile({
        studentName: data.studentName,
        studentId: data.studentId,
        department: data.department,
        section: data.section,
        semester: data.semester,
        batch: data.batch,
        currentCourses: [],
      });

      if (result.success) {
        useStudentStore.setState({
          studentName: data.studentName,
          studentId: data.studentId,
          department: data.department,
          section: data.section,
          semester: data.semester,
          batch: data.batch,
          university: data.university,
        });
        saveProfile({
          studentName: data.studentName,
          studentId: data.studentId,
          department: data.department,
          section: data.section,
          semester: data.semester,
          batch: data.batch,
        });
        setSaveStatus("success");
        setTimeout(() => setSaveStatus("idle"), 3000);
      } else {
        setSaveStatus("error");
        setTimeout(() => setSaveStatus("idle"), 3000);
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="size-8 animate-spin" style={{ color: '#4f39f6' }} />
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg" style={{ backgroundColor: 'rgba(79, 57, 246, 0.1)' }}>
            <User className="size-5" style={{ color: '#4f39f6' }} />
          </div>
          <h3 className="font-semibold text-gray-900">Personal Information</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Full Name</Label>
            <Input
              {...form.register("studentName")}
              placeholder="e.g. John Doe"
              className="mt-1.5 h-12 px-4 text-base"
            />
            {form.formState.errors.studentName && (
              <p className="mt-1 text-xs text-red-500">{form.formState.errors.studentName.message}</p>
            )}
          </div>
          <div>
            <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Student ID</Label>
            <Input
              {...form.register("studentId")}
              placeholder="e.g. 221-15-1234"
              className="mt-1.5 h-12 px-4 text-base font-mono"
            />
            {form.formState.errors.studentId && (
              <p className="mt-1 text-xs text-red-500">{form.formState.errors.studentId.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg" style={{ backgroundColor: 'rgba(79, 57, 246, 0.1)' }}>
            <GraduationCap className="size-5" style={{ color: '#4f39f6' }} />
          </div>
          <h3 className="font-semibold text-gray-900">Academic Information</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Department</Label>
            <Input
              {...form.register("department")}
              placeholder="e.g. CSE"
              className="mt-1.5 h-12 px-4 text-base"
            />
            {form.formState.errors.department && (
              <p className="mt-1 text-xs text-red-500">{form.formState.errors.department.message}</p>
            )}
          </div>
          <div>
            <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Section</Label>
            <Input
              {...form.register("section")}
              placeholder="e.g. B"
              className="mt-1.5 h-12 px-4 text-base"
            />
            {form.formState.errors.section && (
              <p className="mt-1 text-xs text-red-500">{form.formState.errors.section.message}</p>
            )}
          </div>
          <div>
            <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Semester</Label>
            <Input
              {...form.register("semester")}
              placeholder="e.g. 5th"
              className="mt-1.5 h-12 px-4 text-base"
            />
            {form.formState.errors.semester && (
              <p className="mt-1 text-xs text-red-500">{form.formState.errors.semester.message}</p>
            )}
          </div>
          <div>
            <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Batch</Label>
            <Input
              {...form.register("batch")}
              placeholder="e.g. 60"
              className="mt-1.5 h-12 px-4 text-base"
            />
            {form.formState.errors.batch && (
              <p className="mt-1 text-xs text-red-500">{form.formState.errors.batch.message}</p>
            )}
          </div>
          <div className="sm:col-span-2">
            <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">University</Label>
            <Input
              {...form.register("university")}
              placeholder={DEFAULT_UNIVERSITY}
              className="mt-1.5 h-12 px-4 text-base"
            />
            {form.formState.errors.university && (
              <p className="mt-1 text-xs text-red-500">{form.formState.errors.university.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-4">
        {saveStatus === "success" && (
          <div className="flex items-center gap-2 text-sm text-green-600">
            <CheckCircle2 className="size-4" />
            Profile saved successfully
          </div>
        )}
        {saveStatus === "error" && (
          <div className="flex items-center gap-2 text-sm text-red-600">
            <XCircle className="size-4" />
            Failed to save profile
          </div>
        )}
        <Button
          type="submit"
          disabled={isSaving}
          className="gap-2 px-8 py-6 text-base font-semibold text-white hover:text-white"
          style={{ backgroundColor: isSaving ? '#9ca3af' : '#4f39f6' }}
          onMouseEnter={(e) => !isSaving && (e.currentTarget.style.backgroundColor = '#4228e0')}
          onMouseLeave={(e) => !isSaving && (e.currentTarget.style.backgroundColor = '#4f39f6')}
        >
          {isSaving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="size-4" />
              Save Profile
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
