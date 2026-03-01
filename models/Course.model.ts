import mongoose, { Schema, model, models } from "mongoose";

export interface ICourse {
  userId: mongoose.Types.ObjectId;
  courseTitle: string;
  courseCode: string;
  semester: string;
  createdAt: Date;
}

const CourseSchema = new Schema<ICourse>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    courseTitle: { type: String, required: true },
    courseCode: { type: String, required: true },
    semester: { type: String, required: true },
  },
  { timestamps: true }
);

CourseSchema.index({ userId: 1 });

export default models.Course ?? model<ICourse>("Course", CourseSchema);
