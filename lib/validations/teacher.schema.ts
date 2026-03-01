import { z } from "zod";

export const teacherSearchSchema = z.object({
  q: z.string().min(1).max(100),
});

export const teacherSchema = z.object({
  teacherApiId: z.string(),
  name: z.string(),
  designation: z.string().optional(),
  department: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});
