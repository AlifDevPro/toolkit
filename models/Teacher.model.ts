import mongoose, { Schema, model, models } from "mongoose";

export interface ITeacher {
  teacherApiId: string;
  name: string;
  designation: string;
  department: string;
  email: string;
  phone: string;
  cachedAt: Date;
}

const TeacherSchema = new Schema<ITeacher>(
  {
    teacherApiId: { type: String, required: true },
    name: { type: String, required: true },
    designation: { type: String, default: "" },
    department: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    cachedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

TeacherSchema.index({ teacherApiId: 1, department: 1 }, { unique: true });
TeacherSchema.index({ cachedAt: 1 }, { expireAfterSeconds: 86400 });

export default models.Teacher ?? model<ITeacher>("Teacher", TeacherSchema);
