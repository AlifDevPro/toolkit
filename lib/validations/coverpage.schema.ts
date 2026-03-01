import { z } from "zod";

export const coverPageTypeSchema = z.enum(["assignment", "lab-report", "project-report"]);

export const assignmentCoverSchema = z.object({
  type: z.literal("assignment"),
  assignmentTitle: z.string().min(1),
  assignmentNumber: z.string().min(1),
});

export const labReportCoverSchema = z.object({
  type: z.literal("lab-report"),
  experimentName: z.string().min(1),
  experimentNumber: z.string().min(1),
  experimentDate: z.string().min(1),
  labPartnerNames: z.string().optional(),
});

export const projectReportCoverSchema = z.object({
  type: z.literal("project-report"),
  projectTitle: z.string().min(1),
  groupMembers: z.array(z.string()).min(1),
  projectDuration: z.object({
    start: z.string(),
    end: z.string(),
  }),
  supervisor: z.string().min(1),
  coSupervisor: z.string().optional(),
});
