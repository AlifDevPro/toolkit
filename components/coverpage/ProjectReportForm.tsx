"use client";

import { useEffect } from "react";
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
import TeacherSearch from "./TeacherSearch";
import CourseSelector from "./CourseSelector";
import AssignmentNumberStepper from "./AssignmentNumberStepper";
import { DEFAULT_UNIVERSITY } from "@/lib/constants";

const finalLabReportSchema = z.object({
  studentId: z.string().min(1),
  studentName: z.string().min(1),
  department: z.string().min(1),
  section: z.string().min(1),
  semester: z.string().min(1),
  studentUniversity: z.string().min(1),
  courseTitle: z.string().min(1),
  courseCode: z.string().min(1),
  submissionDate: z.string().min(1),
  experimentName: z.string().min(1),
  experimentNumber: z.string().min(1),
  labPartnerNames: z.string().optional(),
});

type FinalLabReportFormData = z.infer<typeof finalLabReportSchema>;

interface ProjectReportFormProps {
  onGenerate: (data: FinalLabReportFormData) => void;
  isGenerating?: boolean;
  selectedProfile?: { studentId: string; studentName: string; department: string; section: string; semester: string; batch: string } | null;
}

const sectionClass = "space-y-4 rounded-[18px] bg-white p-6";

export default function ProjectReportForm({ onGenerate, isGenerating = false, selectedProfile }: ProjectReportFormProps) {
  const { saveProfile } = useLocalProfiles();
  const studentStore = useStudentStore.getState();
  const coverStore = useCoverPageStore.getState();

  const form = useForm<FinalLabReportFormData>({
    resolver: zodResolver(finalLabReportSchema),
    defaultValues: {
      studentId: studentStore.studentId,
      studentName: studentStore.studentName,
      department: studentStore.department,
      section: studentStore.section,
      semester: studentStore.semester,
      studentUniversity: studentStore.university || DEFAULT_UNIVERSITY,
      courseTitle: coverStore.courseTitle,
      courseCode: coverStore.courseCode,
      submissionDate: coverStore.submissionDate || new Date().toISOString().split("T")[0],
      experimentName: "",
      experimentNumber: "01",
      labPartnerNames: "",
    },
  });

  useEffect(() => {
    if (selectedProfile) {
      const current = form.getValues();
      form.reset({
        ...current,
        studentName: selectedProfile.studentName,
        studentId: selectedProfile.studentId,
        department: selectedProfile.department,
        section: selectedProfile.section,
        semester: selectedProfile.semester,
      });
    }
  }, [selectedProfile]);

  const onSubmit = (data: FinalLabReportFormData) => {
    saveProfile({ studentId: data.studentId, studentName: data.studentName, department: data.department, section: data.section, semester: data.semester, batch: studentStore.batch });
    saveStudentProfile({ studentName: data.studentName, studentId: data.studentId, department: data.department, section: data.section, semester: data.semester, batch: studentStore.batch, currentCourses: [{ courseTitle: data.courseTitle, courseCode: data.courseCode }] });
    useStudentStore.setState({ studentName: data.studentName, studentId: data.studentId, department: data.department, section: data.section, semester: data.semester, university: data.studentUniversity });
    useCoverPageStore.setState({ courseTitle: data.courseTitle, courseCode: data.courseCode, submissionDate: data.submissionDate, teacherUniversity: coverStore.teacherUniversity || DEFAULT_UNIVERSITY });
    trackEvent("cover_page_generated", { type: "final-lab-report", department: data.department });
    onGenerate(data);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className={sectionClass}>
        <h4 className="font-medium">Student Information</h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="studentId">Student ID</Label><Input id="studentId" {...form.register("studentId")} className="mt-2 font-mono rounded-lg" /></div>
          <div><Label htmlFor="studentName">Name</Label><Input id="studentName" {...form.register("studentName")} className="mt-2 rounded-lg" /></div>
          <div><Label htmlFor="semester">Semester</Label><Input id="semester" {...form.register("semester")} placeholder="e.g. 5" className="mt-2 rounded-lg" /></div>
          <div><Label htmlFor="section">Section</Label><Input id="section" {...form.register("section")} className="mt-2 rounded-lg" /></div>
          <div><Label htmlFor="department">Department</Label><Input id="department" {...form.register("department")} placeholder="e.g. CSE" className="mt-2 rounded-lg" /></div>
          <div><Label htmlFor="studentUniversity">University</Label><Input id="studentUniversity" {...form.register("studentUniversity")} placeholder={DEFAULT_UNIVERSITY} className="mt-2 rounded-lg" /></div>
        </div>
      </div>

      <div className={sectionClass}>
        <h4 className="font-medium">Teacher Information</h4>
        <div className="space-y-4">
          <div><Label>Teacher Name</Label><div className="mt-2"><TeacherSearch onChange={(t) => { if (t) { useCoverPageStore.getState().setField("teacherName", t.name); useCoverPageStore.getState().setField("teacherDesignation", t.designation ?? ""); useCoverPageStore.getState().setField("teacherDepartment", t.department ?? ""); } }} onDesignation={(d) => useCoverPageStore.getState().setField("teacherDesignation", d)} onDepartment={(d) => useCoverPageStore.getState().setField("teacherDepartment", d)} /></div></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><Label>Designation</Label><Input value={coverStore.teacherDesignation} onChange={(e) => useCoverPageStore.getState().setField("teacherDesignation", e.target.value)} placeholder="e.g. Assistant Professor" className="mt-2 rounded-lg" /></div>
            <div><Label>Department</Label><Input value={coverStore.teacherDepartment} onChange={(e) => useCoverPageStore.getState().setField("teacherDepartment", e.target.value)} className="mt-2 rounded-lg" /></div>
            <div><Label>University</Label><Input value={coverStore.teacherUniversity} onChange={(e) => useCoverPageStore.getState().setField("teacherUniversity", e.target.value)} placeholder={DEFAULT_UNIVERSITY} className="mt-2 rounded-lg" /></div>
          </div>
        </div>
      </div>

      <div className={sectionClass}>
        <h4 className="font-medium">Course Information</h4>
        <CourseSelector courseTitle={form.watch("courseTitle")} courseCode={form.watch("courseCode")} onCourseTitleChange={(v) => form.setValue("courseTitle", v)} onCourseCodeChange={(v) => form.setValue("courseCode", v)} />
      </div>

      <div className={sectionClass}>
        <h4 className="font-medium">Experiment Details</h4>
        <div className="space-y-4">
          <div><Label htmlFor="experimentName">Experiment Name</Label><Input id="experimentName" {...form.register("experimentName")} placeholder="e.g. Ohm's Law" className="mt-2 rounded-lg" /></div>
          <div>
            <Label htmlFor="experimentNumber">Experiment Number</Label>
            <AssignmentNumberStepper
              label="Experiment number"
              value={form.watch("experimentNumber")}
              onChange={(value) => form.setValue("experimentNumber", value, { shouldValidate: true })}
            />
          </div>
          <div><Label htmlFor="submissionDate">Submission Date</Label><Input id="submissionDate" type="date" {...form.register("submissionDate")} className="mt-2 rounded-lg" /></div>
        </div>
      </div>

      <Button type="submit" size="lg" disabled={isGenerating} className="w-full rounded-lg bg-[var(--primary)] px-6 py-2.5 font-medium hover:bg-[var(--primary-hover)]">{isGenerating ? "Generating..." : "Generate Cover Page"}</Button>
    </form>
  );
}
