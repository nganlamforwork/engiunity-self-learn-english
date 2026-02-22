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
  attemptStatus?: 'ALL' | 'ATTEMPTED' | 'NOT_ATTEMPTED';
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
  attemptCount?: number;
  inProgressAttemptId?: string;
  exampleResponses?: WritingExampleResponse[] | null;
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

/** Spring Page response for attempts (list) */
export interface WritingAttemptPageResponse {
  content: WritingAttemptSummary[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
}

/** Writing Attempt Status */
export type WritingAttemptStatus = "NOT_STARTED" | "IN_PROGRESS" | "SUBMITTED" | "GRADED" | "ABANDONED";

/** Writing Practice Mode */
export type WritingPracticeMode = "MOCK_TEST" | "PRACTICE";

/** Generation mode for writing examples */
export type CreateWritingExampleMode = "REFINE" | "CREATE";

/** Standalone example response structure */
export interface WritingExampleResponse {
  content: string;
  explanations: string[];
  targetBand: number;
  targetBandIncrement: number | null;
  mode: CreateWritingExampleMode;
  generatedAt: number;
}

/** Request DTO for generating writing examples */
export interface CreateWritingExampleRequest {
  increment?: number;
  targetBand?: number;
  mode: CreateWritingExampleMode;
}

/** Criterion specific grade */
export interface CriterionGrade {
  score: number;
  feedback: string[];
}

/** Segment feedback structure */
export interface SegmentFeedback {
  span: string;
  criterion: string;
  category: string;
  message: string;
  suggestion: string;
  sampleSentence: string;
}

/** Grading content structure */
export interface GradingContent {
  overallBand: number | null;
  generalAssessment: string | null;
  criteria: Record<string, CriterionGrade> | null;
  segmentFeedback: SegmentFeedback[] | null;
}

/** Writing Attempt record */
export interface WritingAttempt {
  id: string;
  taskId: string;
  userId: number;
  status: WritingAttemptStatus;
  practiceMode: WritingPracticeMode;
  content: string;
  createdAt: number;
  startedAt: number;
  submittedAt: number | null;
  abandonedAt: number | null;
  gradingAt: number | null;
  timeSpentSeconds: number | null;
  gradingContent: GradingContent | null;
  exampleResponses: WritingExampleResponse[] | null;
}

/** Lightweight summary for history list */
export interface WritingAttemptSummary {
  id: string;
  taskId: string;
  status: WritingAttemptStatus;
  practiceMode: WritingPracticeMode;
  createdAt: number;
  startedAt: number;
  submittedAt: number | null;
  abandonedAt: number | null;
  gradingAt: number | null;
  timeSpentSeconds: number | null;
  gradingContent: {
    overallBand: number | null;
  } | null;
}

/** Request to start an attempt */
export interface WritingAttemptStartRequest {
  taskId: string;
  practiceMode: WritingPracticeMode;
}

/** Request to submit an attempt */
export interface WritingAttemptSubmitRequest {
  content: string;
  timeSpentSeconds: number;
}

