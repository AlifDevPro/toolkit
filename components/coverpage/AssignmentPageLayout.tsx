"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useStudentStore } from "@/store/studentStore";
import { useCoverPageStore } from "@/store/coverpageStore";
import { useLocalProfiles } from "@/hooks/useLocalProfiles";
import { saveStudentProfile } from "@/actions/student.actions";
import { trackEvent } from "@/hooks/useAnalytics";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DEFAULT_UNIVERSITY } from "@/lib/constants";
import { usePdfStore, selectWorkspace } from "@/store/pdfStore";
import { generateCoverPdf, type CoverPageData } from "@/lib/generateCoverPdf";
import { logCoverPageGeneration } from "@/actions/coverpage.actions";
import { mergeCoverWithPdfs } from "@/lib/pdfUtils";
import {
  User,
  GraduationCap,
  FileText,
  Paperclip,
  Upload,
  Download,
} from "lucide-react";
import TeacherSearch from "./TeacherSearch";
import StudentNameSearch from "./StudentNameSearch";
import PdfFileList from "@/components/pdf/PdfFileList";
import SavedProfilesPopup from "./SavedProfilesPopup";
import TemplateSelector from "./TemplateSelector";
import type { StudentProfileLocal } from "@/hooks/useLocalProfiles";
import { getStudentProfiles } from "@/actions/student.actions";

const ROUTE = "/assignment";

const assignmentSchema = z.object({
  studentName: z.string().min(1, "Required"),
  studentId: z.string().min(1, "Required"),
  section: z.string().min(1, "Required"),
  semester: z.string().min(1, "Required"),
  department: z.string().min(1, "Required"),
  studentUniversity: z.string().min(1, "Required"),
  teacherName: z.string().min(1, "Required"),
  teacherDesignation: z.string().min(1, "Required"),
  teacherDepartment: z.string().min(1, "Required"),
  teacherUniversity: z.string().min(1, "Required"),
  assignmentTitle: z.string().min(1, "Required"),
  courseCode: z.string().min(1, "Required"),
  courseTitle: z.string().min(1, "Required"),
  assignmentNumber: z.string().min(1, "Required"),
  submissionDate: z.string().min(1, "Required"),
});

type FormData = z.infer<typeof assignmentSchema>;

export default function AssignmentPageLayout() {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [selectedProfile, setSelectedProfile] = React.useState<StudentProfileLocal | null>(null);
  const [allProfiles, setAllProfiles] = React.useState<StudentProfileLocal[]>([]);

  const studentStore = useStudentStore.getState();
  const coverStore = useCoverPageStore.getState();
  const { saveProfile, getProfiles } = useLocalProfiles();
  const { coverPdfBytes, coverOnlyBytes, files } = usePdfStore(selectWorkspace(ROUTE));
  const setCoverPdfBytes = (b: Uint8Array | null) => usePdfStore.getState().setCoverPdfBytes(ROUTE, b);
  const setCoverOnlyBytes = (b: Uint8Array | null) => usePdfStore.getState().setCoverOnlyBytes(ROUTE, b);
  const setFiles = (f: File[]) => usePdfStore.getState().setFiles(ROUTE, f);

  useEffect(() => {
    const loadAllProfiles = async () => {
      const local = getProfiles();
      const result = await getStudentProfiles();
      if (result.success && result.data.length > 0) {
        const merged = [...local, ...result.data];
        const unique = Array.from(
          new Map(merged.map((p) => [p.studentId, p])).values()
        );
        setAllProfiles(unique);
      } else {
        setAllProfiles(local);
      }
    };
    loadAllProfiles();
  }, []);

  const form = useForm<FormData>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      studentName: studentStore.studentName,
      studentId: studentStore.studentId,
      section: studentStore.section,
      semester: studentStore.semester,
      department: studentStore.department,
      studentUniversity: studentStore.university || DEFAULT_UNIVERSITY,
      teacherName: coverStore.teacherName,
      teacherDesignation: coverStore.teacherDesignation,
      teacherDepartment: coverStore.teacherDepartment,
      teacherUniversity: coverStore.teacherUniversity || DEFAULT_UNIVERSITY,
      courseCode: coverStore.courseCode,
      courseTitle: coverStore.courseTitle,
      assignmentTitle: "",
      assignmentNumber: "",
      submissionDate: coverStore.submissionDate || new Date().toISOString().split("T")[0],
    },
  });

  const handleProfileSelect = (profile: StudentProfileLocal) => {
    form.reset({
      ...form.getValues(),
      studentName: profile.studentName,
      studentId: profile.studentId,
      department: profile.department,
      section: profile.section,
      semester: profile.semester,
    });
    setSelectedProfile(profile);
  };

  useEffect(() => {
    if (selectedProfile) {
      form.reset({
        ...form.getValues(),
        studentName: selectedProfile.studentName,
        studentId: selectedProfile.studentId,
        department: selectedProfile.department,
        section: selectedProfile.section,
        semester: selectedProfile.semester,
      });
    }
  }, [selectedProfile]);

  const onSubmit = form.handleSubmit(async (data) => {
    setIsGenerating(true);
    try {
      const coverData: CoverPageData = {
        ...data,
        batch: studentStore.batch,
        type: "assignment",
        assignmentTitle: data.assignmentTitle,
        assignmentNumber: data.assignmentNumber,
      };
      const templateId = useCoverPageStore.getState().selectedTemplate;
      const coverBytes = await generateCoverPdf(coverData, templateId);
      setCoverOnlyBytes(coverBytes);
      if (files.length > 0) {
        const resultBytes = await mergeCoverWithPdfs(coverBytes, files);
        setCoverPdfBytes(resultBytes);
      } else {
        setCoverPdfBytes(coverBytes);
      }
      saveProfile({
        studentId: data.studentId,
        studentName: data.studentName,
        department: data.department,
        section: data.section,
        semester: data.semester,
        batch: studentStore.batch,
      });
      saveStudentProfile({
        studentName: data.studentName,
        studentId: data.studentId,
        department: data.department,
        section: data.section,
        semester: data.semester,
        batch: studentStore.batch,
        currentCourses: [{ courseTitle: data.courseTitle, courseCode: data.courseCode }],
      });
      useStudentStore.setState({
        studentName: data.studentName,
        studentId: data.studentId,
        department: data.department,
        section: data.section,
        semester: data.semester,
        university: data.studentUniversity,
      });
      useCoverPageStore.setState({
        teacherName: data.teacherName,
        teacherDesignation: data.teacherDesignation,
        teacherDepartment: data.teacherDepartment,
        teacherUniversity: data.teacherUniversity,
        courseTitle: data.courseTitle,
        courseCode: data.courseCode,
        submissionDate: data.submissionDate,
      });
      trackEvent("cover_page_generated", { type: "assignment", department: data.department });
      await logCoverPageGeneration({
        type: "assignment",
        department: data.department,
        teacherName: data.teacherName,
        courseTitle: data.courseTitle,
        courseCode: data.courseCode,
        semester: data.semester,
      });
    } finally {
      setIsGenerating(false);
    }
  });

  const handleUpload = async (file: File) => {
    setFiles([...files, file]);
  };

  const handleMultipleUpload = async (fileList: FileList) => {
    const pdfFiles = Array.from(fileList).filter(f => f.type === "application/pdf");
    if (pdfFiles.length > 0) {
      setFiles([...files, ...pdfFiles]);
    }
  };

  const handleDownloadCoverOnly = () => {
    const bytes = coverOnlyBytes ?? coverPdfBytes;
    if (!bytes) return;
    const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "assignment-cover.pdf";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleDownloadMerged = () => {
    if (!coverPdfBytes || files.length === 0) return;
    const blob = new Blob([coverPdfBytes as BlobPart], { type: "application/pdf" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "assignment-with-cover.pdf";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const inputRef = React.useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  React.useEffect(() => {
    let cancelled = false;

    const createPreview = async () => {
      if (coverPdfBytes) {
        const blob = new Blob([coverPdfBytes as BlobPart], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        if (!cancelled) {
          setPreviewUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return url;
          });
        }
        return url;
      } else if (files.length > 0) {
        if (files.length === 1) {
          const url = URL.createObjectURL(files[0]);
          if (!cancelled) {
            setPreviewUrl((prev) => {
              if (prev) URL.revokeObjectURL(prev);
              return url;
            });
          }
          return url;
        } else {
          const { mergePDFsWithNormalization } = await import("@/lib/pdfUtils");
          const fileBytes = await Promise.all(
            files.map(async (f) => new Uint8Array(await f.arrayBuffer()))
          );
          const mergedBytes = await mergePDFsWithNormalization(fileBytes);
          const blob = new Blob([mergedBytes as BlobPart], { type: "application/pdf" });
          const url = URL.createObjectURL(blob);
          if (!cancelled) {
            setPreviewUrl((prev) => {
              if (prev) URL.revokeObjectURL(prev);
              return url;
            });
          }
          return url;
        }
      } else {
        if (!cancelled) {
          setPreviewUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return null;
          });
        }
        return null;
      }
    };

    createPreview();

    return () => {
      cancelled = true;
    };
  }, [coverPdfBytes, files]);

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
      <SavedProfilesPopup onSelect={handleProfileSelect} />

      {/* Left Column - Input Cards */}
      <div className="flex w-full flex-col gap-6 lg:w-1/2">
        {/* Student Details */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg" style={{ backgroundColor: 'rgba(79, 57, 246, 0.1)' }}>
              <User className="size-5" style={{ color: '#4f39f6' }} />
            </div>
            <h3 className="font-semibold text-gray-900">Student Details</h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Student Name</Label>
              <div className="mt-1.5">
                <StudentNameSearch
                  value={form.watch("studentName")}
                  onInputChange={(v) => form.setValue("studentName", v)}
                  onSelectProfile={handleProfileSelect}
                  profiles={allProfiles}
                  className="h-12 px-4 text-base"
                />
              </div>
              {form.formState.errors.studentName && <p className="mt-1 text-xs text-red-500">{form.formState.errors.studentName.message}</p>}
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Student ID</Label>
              <Input {...form.register("studentId")} placeholder="e.g. 221-15-1234" className="mt-1.5 h-12 px-4 text-base font-mono" />
              {form.formState.errors.studentId && <p className="mt-1 text-xs text-red-500">{form.formState.errors.studentId.message}</p>}
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Section</Label>
              <Input {...form.register("section")} placeholder="e.g. B" className="mt-1.5 h-12 px-4 text-base" />
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Semester</Label>
              <Input {...form.register("semester")} placeholder="e.g. 5th" className="mt-1.5 h-12 px-4 text-base" />
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Department</Label>
              <Input {...form.register("department")} placeholder="e.g. CSE" className="mt-1.5 h-12 px-4 text-base" />
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">University</Label>
              <Input {...form.register("studentUniversity")} placeholder="e.g. Daffodil International University" className="mt-1.5 h-12 px-4 text-base" />
            </div>
          </div>
        </div>

        {/* Teacher Details */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg" style={{ backgroundColor: 'rgba(79, 57, 246, 0.1)' }}>
              <GraduationCap className="size-5" style={{ color: '#4f39f6' }} />
            </div>
            <h3 className="font-semibold text-gray-900">Teacher Details</h3>
          </div>
          <div className="space-y-4">
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Teacher Name</Label>
              <div className="mt-1.5">
                <TeacherSearch
                  value={form.watch("teacherName")}
                  onInputChange={(v) => form.setValue("teacherName", v)}
                  onChange={(t) => {
                    if (t) {
                      form.setValue("teacherName", t.name);
                      form.setValue("teacherDesignation", t.designation ?? "");
                      form.setValue("teacherDepartment", t.department ?? "");
                    }
                  }}
                  onDesignation={(d) => form.setValue("teacherDesignation", d)}
                  onDepartment={(d) => form.setValue("teacherDepartment", d)}
                  className="h-12 px-4 text-base"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Designation</Label>
              <Input {...form.register("teacherDesignation")} placeholder="e.g. Lecturer" className="mt-1.5 h-12 px-4 text-base" />
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Teacher Department</Label>
              <Input {...form.register("teacherDepartment")} placeholder="e.g. Computer Science & Engineering" className="mt-1.5 h-12 px-4 text-base" />
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">University</Label>
              <Input {...form.register("teacherUniversity")} placeholder="e.g. Daffodil International University" className="mt-1.5 h-12 px-4 text-base" />
            </div>
          </div>
        </div>

        {/* Report Details */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg" style={{ backgroundColor: 'rgba(79, 57, 246, 0.1)' }}>
              <FileText className="size-5" style={{ color: '#4f39f6' }} />
            </div>
            <h3 className="font-semibold text-gray-900">Report Details</h3>
          </div>
          <div className="space-y-4">
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Topic Name</Label>
              <Input {...form.register("assignmentTitle")} placeholder="e.g. Introduction to Cloud Computing" className="mt-1.5 h-12 px-4 text-base" />
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Course Code</Label>
              <Input {...form.register("courseCode")} placeholder="e.g. CSE101" className="mt-1.5 h-12 px-4 text-base font-mono" />
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Course Name</Label>
              <Input {...form.register("courseTitle")} placeholder="e.g. Software Development" className="mt-1.5 h-12 px-4 text-base" />
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Assignment Number</Label>
              <Input {...form.register("assignmentNumber")} placeholder="e.g. 1" className="mt-1.5 h-12 px-4 text-base" />
            </div>
            <div>
              <Label className="text-xs font-medium uppercase tracking-wide text-gray-500">Submission Date</Label>
              <Input {...form.register("submissionDate")} type="date" className="mt-1.5 h-12 px-4 text-base" />
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - PDF Preview & Merge */}
      <div className="flex min-w-0 flex-1 flex-col gap-6 lg:w-1/2">
        {/* Template selector + PDF Preview */}
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <TemplateSelector type="assignment" />
          <h3 className="mb-3 font-semibold text-gray-900">Preview</h3>
          <div className="min-h-[360px] overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
            {previewUrl ? (
              <iframe
                src={`${previewUrl}#toolbar=0&navpanes=0&view=Fit`}
                title="PDF preview"
                className="h-[480px] w-full border-0"
              />
            ) : (
              <div className="flex h-[360px] flex-col items-center justify-center text-gray-500">
                <FileText className="size-16 text-gray-300" />
                <p className="mt-2 text-sm">
                  {files.length > 0 ? "Preview will show after Generate Cover Page" : "Generate cover page or upload PDF to see preview"}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Files to Merge */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg" style={{ backgroundColor: 'rgba(79, 57, 246, 0.1)' }}>
                <Paperclip className="size-5" style={{ color: '#4f39f6' }} />
              </div>
              <h3 className="font-semibold text-gray-900">Optional: Add document</h3>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => inputRef.current?.click()}
              className="gap-1.5 bg-indigo-600 hover:bg-indigo-700"
            >
              <Upload className="size-4" />
              Upload PDF
            </Button>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleMultipleUpload(e.target.files);
              }
              e.target.value = "";
            }}
          />
          <div
            onClick={() => inputRef.current?.click()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length > 0) {
                handleMultipleUpload(e.dataTransfer.files);
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "copy";
            }}
            className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50/50 py-8 transition-colors hover:border-indigo-400 hover:bg-indigo-50/30"
          >
            {files.length > 0 ? (
              <div className="w-full space-y-4 px-4">
                <PdfFileList files={files} onFilesChange={setFiles} />
                <p className="text-center text-xs text-gray-500">
                  Drop or upload more PDFs to add them
                </p>
              </div>
            ) : (
              <>
                <FileText className="size-12 text-gray-400" />
                <p className="mt-3 text-base font-medium text-gray-600">Upload assignment PDF(s)</p>
                <p className="mt-1 text-sm text-gray-500">Drop files here or click to browse • Multiple files supported</p>
              </>
            )}
          </div>
          {coverPdfBytes && (
            <div className="mt-4 space-y-3">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Download</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  onClick={handleDownloadCoverOnly}
                  variant="outline"
                  className="flex-1 gap-2 border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                >
                  <Download className="size-4" />
                  Cover Only
                </Button>
                <Button
                  type="button"
                  onClick={handleDownloadMerged}
                  disabled={files.length === 0}
                  className="flex-1 gap-2 bg-indigo-600 hover:bg-indigo-700"
                  title={files.length === 0 ? "Upload PDF(s) above to merge with cover" : undefined}
                >
                  <Download className="size-4" />
                  Cover + Document
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Generate Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isGenerating}
            className="w-full gap-2 px-8 py-6 text-base font-semibold text-white hover:text-white sm:w-auto"
            style={{ backgroundColor: isGenerating ? '#9ca3af' : '#4f39f6' }}
            onMouseEnter={(e) => !isGenerating && (e.currentTarget.style.backgroundColor = '#4228e0')}
            onMouseLeave={(e) => !isGenerating && (e.currentTarget.style.backgroundColor = '#4f39f6')}
          >
            {isGenerating ? "Generating..." : "Generate Cover Page"}
          </Button>
        </div>
      </div>
    </form>
  );
}
