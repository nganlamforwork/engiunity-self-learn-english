
export type AIFeatureGroup = "CAM_METHOD" | "SPEAKING_SIMULATION" | "WRITING_SIMULATION" | "GENERAL";

export interface AIFeatureInfo {
  value: string;
  label: string;
  description: string;
  group: AIFeatureGroup;
}

export const AI_FEATURE_GROUPS: Record<AIFeatureGroup, { label: string; variant: string; palette: string }> = {
  CAM_METHOD: { label: "CAM Method", variant: "orange", palette: "orange" },
  SPEAKING_SIMULATION: { label: "IELTS Speaking Simulation", variant: "pink", palette: "pink" },
  WRITING_SIMULATION: { label: "IELTS Writing Simulation", variant: "cyan", palette: "cyan" },
  GENERAL: { label: "Tổng quan & Khác", variant: "secondary", palette: "slate" },
};

export const FEATURES: AIFeatureInfo[] = [
  { 
    value: "VOCAB_GENERATION", 
    label: "Tạo danh sách từ vựng", 
    description: "Giai đoạn Discovery: Tự động đề xuất các từ vựng mục tiêu dựa trên chủ đề và trình độ CEFR để bắt đầu lộ trình ghi nhớ.",
    group: "CAM_METHOD"
  },
  { 
    value: "NARRATIVE_GENERATION", 
    label: "Tạo ngữ cảnh", 
    description: "Giai đoạn Contextualization: Xâu chuỗi toàn bộ từ vựng mục tiêu vào một câu chuyện chủ đề giúp ghi nhớ qua ngữ cảnh (Dual Coding).",
    group: "CAM_METHOD"
  },
  { 
    value: "WRITING_EVALUATION", 
    label: "Đánh giá bài viết", 
    description: "Giai đoạn Production (Step 3.1): Đánh giá chi tiết khả năng vận dụng từ vựng, ngữ pháp và tính mạch lạc trong bài viết của bạn.",
    group: "CAM_METHOD"
  },
  { 
    value: "CONTENT_REWRITE", 
    label: "Viết lại nội dung", 
    description: "Giai đoạn Production (Step 3.2): AI tinh chỉnh bài viết của bạn để trở nên tự nhiên và chuyên nghiệp hơn mà vẫn giữ nguyên ý tưởng gốc.",
    group: "CAM_METHOD"
  },
  { 
    value: "CODE_SWITCHING", 
    label: "Code-switching", 
    description: "Kỹ thuật trộn ngôn ngữ: Kết hợp tiếng Anh và tiếng Việt trong câu chuyện giúp người học tiếp nhận kiến thức mới một cách dễ dàng hơn.",
    group: "GENERAL"
  },
  { 
    value: "SPEAKING_EVALUATION", 
    label: "Đánh giá phát âm", 
    description: "Phân tích và phản hồi về độ chính xác khi phát âm các từ vựng mục tiêu từ dữ liệu ghi âm của bạn.",
    group: "GENERAL"
  },
  { 
    value: "SPEAKING_QUESTION_GEN", 
    label: "Tạo câu hỏi Speaking", 
    description: "Tự động tạo các câu hỏi IELTS Speaking bám sát chủ đề cho các phần thi mà người dùng chọn (Part 1, 2, 3).",
    group: "SPEAKING_SIMULATION"
  },
  { 
    value: "SPEAKING_GRADING_PER_PART", 
    label: "Chấm điểm từng phần", 
    description: "Đánh giá và phản hồi chi tiết ngay sau khi hoàn thành từng phần thi Speaking.",
    group: "SPEAKING_SIMULATION"
  },
  { 
    value: "SPEAKING_GRADING_FINAL", 
    label: "Chấm điểm tổng quát", 
    description: "Đánh giá toàn diện cả bài thi Speaking sau khi hoàn thành tất cả các phần.",
    group: "SPEAKING_SIMULATION"
  },
  { 
    value: "SPEAKING_EXAMPLE_RESPONSE_GEN", 
    label: "Tạo câu trả lời mẫu", 
    description: "Tạo câu trả lời mẫu theo band mục tiêu (REFINE: cải thiện câu trả lời gốc / CREATE: tạo mới hoàn toàn).",
    group: "SPEAKING_SIMULATION"
  },
  { 
    value: "WRITING_TASK_GEN", 
    label: "Tạo đề Writing Task 2", 
    description: "Tạo đề thi Writing Task 2 bằng AI theo chủ đề và subtopic (chỉ dùng cho nguồn AI).",
    group: "WRITING_SIMULATION"
  },
  { 
    value: "WRITING_GRADING", 
    label: "Chấm bài Writing", 
    description: "Chấm một bài làm Writing theo tiêu chí IELTS, kèm phản hồi theo từng đoạn (segment-level feedback).",
    group: "WRITING_SIMULATION"
  },
  { 
    value: "WRITING_SAMPLE_ANSWER_REFINE", 
    label: "Tạo bài mẫu REFINE (Writing)", 
    description: "Cải thiện bài làm hiện tại lên band cao hơn (+0.5–1.0), mỗi lần làm bài được tạo một lần duy nhất.",
    group: "WRITING_SIMULATION"
  },
  { 
    value: "WRITING_SAMPLE_ANSWER_CREATE", 
    label: "Tạo bài mẫu CREATE (Writing)", 
    description: "Tạo bài mẫu mới theo band chọn (0.5–2.0), không trùng band cho cùng một đề để tiết kiệm token.",
    group: "WRITING_SIMULATION"
  },
];

export const getFeatureInfo = (featureValue: string) => {
  return FEATURES.find(f => f.value === featureValue) || {
    value: featureValue,
    label: featureValue,
    description: "Tính năng AI không xác định",
    group: "GENERAL" as AIFeatureGroup
  };
};
