export const CRITERIA_LABELS: Record<string, string> = {
  taskAchievement: "Task Achievement",
  taskResponse: "Task Response",
  coherenceCohesion: "Coherence and Cohesion",
  lexicalResource: "Lexical Resource",
  grammaticalRange: "Grammatical Range and Accuracy",
};

export const CRITERIA_LABELS_VN: Record<string, string> = {
  taskAchievement: "Khả năng hoàn thành yêu cầu đề bài",
  taskResponse: "Khả năng trả lời yêu cầu đề bài",
  coherenceCohesion: "Tính mạch lạc và gắn kết của bài viết",
  lexicalResource: "Khả năng sử dụng vốn từ vựng",
  grammaticalRange: "Độ chính xác và đa dạng ngữ pháp",
};

export const CATEGORY_COLORS: Record<string, string> = {
  POSITIVE: "success",
  ERROR: "destructive",
  SUGGESTION: "warning",
};

export const CRITERIA_COLORS: Record<string, string> = {
  taskAchievement: "info",
  taskResponse: "info",
  coherenceCohesion: "purple",
  lexicalResource: "orange",
  grammaticalRange: "success",
};

export const COLOR_MAP: Record<string, {
  bg: string;
  bgSubtle: string;
  text: string;
  textForeground: string;
  hoverBgSubtle: string;
  groupHoverBg: string;
  groupHoverText: string;
  groupHoverTextForeground: string;
  marker: string;
}> = {
  info: {
    bg: "bg-info",
    bgSubtle: "bg-info-subtle",
    text: "text-info",
    textForeground: "text-info-foreground",
    hoverBgSubtle: "hover:bg-info-subtle",
    groupHoverBg: "group-hover:bg-info",
    groupHoverText: "group-hover:text-info",
    groupHoverTextForeground: "group-hover:text-info-foreground",
    marker: "marker:text-info",
  },
  purple: {
    bg: "bg-purple",
    bgSubtle: "bg-purple-subtle",
    text: "text-purple",
    textForeground: "text-purple-foreground",
    hoverBgSubtle: "hover:bg-purple-subtle",
    groupHoverBg: "group-hover:bg-purple",
    groupHoverText: "group-hover:text-purple",
    groupHoverTextForeground: "group-hover:text-purple-foreground",
    marker: "marker:text-purple",
  },
  orange: {
    bg: "bg-orange",
    bgSubtle: "bg-orange-subtle",
    text: "text-orange",
    textForeground: "text-orange-foreground",
    hoverBgSubtle: "hover:bg-orange-subtle",
    groupHoverBg: "group-hover:bg-orange",
    groupHoverText: "group-hover:text-orange",
    groupHoverTextForeground: "group-hover:text-orange-foreground",
    marker: "marker:text-orange",
  },
  success: {
    bg: "bg-success",
    bgSubtle: "bg-success-subtle",
    text: "text-success",
    textForeground: "text-success-foreground",
    hoverBgSubtle: "hover:bg-success-subtle",
    groupHoverBg: "group-hover:bg-success",
    groupHoverText: "group-hover:text-success",
    groupHoverTextForeground: "group-hover:text-success-foreground",
    marker: "marker:text-success",
  },
  primary: {
    bg: "bg-primary",
    bgSubtle: "bg-primary-subtle",
    text: "text-primary",
    textForeground: "text-primary-foreground",
    hoverBgSubtle: "hover:bg-primary-subtle",
    groupHoverBg: "group-hover:bg-primary",
    groupHoverText: "group-hover:text-primary",
    groupHoverTextForeground: "group-hover:text-primary-foreground",
    marker: "marker:text-primary",
  },
  destructive: {
    bg: "bg-destructive",
    bgSubtle: "bg-destructive-subtle",
    text: "text-destructive",
    textForeground: "text-destructive-foreground",
    hoverBgSubtle: "hover:bg-destructive-subtle",
    groupHoverBg: "group-hover:bg-destructive",
    groupHoverText: "group-hover:text-destructive",
    groupHoverTextForeground: "group-hover:text-destructive-foreground",
    marker: "marker:text-destructive",
  },
  warning: {
    bg: "bg-warning",
    bgSubtle: "bg-warning-subtle",
    text: "text-warning",
    textForeground: "text-warning-foreground",
    hoverBgSubtle: "hover:bg-warning-subtle",
    groupHoverBg: "group-hover:bg-warning",
    groupHoverText: "group-hover:text-warning",
    groupHoverTextForeground: "group-hover:text-warning-foreground",
    marker: "marker:text-warning",
  }
};
