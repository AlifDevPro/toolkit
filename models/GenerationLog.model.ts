import mongoose, { Schema, model, models } from "mongoose";

export interface IGenerationLog {
  studentId: string;
  studentName: string;
  department: string;
  section: string;
  semester: string;
  batch: string;
  university: string;
  type: "assignment" | "lab-report" | "final-lab-report";
  courseTitle: string;
  courseCode: string;
  teacherName: string;
  createdAt: Date;
}

const GenerationLogSchema = new Schema<IGenerationLog>(
  {
    studentId: { type: String, required: true, trim: true, index: true },
    studentName: { type: String, required: true, trim: true },
    department: { type: String, default: "", index: true },
    section: { type: String, default: "" },
    semester: { type: String, default: "" },
    batch: { type: String, default: "" },
    university: { type: String, default: "" },
    type: {
      type: String,
      enum: ["assignment", "lab-report", "final-lab-report"],
      required: true,
      index: true,
    },
    courseTitle: { type: String, default: "" },
    courseCode: { type: String, default: "" },
    teacherName: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

GenerationLogSchema.index({ createdAt: -1 });
GenerationLogSchema.index({ studentId: 1, createdAt: -1 });

export default models.GenerationLog ?? model<IGenerationLog>("GenerationLog", GenerationLogSchema);
