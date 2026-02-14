
export type AIFeatureGroup = "CAM_METHOD" | "GENERAL";

export interface AIFeatureInfo {
  value: string;
  label: string;
  description: string;
  group: AIFeatureGroup;
}

export const AI_FEATURE_GROUPS: Record<AIFeatureGroup, { label: string }> = {
  CAM_METHOD: { label: "CAM Method (Học tập)" },
  GENERAL: { label: "Tổng quan & Khác" },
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
];

export const getFeatureInfo = (featureValue: string) => {
  return FEATURES.find(f => f.value === featureValue) || {
    value: featureValue,
    label: featureValue,
    description: "Tính năng AI không xác định",
    group: "GENERAL" as AIFeatureGroup
  };
};
