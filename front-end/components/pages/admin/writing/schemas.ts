import { z } from "zod";

/** Value from ImageUploadField: file (upload on submit) or url. */
export const illustrationValueSchema = z
  .union([
    z.object({ file: z.instanceof(File), url: z.undefined().optional() }),
    z.object({ file: z.undefined().optional(), url: z.string().min(1) }),
  ])
  .nullable()
  .optional();

export const writingTaskSchema = z
  .object({
    body: z.string().min(1, "Nội dung đề thi là bắt buộc").max(10000),
    taskType: z.enum(["TASK_1", "TASK_2"]),
    taskSubtype: z.string().optional().default("UNKNOWN"),
    topic: z.string().max(100).optional(),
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

export type WritingTaskFormValues = z.infer<typeof writingTaskSchema>;
