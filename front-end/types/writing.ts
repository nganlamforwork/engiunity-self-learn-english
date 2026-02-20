/** IELTS Writing task type */
export type TaskType = "TASK_1" | "TASK_2";

/** Detailed task subtype */
export type WritingTaskSubtype = 
  | "UNKNOWN"
  | "BAR_CHART" | "LINE_GRAPH" | "PIE_CHART" | "TABLE" | "MAP" | "PROCESS" | "MIXED"
  | "OPINION" | "DISCUSSION" | "PROBLEM_SOLUTION" | "ADVANTAGE_DISADVANTAGE" | "TWO_PART_QUESTION";

/** Task source: SYSTEM (admin), USER, AI */
export type TaskSource = "SYSTEM" | "USER" | "AI";

/** Difficulty metadata for exam task */
export type WritingTaskDifficulty = "EASY" | "MEDIUM" | "HARD";

/** Filter for searching writing tasks */
export interface WritingTaskFilter {
  source?: TaskSource;
  sources?: TaskSource[];
  taskType?: TaskType;
  taskSubtype?: WritingTaskSubtype;
  difficulty?: WritingTaskDifficulty;
  search?: string;
}

/** Writing task (exam task) as returned by API */
export interface WritingTaskResponse {
  id: string;
  source: TaskSource;
  taskType: TaskType;
  taskSubtype: WritingTaskSubtype;
  name: string | null;
  body: string;
  illustrationImageUrl: string | null;
  topic: string;
  subtopic: string | null;
  createdAt: number;
  updatedAt: number;
  createdBy: number | null;
  difficulty: WritingTaskDifficulty | null;
  sourceLabel: string | null;
  notes: string | null;
  deletedAt: number | null;
  deletedBy: number | null;
}

/** Admin create SYSTEM task request */
export interface AdminCreateWritingTaskRequest {
  body: string;
  taskType: TaskType;
  taskSubtype?: WritingTaskSubtype;
  name?: string;
  illustrationImageUrl?: string;
  topic: string;
  subtopic?: string;
  difficulty?: WritingTaskDifficulty;
  sourceLabel?: string;
  notes?: string;
}

/** User create AI task request */
export interface CreateAIWritingTaskRequest {
  taskType: TaskType;
  taskSubtype: WritingTaskSubtype;
  topic: string;
  subtopic?: string;
}

/** Admin PATCH: full edit (same as create except id) */
export interface AdminUpdateWritingTaskRequest {
  taskType?: TaskType;
  taskSubtype?: WritingTaskSubtype;
  name?: string;
  body?: string;
  illustrationImageUrl?: string | null;
  topic?: string;
  subtopic?: string;
  difficulty?: WritingTaskDifficulty;
  sourceLabel?: string;
  notes?: string;
}

/** Spring Page response (list) */
export interface WritingTaskPageResponse {
  content: WritingTaskResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
}
