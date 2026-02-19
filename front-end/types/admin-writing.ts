/** Applied filters sent to API (undefined = all) */
export interface AdminWritingTaskFilter {
  source?: "SYSTEM" | "USER" | "AI";
  taskType?: "TASK_1" | "TASK_2";
  /** Search in body (đề bài) only */
  searchBody?: string;
  /** Search in name, topic, subtopic (combined) */
  search?: string;
  includeDeleted?: boolean;
}
