"use client";

import { useState, useCallback } from "react";
import { generateCoverPdf, type CoverPageData } from "@/lib/generateCoverPdf";
import { logCoverPageGeneration } from "@/actions/coverpage.actions";
import { usePdfStore } from "@/store/pdfStore";
import { useStudentStore } from "@/store/studentStore";
import { useCoverPageStore } from "@/store/coverpageStore";
import { useLocalProfiles, type StudentProfileLocal } from "@/hooks/useLocalProfiles";
import ProjectReportForm from "@/components/coverpage/ProjectReportForm";
import SavedProfilesPopup from "@/components/coverpage/SavedProfilesPopup";

const ROUTE = "/final-lab-report";

export default function ProjectReportClient() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<StudentProfileLocal | null>(null);

  const handleGenerate = useCallback(
    async (data: {
      studentName: string;
      studentId: string;
      department: string;
      section: string;
      semester: string;
      studentUniversity: string;
      courseTitle: string;
      courseCode: string;
      submissionDate: string;
      experimentName: string;
      experimentNumber: string;
      labPartnerNames?: string;
    }) => {
      setIsGenerating(true);
      try {
        const coverStore = useCoverPageStore.getState();
        const coverData: CoverPageData = {
          studentName: data.studentName,
          studentId: data.studentId,
          department: data.department,
          section: data.section,
          semester: data.semester,
          batch: useStudentStore.getState().batch,
          studentUniversity: data.studentUniversity || "Daffodil International University",
          courseTitle: data.courseTitle,
          courseCode: data.courseCode,
          submissionDate: data.submissionDate,
          teacherName: coverStore.teacherName,
          teacherDesignation: coverStore.teacherDesignation,
          teacherDepartment: coverStore.teacherDepartment,
          teacherUniversity: coverStore.teacherUniversity || "Daffodil International University",
          type: "final-lab-report",
          experimentName: data.experimentName,
          experimentNumber: data.experimentNumber,
          labPartnerNames: data.labPartnerNames,
        };
        const templateId = useCoverPageStore.getState().selectedTemplate;
        const bytes = await generateCoverPdf(coverData, templateId);
        usePdfStore.getState().setCoverPdfBytes(ROUTE, bytes);
        usePdfStore.getState().setPages(ROUTE, [{ id: "cover-0", fileIndex: -1, pageIndex: 0 }]);
        await logCoverPageGeneration({
          type: "final-lab-report",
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
    },
    []
  );

  return (
    <>
      <ProjectReportForm onGenerate={handleGenerate} isGenerating={isGenerating} selectedProfile={selectedProfile} />
      <SavedProfilesPopup onSelect={setSelectedProfile} />
    </>
  );
}
