import { WritingTaskSubtype } from "@/types/writing";

export interface SubtypeOption {
  value: WritingTaskSubtype;
  label: {
    vi: string;
    en: string;
  };
}

export const WRITING_TASK_SUBTYPES: Record<WritingTaskSubtype, SubtypeOption> = {
  UNKNOWN: {
    value: "UNKNOWN",
    label: { vi: "Chưa chọn", en: "Unknown" },
  },
  // Task 1
  BAR_CHART: {
    value: "BAR_CHART",
    label: { vi: "Biểu đồ cột", en: "Bar chart" },
  },
  LINE_GRAPH: {
    value: "LINE_GRAPH",
    label: { vi: "Biểu đồ đường", en: "Line graph" },
  },
  PIE_CHART: {
    value: "PIE_CHART",
    label: { vi: "Biểu đồ tròn", en: "Pie chart" },
  },
  TABLE: {
    value: "TABLE",
    label: { vi: "Bảng số liệu", en: "Table" },
  },
  MAP: {
    value: "MAP",
    label: { vi: "Bản đồ", en: "Map" },
  },
  PROCESS: {
    value: "PROCESS",
    label: { vi: "Quy trình", en: "Process" },
  },
  MIXED: {
    value: "MIXED",
    label: { vi: "Biểu đồ kết hợp", en: "Mixed" },
  },
  // Task 2
  OPINION: {
    value: "OPINION",
    label: { vi: "Nêu ý kiến", en: "Opinion" },
  },
  DISCUSSION: {
    value: "DISCUSSION",
    label: { vi: "Thảo luận", en: "Discussion" },
  },
  PROBLEM_SOLUTION: {
    value: "PROBLEM_SOLUTION",
    label: { vi: "Vấn đề & Giải pháp", en: "Problem and Solution" },
  },
  ADVANTAGE_DISADVANTAGE: {
    value: "ADVANTAGE_DISADVANTAGE",
    label: { vi: "Lợi ích & Tác hại", en: "Advantages and Disadvantages" },
  },
  TWO_PART_QUESTION: {
    value: "TWO_PART_QUESTION",
    label: { vi: "Câu hỏi 2 phần", en: "Two-part question" },
  },
};

export const TASK_1_SUBTYPES: WritingTaskSubtype[] = [
  "BAR_CHART",
  "LINE_GRAPH",
  "PIE_CHART",
  "TABLE",
  "MAP",
  "PROCESS",
  "MIXED",
];

export const TASK_2_SUBTYPES: WritingTaskSubtype[] = [
  "OPINION",
  "DISCUSSION",
  "PROBLEM_SOLUTION",
  "ADVANTAGE_DISADVANTAGE",
  "TWO_PART_QUESTION",
];

export const getSubtypeLabel = (subtype: WritingTaskSubtype | undefined | null, lang: 'vi' | 'en' = 'vi') => {
  if (!subtype) return WRITING_TASK_SUBTYPES.UNKNOWN.label[lang];
  return WRITING_TASK_SUBTYPES[subtype]?.label[lang] || subtype;
};
