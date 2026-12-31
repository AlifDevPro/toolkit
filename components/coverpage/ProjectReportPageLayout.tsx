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
import { generateLabIndexPdf, type LabIndexRow } from "@/lib/generateLabIndexPdf";
import { logCoverPageGeneration } from "@/actions/coverpage.actions";
import { mergeCoverWithPdfs, mergePDFsWithNormalization } from "@/lib/pdfUtils";
import { User, GraduationCap, FolderKanban, Paperclip, Upload, Download, Plus, Trash2 } from "lucide-react";
import TeacherSearch from "./TeacherSearch";
import CourseSearch from "./CourseSearch";
import AssignmentNumberStepper from "./AssignmentNumberStepper";
import StudentNameSearch from "./StudentNameSearch";
import PdfFileList from "@/components/pdf/PdfFileList";
import SavedProfilesPopup from "./SavedProfilesPopup";
import CoverPagePreview from "./CoverPagePreview";
import type { StudentProfileLocal } from "@/hooks/useLocalProfiles";
import { getStudentProfiles } from "@/actions/student.actions";

const ROUTE = "/final-lab-report";

type LabIndexFormRow = {
  title: string;
  date: string;
  page: string;
};

const MAX_INDEX_ROWS = 14;

const finalLabReportSchema = z.object({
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
  experimentName: z.string().min(1, "Required"),
  experimentNumber: z.string().min(1, "Required"),
  labPartnerNames: z.string().optional(),
  courseCode: z.string().min(1, "Required"),
  courseTitle: z.string().min(1, "Required"),
  submissionDate: z.string().min(1, "Required"),
});

type FormData = z.infer<typeof finalLabReportSchema>;

export default function ProjectReportPageLayout() {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [selectedProfile, setSelectedProfile] = React.useState<StudentProfileLocal | null>(null);
  const [allProfiles, setAllProfiles] = React.useState<StudentProfileLocal[]>([]);
  const [includeIndex, setIncludeIndex] = React.useState(false);
  const [indexRows, setIndexRows] = React.useState<LabIndexFormRow[]>([
    { title: "", date: "", page: "" },
  ]);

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
        const unique = Array.from(new Map(merged.map((p) => [p.studentId, p])).values());
        setAllProfiles(unique);
      } else {
        setAllProfiles(local);
      }
    };
    loadAllProfiles();
  }, []);

  const form = useForm<FormData>({
    resolver: zodResolver(finalLabReportSchema),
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
      experimentName: "",
      experimentNumber: "01",
      labPartnerNames: "",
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

  const handleIndexRowChange = (idx: number, field: keyof LabIndexFormRow, value: string) => {
    setIndexRows((rows) => {
      const next = [...rows];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  const handleAddIndexRow = () => {
    setIndexRows((rows) =>
      rows.length >= MAX_INDEX_ROWS ? rows : [...rows, { title: "", date: "", page: "" }]
    );
  };

  const handleRemoveIndexRow = (idx: number) => {
    setIndexRows((rows) => (rows.length <= 1 ? rows : rows.filter((_, i) => i !== idx)));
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
        type: "final-lab-report",
        experimentName: data.experimentName,
        experimentNumber: data.experimentNumber,
        labPartnerNames: data.labPartnerNames,
      };
      const templateId = useCoverPageStore.getState().selectedTemplate;
      const coverBytes = await generateCoverPdf(coverData, templateId);

      let finalCoverOnlyBytes = coverBytes;
      let indexBytes: Uint8Array | null = null;

      if (includeIndex) {
        const cleanedRows: LabIndexRow[] = indexRows
          .map((row, idx) => ({
            number: idx + 1,
            title: row.title.trim(),
            date: row.date.trim(),
            page: row.page.trim(),
          }))
          .filter((r) => r.title.length > 0);

        if (cleanedRows.length > 0) {
          indexBytes = await generateLabIndexPdf(cleanedRows);
          finalCoverOnlyBytes = await mergePDFsWithNormalization([coverBytes, indexBytes]);
        }
      }

      setCoverOnlyBytes(finalCoverOnlyBytes);

      if (files.length > 0) {
        let resultBytes: Uint8Array;
        if (indexBytes) {
          resultBytes = await mergeCoverWithPdfs(coverBytes, files, [indexBytes]);
        } else {
          resultBytes = await mergeCoverWithPdfs(coverBytes, files);
        }
        setCoverPdfBytes(resultBytes);
      } else {
        setCoverPdfBytes(finalCoverOnlyBytes);
      }
      saveProfile({ studentId: data.studentId, studentName: data.studentName, department: data.department, section: data.section, semester: data.semester, batch: studentStore.batch });
      saveStudentProfile({ studentName: data.studentName, studentId: data.studentId, department: data.department, section: data.section, semester: data.semester, batch: studentStore.batch, currentCourses: [{ courseTitle: data.courseTitle, courseCode: data.courseCode }] });
      useStudentStore.setState({ studentName: data.studentName, studentId: data.studentId, department: data.department, section: data.section, semester: data.semester, university: data.studentUniversity });
      useCoverPageStore.setState({ teacherName: data.teacherName, teacherDesignation: data.teacherDesignation, teacherDepartment: data.teacherDepartment, teacherUniversity: data.teacherUniversity, courseTitle: data.courseTitle, courseCode: data.courseCode, submissionDate: data.submissionDate });
      trackEvent("cover_page_generated", { type: "final-lab-report", department: data.department });
      await logCoverPageGeneration({ type: "final-lab-report", department: data.department, teacherName: data.teacherName, courseTitle: data.courseTitle, courseCode: data.courseCode, semester: data.semester, studentId: data.studentId, studentName: data.studentName, section: data.section, batch: studentStore.batch, university: data.studentUniversity });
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

  const inputRef = React.useRef<HTMLInputElement>(null);

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
      <SavedProfilesPopup onSelect={handleProfileSelect} />

      <div className="flex w-full flex-col gap-6 lg:w-1/2">
        <div className="rounded-[18px] bg-white p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg" style={{ backgroundColor: '#0071e3' }}>
              <User className="size-5 text-white" />
            </div>
            <h3 className="text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">Student Details</h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-[13px] font-medium text-[#6e6e73]">Student Name</Label>
              <div className="mt-1.5">
                <StudentNameSearch value={form.watch("studentName")} onInputChange={(v) => form.setValue("studentName", v)} onSelectProfile={handleProfileSelect} profiles={allProfiles} className="h-12 px-4 text-base" />
              </div>
            </div>
            <div><Label className="text-[13px] font-medium text-[#6e6e73]">Student ID</Label><Input {...form.register("studentId")} placeholder="e.g. 221-15-1234" className="mt-1.5 h-12 px-4 text-base font-mono" /></div>
            <div><Label className="text-[13px] font-medium text-[#6e6e73]">Section</Label><Input {...form.register("section")} placeholder="e.g. B" className="mt-1.5 h-12 px-4 text-base" /></div>
            <div><Label className="text-[13px] font-medium text-[#6e6e73]">Semester</Label><Input {...form.register("semester")} placeholder="e.g. 5th" className="mt-1.5 h-12 px-4 text-base" /></div>
            <div><Label className="text-[13px] font-medium text-[#6e6e73]">Department</Label><Input {...form.register("department")} placeholder="e.g. CSE" className="mt-1.5 h-12 px-4 text-base" /></div>
            <div><Label className="text-[13px] font-medium text-[#6e6e73]">University</Label><Input {...form.register("studentUniversity")} placeholder={DEFAULT_UNIVERSITY} className="mt-1.5 h-12 px-4 text-base" /></div>
          </div>
        </div>

        <div className="rounded-[18px] bg-white p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg" style={{ backgroundColor: 'rgba(29, 29, 31, 0.06)' }}>
              <GraduationCap className="size-5" style={{ color: '#0071e3' }} />
            </div>
            <h3 className="text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">Teacher Details</h3>
          </div>
          <div className="space-y-4">
            <div>
              <Label className="text-[13px] font-medium text-[#6e6e73]">Teacher Name</Label>
              <div className="mt-1.5">
                <TeacherSearch value={form.watch("teacherName")} onInputChange={(v) => form.setValue("teacherName", v)} onChange={(t) => { if (t) { form.setValue("teacherName", t.name); form.setValue("teacherDesignation", t.designation ?? ""); form.setValue("teacherDepartment", t.department ?? ""); } }} onDesignation={(d) => form.setValue("teacherDesignation", d)} onDepartment={(d) => form.setValue("teacherDepartment", d)} className="h-12 px-4 text-base" />
              </div>
            </div>
            <div><Label className="text-[13px] font-medium text-[#6e6e73]">Designation</Label><Input {...form.register("teacherDesignation")} placeholder="e.g. Lecturer" className="mt-1.5 h-12 px-4 text-base" /></div>
            <div><Label className="text-[13px] font-medium text-[#6e6e73]">Teacher Department</Label><Input {...form.register("teacherDepartment")} placeholder="e.g. Computer Science & Engineering" className="mt-1.5 h-12 px-4 text-base" /></div>
            <div><Label className="text-[13px] font-medium text-[#6e6e73]">University</Label><Input {...form.register("teacherUniversity")} placeholder={DEFAULT_UNIVERSITY} className="mt-1.5 h-12 px-4 text-base" /></div>
          </div>
        </div>

        <div className="rounded-[18px] bg-white p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg" style={{ backgroundColor: '#0071e3' }}>
              <FolderKanban className="size-5 text-white" />
            </div>
            <h3 className="text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">Experiment Details</h3>
          </div>
          <div className="space-y-4">
            <div><Label className="text-[13px] font-medium text-[#6e6e73]">Experiment Name</Label><Input {...form.register("experimentName")} placeholder="e.g. Ohm's Law" className="mt-1.5 h-12 px-4 text-base" /></div>
            <div>
              <Label className="text-[13px] font-medium text-[#6e6e73]">Experiment Number</Label>
              <AssignmentNumberStepper
                label="Experiment number"
                value={form.watch("experimentNumber")}
                onChange={(value) => form.setValue("experimentNumber", value, { shouldValidate: true })}
              />
            </div>
            <div>
              <Label className="text-[13px] font-medium text-[#6e6e73]">Course Name</Label>
              <div className="mt-1.5">
                <CourseSearch value={form.watch("courseTitle")} onInputChange={(v) => form.setValue("courseTitle", v)} onSelectCourse={(course) => { form.setValue("courseCode", course.courseCode); form.setValue("courseTitle", course.courseTitle); }} placeholder="Search course name" className="h-12 px-4 text-base" ariaLabel="Course name" />
              </div>
            </div>
            <div>
              <Label className="text-[13px] font-medium text-[#6e6e73]">Course Code</Label>
              <div className="mt-1.5">
                <CourseSearch mono value={form.watch("courseCode")} onInputChange={(v) => form.setValue("courseCode", v)} onSelectCourse={(course) => { form.setValue("courseCode", course.courseCode); form.setValue("courseTitle", course.courseTitle); }} placeholder="e.g. CSE101" className="h-12 px-4 text-base" ariaLabel="Course code" />
              </div>
            </div>
            <div><Label className="text-[13px] font-medium text-[#6e6e73]">Submission Date</Label><Input {...form.register("submissionDate")} type="date" className="mt-1.5 h-12 px-4 text-base" /></div>
          </div>
        </div>

        <div className="rounded-[18px] bg-white p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg" style={{ backgroundColor: "rgba(29, 29, 31, 0.06)" }}>
                <FolderKanban className="size-5" style={{ color: "#0071e3" }} />
              </div>
              <div>
                <h3 className="text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">Final Lab Index (optional)</h3>
                <p className="text-xs text-gray-500">
                  Add an index page listing all experiments. If you leave this off, only the cover page is generated.
                </p>
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <span className="text-xs font-medium text-gray-600">Generate index</span>
              <button
                type="button"
                onClick={() => setIncludeIndex((v) => !v)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full border transition-colors ${
                  includeIndex ? "border-[#0071e3] bg-[#0071e3]/50" : "border-gray-300 bg-gray-200"
                }`}
                aria-pressed={includeIndex}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    includeIndex ? "translate-x-4" : "translate-x-1"
                  }`}
                />
              </button>
            </label>
          </div>

          {includeIndex && (
            <div className="mt-3 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-gray-600">
                  Up to {MAX_INDEX_ROWS} experiments. Short, clear titles work best so they fit nicely.
                </p>
              </div>

              <div className="space-y-2">
                {indexRows.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3 sm:grid-cols-[40px,2fr,auto,auto,32px]"
                  >
                    <div className="flex items-center justify-center text-xs font-semibold text-gray-500">
                      {String(idx + 1).padStart(2, "0")}
                    </div>
                    <div>
                      <Label className="text-[10px] font-medium uppercase tracking-wide text-gray-500">
                        Experiment title
                      </Label>
                      <Input
                        value={row.title}
                        onChange={(e) => handleIndexRowChange(idx, "title", e.target.value.slice(0, 90))}
                        placeholder="e.g. Binary Search Tree Deletion"
                        className="mt-1 h-8 px-2 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px] font-medium uppercase tracking-wide text-gray-500">
                        Date
                      </Label>
                      <Input
                        type="date"
                        value={row.date}
                        onChange={(e) => handleIndexRowChange(idx, "date", e.target.value)}
                        className="mt-1 h-8 px-2 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px] font-medium uppercase tracking-wide text-gray-500">
                        Page
                      </Label>
                      <Input
                        value={row.page}
                        onChange={(e) => handleIndexRowChange(idx, "page", e.target.value.slice(0, 4))}
                        placeholder="e.g. 5"
                        className="mt-1 h-8 px-2 text-xs"
                      />
                    </div>
                    <div className="flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveIndexRow(idx)}
                        className="rounded-full p-1 text-gray-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                        disabled={indexRows.length <= 1}
                        aria-label="Remove experiment"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {indexRows.length < MAX_INDEX_ROWS && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddIndexRow}
                  className="mt-1 gap-1.5 border-dashed border-gray-300 text-xs text-gray-700 hover:bg-gray-50"
                >
                  <Plus className="size-3.5" />
                  Add experiment row
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-6 lg:w-1/2">
        <div className="rounded-[18px] bg-white p-5 sm:p-6">
          <h3 className="mb-3 text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">Preview</h3>
          <CoverPagePreview
            coverPdfBytes={coverPdfBytes}
            files={files}
            type="final-lab-report"
            emptyIcon={<FolderKanban className="size-16 text-gray-300" />}
            emptyLabel="Loading template preview…"
          />
        </div>

        <div className="rounded-[18px] bg-white p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg" style={{ backgroundColor: 'rgba(29, 29, 31, 0.06)' }}>
                <Paperclip className="size-5" style={{ color: '#0071e3' }} />
              </div>
              <h3 className="text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">Optional: Add document</h3>
            </div>
            <Button type="button" size="sm" onClick={() => inputRef.current?.click()} className="gap-1.5 text-white hover:text-white" style={{ backgroundColor: '#0071e3' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0077ed'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0071e3'}><Upload className="size-4" />Upload PDF</Button>
          </div>
          <input ref={inputRef} type="file" accept="application/pdf" multiple className="hidden" onChange={(e) => { if (e.target.files && e.target.files.length > 0) { handleMultipleUpload(e.target.files); } e.target.value = ""; }} />
          <div onClick={() => inputRef.current?.click()} onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files.length > 0) { handleMultipleUpload(e.dataTransfer.files); } }} onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; }} className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-[18px] bg-[#f5f5f7] py-8 transition-colors hover:bg-[#ececf0]">
            {files.length > 0 ? (
              <div className="w-full space-y-4 px-4">
                <PdfFileList files={files} onFilesChange={setFiles} />
                <p className="text-center text-xs text-gray-500">Drop or upload more PDFs to add them</p>
              </div>
            ) : (
              <>
                <FolderKanban className="size-12 text-gray-400" />
                <p className="mt-3 text-base font-medium text-gray-600">Upload final lab report PDF(s)</p>
                <p className="mt-1 text-sm text-gray-500">Drop files here or click to browse • Multiple files supported</p>
              </>
            )}
          </div>
          {coverPdfBytes && (
            <div className="mt-4 space-y-3">
              <p className="text-[13px] font-medium text-[#6e6e73]">Download</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button type="button" onClick={() => { const bytes = coverOnlyBytes ?? coverPdfBytes; if (!bytes) return; const blob = new Blob([bytes as BlobPart], { type: "application/pdf" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "final-lab-report-cover.pdf"; a.click(); URL.revokeObjectURL(a.href); }} variant="outline" className="flex-1 gap-2 border-[#d2d2d7] text-[#1d1d1f] hover:bg-[#f5f5f7]"><Download className="size-4" />Cover Only</Button>
                <Button type="button" onClick={() => { if (!coverPdfBytes || files.length === 0) return; const blob = new Blob([coverPdfBytes as BlobPart], { type: "application/pdf" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "final-lab-report-with-cover.pdf"; a.click(); URL.revokeObjectURL(a.href); }} disabled={files.length === 0} className="flex-1 gap-2 text-white hover:text-white" style={{ backgroundColor: '#0071e3' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0077ed'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0071e3'} title={files.length === 0 ? "Upload PDF(s) above to merge with cover" : undefined}><Download className="size-4" />Cover + Document</Button>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isGenerating} className="w-full gap-2 px-8 py-6 text-base font-semibold text-white hover:text-white sm:w-auto" style={{ backgroundColor: isGenerating ? '#9ca3af' : '#0071e3' }} onMouseEnter={(e) => !isGenerating && (e.currentTarget.style.backgroundColor = '#0077ed')} onMouseLeave={(e) => !isGenerating && (e.currentTarget.style.backgroundColor = '#0071e3')}>{isGenerating ? "Generating..." : "Generate Cover Page"}</Button>
        </div>
      </div>
    </form>
  );
}
