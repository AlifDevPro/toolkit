import { create } from "zustand";

interface StudentState {
  studentName: string;
  studentId: string;
  department: string;
  section: string;
  semester: string;
  batch: string;
  university: string;
  currentCourses: { courseTitle: string; courseCode: string }[];
  setField: (field: string, value: string | { courseTitle: string; courseCode: string }[]) => void;
  reset: () => void;
}

const initialState = {
  studentName: "",
  studentId: "",
  department: "",
  section: "",
  semester: "",
  batch: "",
  university: "Daffodil International University",
  currentCourses: [] as { courseTitle: string; courseCode: string }[],
};

export const useStudentStore = create<StudentState>((set) => ({
  ...initialState,
  setField: (field, value) =>
    set((state) => ({
      ...state,
      [field]: value,
    })),
  reset: () => set(initialState),
}));
