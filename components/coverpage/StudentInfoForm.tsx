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

const assignmentSchema = z.object({
  studentId: z.string().min(1, "Student ID is required"),
  studentName: z.string().min(1, "Name is required"),
  semester: z.string().min(1, "Semester is required"),
  section: z.string().min(1, "Section is required"),
  department: z.string().min(1, "Department is required"),
  studentUniversity: z.string().min(1, "University is required"),
  courseCode: z.string().min(1, "Course code is required"),
  courseTitle: z.string().min(1, "Course title is required"),
  assignmentTitle: z.string().min(1, "Assignment title is required"),
  assignmentNumber: z.string().min(1, "Assignment number is required"),
  submissionDate: z.string().min(1, "Date is required"),
});

type AssignmentFormData = z.infer<typeof assignmentSchema>;

interface StudentProfileLocal {
  studentId: string;
  studentName: string;
  department: string;
  section: string;
  semester: string;
  batch: string;
}

interface StudentInfoFormProps {
  type: "assignment";
  onGenerate: (data: AssignmentFormData) => void;
  isGenerating?: boolean;
  selectedProfile?: StudentProfileLocal | null;
}

export default function StudentInfoForm({
  type,
  onGenerate,
  isGenerating = false,
  selectedProfile,
}: StudentInfoFormProps) {
  const { saveProfile } = useLocalProfiles();
  const studentStore = useStudentStore.getState();
  const coverStore = useCoverPageStore.getState();

  const form = useForm<AssignmentFormData>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      studentId: studentStore.studentId,
      studentName: studentStore.studentName,
      semester: studentStore.semester,
      section: studentStore.section,
      department: studentStore.department,
      studentUniversity: studentStore.university || DEFAULT_UNIVERSITY,
      courseCode: coverStore.courseCode,
      courseTitle: coverStore.courseTitle,
      submissionDate: coverStore.submissionDate || new Date().toISOString().split("T")[0],
      assignmentTitle: "",
      assignmentNumber: "01",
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

  const onSubmit = (data: AssignmentFormData) => {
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
      courseTitle: data.courseTitle,
      courseCode: data.courseCode,
      submissionDate: data.submissionDate,
      teacherUniversity: coverStore.teacherUniversity || DEFAULT_UNIVERSITY,
    });
    trackEvent("cover_page_generated", { type: "assignment", department: data.department });
    onGenerate(data);
  };

  const sectionClass = "space-y-4 rounded-[18px] bg-white p-6";

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {/* Section 1: Student */}
      <div className={sectionClass}>
        <h4 className="font-medium">Student Information</h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="studentId">Student ID</Label>
            <Input
              id="studentId"
              {...form.register("studentId")}
              className="mt-2 font-mono rounded-lg"
            />
            {form.formState.errors.studentId && (
              <p className="mt-1 text-sm text-destructive">{form.formState.errors.studentId.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="studentName">Name</Label>
            <Input id="studentName" {...form.register("studentName")} className="mt-2 rounded-lg" />
            {form.formState.errors.studentName && (
              <p className="mt-1 text-sm text-destructive">{form.formState.errors.studentName.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="semester">Semester</Label>
            <Input id="semester" {...form.register("semester")} placeholder="e.g. 5" className="mt-2 rounded-lg" />
            {form.formState.errors.semester && (
              <p className="mt-1 text-sm text-destructive">{form.formState.errors.semester.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="section">Section</Label>
            <Input id="section" {...form.register("section")} className="mt-2 rounded-lg" />
            {form.formState.errors.section && (
              <p className="mt-1 text-sm text-destructive">{form.formState.errors.section.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="department">Department</Label>
            <Input id="department" {...form.register("department")} placeholder="e.g. CSE" className="mt-2 rounded-lg" />
            {form.formState.errors.department && (
              <p className="mt-1 text-sm text-destructive">{form.formState.errors.department.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="studentUniversity">University</Label>
            <Input
              id="studentUniversity"
              {...form.register("studentUniversity")}
              placeholder={DEFAULT_UNIVERSITY}
              className="mt-2 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Teacher */}
      <div className={sectionClass}>
        <h4 className="font-medium">Teacher Information</h4>
        <div className="space-y-4">
          <div>
            <Label>Teacher Name</Label>
            <div className="mt-2">
              <TeacherSearch
                onChange={(t) => {
                  if (t) {
                    useCoverPageStore.getState().setField("teacherName", t.name);
                    useCoverPageStore.getState().setField("teacherDesignation", t.designation ?? "");
                    useCoverPageStore.getState().setField("teacherDepartment", t.department ?? "");
                    trackEvent("teacher_selected", { department: form.watch("department") });
                  }
                }}
                onDesignation={(d) => useCoverPageStore.getState().setField("teacherDesignation", d)}
                onDepartment={(d) => useCoverPageStore.getState().setField("teacherDepartment", d)}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="teacherDesignation">Designation</Label>
              <Input
                id="teacherDesignation"
                value={coverStore.teacherDesignation}
                onChange={(e) => useCoverPageStore.getState().setField("teacherDesignation", e.target.value)}
                placeholder="e.g. Assistant Professor"
                className="mt-2 rounded-lg"
              />
            </div>
            <div>
              <Label htmlFor="teacherDepartment">Department</Label>
              <Input
                id="teacherDepartment"
                value={coverStore.teacherDepartment}
                onChange={(e) => useCoverPageStore.getState().setField("teacherDepartment", e.target.value)}
                className="mt-2 rounded-lg"
              />
            </div>
            <div>
              <Label htmlFor="teacherUniversity">University</Label>
              <Input
                id="teacherUniversity"
                value={coverStore.teacherUniversity}
                onChange={(e) => useCoverPageStore.getState().setField("teacherUniversity", e.target.value)}
                placeholder={DEFAULT_UNIVERSITY}
                className="mt-2 rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Course */}
      <div className={sectionClass}>
        <h4 className="font-medium">Course Information</h4>
        <CourseSelector
          courseTitle={form.watch("courseTitle")}
          courseCode={form.watch("courseCode")}
          onCourseTitleChange={(v) => form.setValue("courseTitle", v)}
          onCourseCodeChange={(v) => form.setValue("courseCode", v)}
        />
      </div>

      {/* Section 4: Final - Assignment details */}
      <div className={sectionClass}>
        <h4 className="font-medium">Assignment Details</h4>
        <div className="space-y-4">
          <div>
            <Label htmlFor="assignmentTitle">Assignment Title</Label>
            <Input
              id="assignmentTitle"
              {...form.register("assignmentTitle")}
              className="mt-2 rounded-lg"
            />
            {form.formState.errors.assignmentTitle && (
              <p className="mt-1 text-sm text-destructive">{form.formState.errors.assignmentTitle.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="assignmentNumber">Assignment Number</Label>
            <AssignmentNumberStepper
              value={form.watch("assignmentNumber")}
              onChange={(value) => form.setValue("assignmentNumber", value, { shouldValidate: true })}
            />
            {form.formState.errors.assignmentNumber && (
              <p className="mt-1 text-sm text-destructive">{form.formState.errors.assignmentNumber.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="submissionDate">Submission Date</Label>
            <Input
              id="submissionDate"
              type="date"
              {...form.register("submissionDate")}
              className="mt-2 rounded-lg"
            />
          </div>
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isGenerating}
        className="w-full rounded-lg bg-[var(--primary)] px-6 py-2.5 font-medium hover:bg-[var(--primary-hover)]"
      >
        {isGenerating ? "Generating..." : "Generate Cover Page"}
      </Button>
    </form>
  );
}
