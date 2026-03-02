import { create } from "zustand";

export type CoverTemplateId = "default" | "diu" | "minimal";

interface CoverPageState {
  teacherName: string;
  teacherDesignation: string;
  teacherDepartment: string;
  teacherUniversity: string;
  courseTitle: string;
  courseCode: string;
  submissionDate: string;
  selectedTemplate: CoverTemplateId;
  setField: (field: string, value: string) => void;
  setTemplate: (id: CoverTemplateId) => void;
  reset: () => void;
}

const initialState = {
  teacherName: "",
  teacherDesignation: "",
  teacherDepartment: "",
  teacherUniversity: "Daffodil International University",
  courseTitle: "",
  courseCode: "",
  submissionDate: "",
  selectedTemplate: "diu" as CoverTemplateId,
};

const initialForReset = { ...initialState };

export const useCoverPageStore = create<CoverPageState>((set) => ({
  ...initialState,
  setField: (field, value) =>
    set((state) => ({
      ...state,
      [field]: value,
    })),
  setTemplate: (id) => set({ selectedTemplate: id }),
  reset: () => set((s) => ({ ...s, ...initialForReset })),
}));
