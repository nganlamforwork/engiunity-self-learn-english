import * as z from "zod";

export const formSchema = z.object({
  userParagraph: z.string()
    .min(20, "Tối thiểu 20 từ để AI có thể đánh giá chính xác.")
    .max(3000, "Đoạn văn quá dài (giới hạn khoảng 500 từ).")
    .refine((val) => val.split(/\s+/).filter(Boolean).length >= 20, {
      message: "Tối thiểu 20 từ để AI có thể đánh giá cực kỳ chính xác.",
    }),
});

export type FormValues = z.infer<typeof formSchema>;
