/** IELTS Writing task type */
export type TaskType = "TASK_1" | "TASK_2";

/** Task source: SYSTEM (admin), USER, AI */
export type TaskSource = "SYSTEM" | "USER" | "AI";

/** Difficulty metadata for exam task */
export type WritingTaskDifficulty = "EASY" | "MEDIUM" | "HARD";

/** Writing task (exam task) as returned by API */
export interface WritingTaskResponse {
  id: string;
  source: TaskSource;
  taskType: TaskType;
  name: string | null;
  body: string;
  illustrationImageUrl: string | null;
  topic: string;
  subtopic: string | null;
  createdAt: number;
  updatedAt: number;
  createdBy: number | null;
  ownerId: number | null;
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
  name?: string;
  illustrationImageUrl?: string;
  topic: string;
  subtopic?: string;
  difficulty?: WritingTaskDifficulty;
  sourceLabel?: string;
  notes?: string;
}

/** Admin PATCH: full edit (same as create except id) */
export interface AdminUpdateWritingTaskRequest {
  taskType?: TaskType;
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
  first: boolean;
  last: boolean;
  numberOfElements: number;
}
