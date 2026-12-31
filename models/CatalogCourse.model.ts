import mongoose, { Schema, model, models } from "mongoose";

export interface ICatalogCourse {
  section: string;
  term: string;
  termLabel: string;
  courseCode: string;
  courseTitle: string;
  department: string;
  faculty: string;
  semester: string;
  credit: string;
  prerequisite: string;
  searchKey: string;
  sourceFileName: string;
  createdAt: Date;
  updatedAt: Date;
}

const CatalogCourseSchema = new Schema<ICatalogCourse>(
  {
    section: { type: String, default: "", trim: true, index: true },
    term: { type: String, default: "", trim: true, lowercase: true, index: true },
    termLabel: { type: String, default: "", trim: true },
    courseCode: { type: String, required: true, uppercase: true, trim: true, index: true },
    courseTitle: { type: String, required: true, trim: true, index: true },
    department: { type: String, default: "" },
    faculty: { type: String, default: "" },
    semester: { type: String, default: "", index: true },
    credit: { type: String, default: "" },
    prerequisite: { type: String, default: "" },
    searchKey: { type: String, default: "", index: true },
    sourceFileName: { type: String, default: "" },
  },
  { timestamps: true }
);

CatalogCourseSchema.index({ courseCode: 1, section: 1, semester: 1 }, { unique: true });
CatalogCourseSchema.index({ courseTitle: 1, section: 1 });
CatalogCourseSchema.index({ searchKey: "text", courseCode: "text", courseTitle: "text" });

export default models.CatalogCourse ?? model<ICatalogCourse>("CatalogCourse", CatalogCourseSchema);
