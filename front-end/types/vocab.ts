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

export const SESSION_PHASE_METADATA: Record<SessionPhase, PhaseMetadata> = {
  [SessionPhase.DISCOVERY]: {
    title: 'Discovery',
    label: 'Khám phá',
    description: 'Tiếp nhận từ vựng qua định nghĩa và ví dụ, câu từ đơn giản.'
  },
  [SessionPhase.CONTEXTUALIZATION]: {
    title: 'Contextualization',
    label: 'Ngữ cảnh hoá',
    description: 'Hiểu ngữ cảnh đặt từ vựng qua các câu chuyện, đoạn văn.'
  },
  [SessionPhase.PRODUCTION]: {
    title: 'Production',
    label: 'Sản xuất',
    description: 'Tự sáng tạo nội dung và nhận phản hồi từ AI Coach.'
  }
};

export enum PhaseStatus {
  NOT_STARTED = 'NOT_STARTED',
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
}

export interface ContextualNarrative {
  versionId: string;
  textEn: string;
  textMixedVi: string;
  createdAt: number;
}

export interface AIEvaluation {
  score: number;
  grammarCheck: string[];
  logicConsistency: string;
  vocabularyIntegration: string[];
}

export interface VocabProductionHistory {
  id?: string;
  sessionId: string;
  userDraft: string;
  aiEvaluation: AIEvaluation;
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
}

export interface VocabSessionResponse {
  id: string;
  config: VocabSessionConfig;
  journey: VocabJourney;
  content: {
    words: WordEntry[];
    isWordsLocked: boolean;
    narratives: ContextualNarrative[];
    productionHistory: VocabProductionHistory[];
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
