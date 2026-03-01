import mongoose, { Schema, model, models } from "mongoose";

export interface ICoverPage {
  userId: mongoose.Types.ObjectId | null;
  type: "assignment" | "lab-report" | "project-report";
  department: string;
  teacherName: string;
  courseTitle: string;
  courseCode: string;
  semester: string;
  generatedAt: Date;
}

const CoverPageSchema = new Schema<ICoverPage>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    type: { type: String, enum: ["assignment", "lab-report", "project-report"], required: true },
    department: { type: String, required: true },
    teacherName: { type: String, required: true },
    courseTitle: { type: String, required: true },
    courseCode: { type: String, required: true },
    semester: { type: String, required: true },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

CoverPageSchema.index({ generatedAt: -1 });
CoverPageSchema.index({ department: 1 });
CoverPageSchema.index({ type: 1 });

export default models.CoverPage ?? model<ICoverPage>("CoverPage", CoverPageSchema);
