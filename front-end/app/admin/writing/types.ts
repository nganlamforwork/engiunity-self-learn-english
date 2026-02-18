/** Applied filters sent to API (undefined = all) */
export interface AdminWritingTaskFilter {
  source?: "SYSTEM" | "USER" | "AI";
  taskType?: "TASK_1" | "TASK_2";
}
