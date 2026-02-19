import { z } from "zod";

/** Value from ImageUploadField: file (upload on submit) or url. */
export const illustrationValueSchema = z
  .union([
    z.object({ file: z.instanceof(File), url: z.undefined().optional() }),
    z.object({ file: z.undefined().optional(), url: z.string().min(1) }),
  ])
  .nullable()
  .optional();

export const createSchema = z
  .object({
    body: z.string().min(1, "Nội dung đề thi là bắt buộc").max(10000),
    taskType: z.enum(["TASK_1", "TASK_2"]),
    topic: z.string().min(1, "Chủ đề là bắt buộc").max(100),
    name: z.string().max(200).optional(),
    subtopic: z.string().max(100).optional(),
    /** Pending file or URL; resolved to illustrationImageUrl on submit. */
    illustration: illustrationValueSchema,
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
    sourceLabel: z.string().max(100).optional(),
    notes: z.string().max(500).optional(),
  })
  .refine(
    (data) => {
      if (data.taskType !== "TASK_1") return true;
      if (!data.illustration) return false;
      return !!data.illustration.file || !!(data.illustration.url && data.illustration.url.trim());
    },
    { message: "Task 1 bắt buộc có ảnh minh họa.", path: ["illustration"] }
  );

export const updateSchema = z
  .object({
    taskType: z.enum(["TASK_1", "TASK_2"]),
    name: z.string().max(200).optional(),
    body: z.string().min(1, "Nội dung đề thi là bắt buộc").max(10000),
    topic: z.string().min(1, "Chủ đề là bắt buộc").max(100),
    subtopic: z.string().max(100).optional(),
    illustration: illustrationValueSchema,
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
    sourceLabel: z.string().max(100).optional(),
    notes: z.string().max(500).optional(),
  })
  .refine(
    (data) => {
      if (data.taskType !== "TASK_1") return true;
      if (!data.illustration) return false;
      return !!data.illustration.file || !!(data.illustration.url && data.illustration.url.trim());
    },
    { message: "Task 1 bắt buộc có ảnh minh họa.", path: ["illustration"] }
  );

export type CreateFormValues = z.infer<typeof createSchema>;
export type UpdateFormValues = z.infer<typeof updateSchema>;
