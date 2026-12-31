"use client";

import { useState, useCallback } from "react";
import { generateCoverPdf, type CoverPageData } from "@/lib/generateCoverPdf";
import { logCoverPageGeneration } from "@/actions/coverpage.actions";
import { usePdfStore } from "@/store/pdfStore";
import { useCoverPageStore } from "@/store/coverpageStore";
import { useStudentStore } from "@/store/studentStore";
import { useLocalProfiles, type StudentProfileLocal } from "@/hooks/useLocalProfiles";
import StudentInfoForm from "@/components/coverpage/StudentInfoForm";
import SavedProfilesPopup from "@/components/coverpage/SavedProfilesPopup";

interface AssignmentFormData {
  studentName: string;
  studentId: string;
  department: string;
  section: string;
  semester: string;
  studentUniversity: string;
  courseTitle: string;
  courseCode: string;
  submissionDate: string;
  assignmentTitle: string;
  assignmentNumber: string;
}

const ROUTE = "/assignment";

export default function AssignmentClient() {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = useCallback(async (data: AssignmentFormData) => {
    setIsGenerating(true);
    try {
      const coverStore = useCoverPageStore.getState();
      const coverData: CoverPageData = {
        ...data,
        batch: useStudentStore.getState().batch,
        studentUniversity: data.studentUniversity || "Daffodil International University",
        teacherName: coverStore.teacherName,
        teacherDesignation: coverStore.teacherDesignation,
        teacherDepartment: coverStore.teacherDepartment,
        teacherUniversity: coverStore.teacherUniversity || "Daffodil International University",
        type: "assignment",
        assignmentTitle: data.assignmentTitle,
        assignmentNumber: data.assignmentNumber,
      };
      const templateId = useCoverPageStore.getState().selectedTemplate;
      const bytes = await generateCoverPdf(coverData, templateId);
      usePdfStore.getState().setCoverPdfBytes(ROUTE, bytes);
      usePdfStore.getState().setPages(ROUTE, [{ id: "cover-0", fileIndex: -1, pageIndex: 0 }]);
      await logCoverPageGeneration({
        type: "assignment",
        department: data.department,
        teacherName: coverStore.teacherName,
        courseTitle: data.courseTitle,
        courseCode: data.courseCode,
        semester: data.semester,
        studentId: data.studentId,
        studentName: data.studentName,
        section: data.section,
        batch: useStudentStore.getState().batch,
        university: data.studentUniversity,
      });
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const [selectedProfile, setSelectedProfile] = useState<StudentProfileLocal | null>(null);

  const handleProfileSelect = useCallback((profile: StudentProfileLocal) => {
    setSelectedProfile(profile);
  }, []);

  return (
    <>
      <StudentInfoForm
        type="assignment"
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
        selectedProfile={selectedProfile}
      />
      <SavedProfilesPopup onSelect={handleProfileSelect} />
    </>
  );
}
