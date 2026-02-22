import type { TaskSource, TaskType, WritingTaskDifficulty, WritingTaskSubtype } from "./writing";

/** Applied filters sent to API (undefined = all) */
export interface AdminWritingTaskFilter {
  source?: TaskSource;
  taskType?: TaskType;
  taskSubtype?: WritingTaskSubtype;
  difficulty?: WritingTaskDifficulty;
  /** Search in body (đề bài) only */
  searchBody?: string;
  /** Search in name, topic, subtopic (combined) */
  search?: string;
  includeDeleted?: boolean;
}
