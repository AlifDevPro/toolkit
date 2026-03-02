import { z } from "zod";

export const coverPageTypeSchema = z.enum(["assignment", "lab-report", "final-lab-report"]);

export const assignmentCoverSchema = z.object({
  type: z.literal("assignment"),
  assignmentTitle: z.string().min(1),
  assignmentNumber: z.string().min(1),
});

export const labReportCoverSchema = z.object({
  type: z.literal("lab-report"),
  experimentName: z.string().min(1),
  experimentNumber: z.string().min(1),
  labPartnerNames: z.string().optional(),
});

export const finalLabReportCoverSchema = z.object({
  type: z.literal("final-lab-report"),
  experimentName: z.string().min(1),
  experimentNumber: z.string().min(1),
  labPartnerNames: z.string().optional(),
});
