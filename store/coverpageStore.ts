import { create } from "zustand";

interface CoverPageState {
  teacherName: string;
  teacherDesignation: string;
  teacherDepartment: string;
  teacherUniversity: string;
  courseTitle: string;
  courseCode: string;
  submissionDate: string;
  setField: (field: string, value: string) => void;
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
};

export const useCoverPageStore = create<CoverPageState>((set) => ({
  ...initialState,
  setField: (field, value) =>
    set((state) => ({
      ...state,
      [field]: value,
    })),
  reset: () => set(initialState),
}));
