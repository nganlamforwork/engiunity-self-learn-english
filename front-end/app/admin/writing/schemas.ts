import { z } from "zod";

export const createSchema = z.object({
  body: z.string().min(1, "Nội dung đề thi là bắt buộc").max(10000),
  taskType: z.enum(["TASK_1", "TASK_2"]),
  topic: z.string().min(1, "Chủ đề là bắt buộc").max(100),
  name: z.string().max(200).optional(),
  subtopic: z.string().max(100).optional(),
  illustrationImageUrl: z.string().url("URL không hợp lệ").optional().or(z.literal("")),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  sourceLabel: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
});

export const updateSchema = z.object({
  name: z.string().max(200).optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  sourceLabel: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
});

export type CreateFormValues = z.infer<typeof createSchema>;
export type UpdateFormValues = z.infer<typeof updateSchema>;
