export enum SessionStatus {
  NEW = 'NEW',
  LEARNING = 'LEARNING',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
  DELETED = 'DELETED'
}

export enum SessionPhase {
  DISCOVERY = 'DISCOVERY',
  CONTEXTUALIZATION = 'CONTEXTUALIZATION',
  PRODUCTION = 'PRODUCTION'
}

export interface PhaseMetadata {
  label: string;
  title: string;
  description: string;
}

// Do not change this metadata
export const SESSION_PHASE_METADATA: Record<SessionPhase, PhaseMetadata> = {
  [SessionPhase.DISCOVERY]: {
    title: 'Discovery',
    label: 'Khám phá từ vựng',
    description: 'Lựa chọn và tinh chỉnh danh sách từ vựng mục tiêu'
  },
  [SessionPhase.CONTEXTUALIZATION]: {
    title: 'Contextualization',
    label: 'Ngữ cảnh & Cốt truyện',
    description: 'Hiểu từ vựng qua câu chuyện, đoạn văn thực tế'
  },
  [SessionPhase.PRODUCTION]: {
    title: 'Production',
    label: 'Thực hành sáng tạo',
    description: 'Sử dụng từ vựng đã học để tự viết nội dung'
  }
};

export enum PhaseStatus {
  NOT_STARTED = 'NOT_STARTED',
  NEW = 'NEW',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

export enum VocabSourceTag {
  VOCAB_AUTO_GEN = 'VOCAB_AUTO_GEN',
  VOCAB_MANUAL = 'VOCAB_MANUAL'
}

export interface VocabSessionFilter {
  status?: SessionStatus;
  phase?: SessionPhase;
  topic?: string;
  level?: string;
  sourceTag?: VocabSourceTag;
  createdFrom?: number;
  createdTo?: number;
  minWordCount?: number;
  maxWordCount?: number;
}

export interface CreateSessionRequest {
  topic: string;
  subTopic?: string;
  level: string;
  sourceTag: VocabSourceTag;
  wordCount: number;
  manualWords?: string[];
  mode?: 'STRICT' | 'FLEXIBLE';
}

export interface Translation {
  en: string;
  vi: string;
}

export interface WordEntry {
  word: string;
  transliteration?: string;
  pos?: string;
  definition: Translation;
  example: Translation;
  topic?: string;
  subTopic?: string;
  level?: string;
}

export interface ContextualNarrative {
  versionId: string;
  textEn: string;
  textMixedVi: string;
  createdAt: number;
}

export interface VocabAnalysis {
  word: string;
  used: boolean;
  correctContext: boolean;
  userSentence?: string;
  comment: string;
  suggestion: string;
}

export interface RefinedVersion {
  text: string;
  improvements: string[];
}

export interface AIEvaluation {
  score: number;
  overallFeedback: string;
  vocabAnalysis: VocabAnalysis[];
  grammarNotes: string[];
  refinedVersion?: RefinedVersion;
}

export enum ProductionStatus {
  DRAFT = 'DRAFT',
  EVALUATING = 'EVALUATING',
  COMPLETED = 'COMPLETED'
}

export interface VocabProductionHistory {
  id?: string;
  sessionId: string;
  userParagraph: string;
  status: ProductionStatus;
  aiEvaluation?: AIEvaluation;
  attemptIndex: number;
  createdAt: number;
}

export interface VocabSessionConfig {
  topic: string;
  subTopic?: string;
  level: string;
  sourceTag: VocabSourceTag;
  wordCount: number;
}

export interface VocabJourney {
  currentPhase: SessionPhase;
  overallStatus: SessionStatus;
  discoveryEditCount: number;
  phaseStates?: {
    discovery: { status: PhaseStatus; updatedAt: number };
    contextualization: { status: PhaseStatus; updatedAt: number };
    production: { status: PhaseStatus; updatedAt: number };
  };
}

export interface VocabSessionResponse {
  id: string;
  config: VocabSessionConfig;
  journey: VocabJourney;
  content: {
    words: WordEntry[];
    isWordsLocked: boolean;
    narratives: ContextualNarrative[];
  };
  productionHistory: VocabProductionHistory[];
  syncStatus?: {
    syncedToWordbook: boolean;
    syncedAt?: number;
  };
  createdAt: number;
  updatedAt: number;
}

// Aliases for cleaner imports or backward compatibility
export type CAMSession = VocabSessionResponse;
export type CAMJourney = VocabJourney;

export interface PageResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
  size: number;
  number: number;
}

export interface MasteryStats {
  reviewCount: number;
  lastReviewedAt?: number;
  reviewHistory: number[];
}

export interface VocabWordbook {
  id: string;
  userId: number;
  word: string;
  lexicalData: {
    pos?: string;
    transliteration?: string;
    defEn?: string;
    defVi?: string;
    exampleEn?: string;
    exampleVi?: string;
  };
  topic?: string;
  subTopic?: string;
  level?: string;
  sources: {
    type: 'SESSION' | 'MANUAL' | 'UPLOAD';
    referenceId?: string;
    addedAt: number;
  }[];
  masteryStats: MasteryStats;
  isDeleted: boolean;
  deletedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface VocabWordbookFilters {
  word?: string;
  pos?: string;
  topic?: string;
  subTopic?: string;
  level?: string;
  reviewCountMin?: number;
  reviewCountMax?: number;
  lastReviewedStart?: number;
  lastReviewedEnd?: number;
  addedStart?: number;
  addedEnd?: number;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export interface WordbookFilters {
  search?: string;
  page?: number;
  size?: number;
}

export interface VocabWordbookStats {
  total: number;
  mastered: number;
  unmastered: number;
}

export interface BatchImportResult {
  successCount: number;
  skippedCount: number;
  totalAttempted: number;
}
