import mongoose, { Schema, model, models } from "mongoose";

export interface IStudentProfile {
  userId: mongoose.Types.ObjectId | null;
  studentName: string;
  studentId: string;
  department: string;
  section: string;
  semester: string;
  batch: string;
  currentCourses: { courseTitle: string; courseCode: string }[];
  lastUsed: Date;
  createdAt: Date;
}

const StudentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    studentName: { type: String, required: true },
    studentId: { type: String, required: true },
    department: { type: String, required: true },
    section: { type: String, required: true },
    semester: { type: String, required: true },
    batch: { type: String, required: true },
    currentCourses: [
      { courseTitle: String, courseCode: String },
    ],
    lastUsed: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

StudentProfileSchema.index({ userId: 1 });
StudentProfileSchema.index({ studentId: 1 });

export default models.StudentProfile ?? model<IStudentProfile>("StudentProfile", StudentProfileSchema);
