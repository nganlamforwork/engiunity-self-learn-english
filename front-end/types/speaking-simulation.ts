export enum SessionStatus {
  NEW = 'NEW',
  IN_PROGRESS = 'IN_PROGRESS',
  PARTIALLY_COMPLETED = 'PARTIALLY_COMPLETED',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
  DELETED = 'DELETED',
}

export enum PartStatus {
  PENDING = 'PENDING',
  BYPASSED = 'BYPASSED',
  DOING = 'DOING',
  DONE = 'DONE',
  MARKED = 'MARKED',
}

export enum GradingMode {
  PER_PART = 'PER_PART',
  FINAL = 'FINAL',
}

export enum QuestionsSource {
  AI_GENERATED = 'AI_GENERATED',
  MANUAL = 'MANUAL',
  CSV_IMPORT = 'CSV_IMPORT',
}

export interface SuggestedResponseItem {
  questionId?: string;
  content: string;
  explanation: string[];
}

export interface SuggestedVersion {
  bandScore: number;
  targetBandIncrement?: number;
  type: 'CREATE' | 'REFINE';
  generatedAt: number;
  responses: SuggestedResponseItem[];
}

export interface GenerateExampleResponseRequest {
  partNumber?: number;
  targetBandIncrement: number;
  mode: 'CREATE' | 'REFINE';
}

export interface SessionMetadata {
  source?: string;
  difficulty?: SpeakingDifficulty | string; // Keep string for compatibility if needed, but prefer enum
  notes?: string;
}

export interface UpdateSessionMetadataRequest {
  name?: string;
  difficulty?: SpeakingDifficulty;
  source?: string;
  notes?: string;
}

export interface Question {
  id: string;
  questionText: string;
}

export interface CueCard {
  bulletPoints: string[];
  instructions: string;
  preparationTimeSeconds: number;
}

export interface QuestionResponse {
  questionId: string;
  responseText: string;
  wordCount: number;
  submittedAt: number;
}

export interface CriterionScore {
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

export interface CriteriaScores {
  fluencyCoherence: CriterionScore;
  lexicalResource: CriterionScore;
  grammar: CriterionScore;
}

export interface VietnameseDetection {
  vietnameseWords: string[];
  vietnameseWordCount: number;
  totalWords: number;
  penaltyApplied: number;
  feedback: string;
}

export interface PartGrading {
  overallBand: number;
  criteria: CriteriaScores;
  vietnameseDetection: VietnameseDetection;
  generalFeedback: string;
  gradedAt: number;
}

export interface Part1Content {
  questions: Question[];
  responses: QuestionResponse[];
  grading?: PartGrading;
  suggestionHistory: SuggestedVersion[];
}

export interface Part2Content {
  cueCard: CueCard;
  preparationNotes?: string;
  mainResponse?: string;
  wordCount?: number;
  grading?: PartGrading;
  suggestionHistory: SuggestedVersion[];
}

export interface Part3Content {
  questions: Question[];
  responses: QuestionResponse[];
  grading?: PartGrading;
  suggestionHistory: SuggestedVersion[];
}

export interface SpeakingSimulationContent {
  part1: Part1Content;
  part2: Part2Content;
  part3: Part3Content;
}

export interface SpeakingSimulationSession {
  id: string;
  userId: number;
  
  // Configuration
  name?: string;
  gradingMode: GradingMode;
  selectedParts: Record<number, boolean>;
  questionsSource: QuestionsSource;
  part1Topic?: string;
  part1Subtopic?: string;
  part2And3Topic?: string;
  part2And3Subtopic?: string;
  metadata?: SessionMetadata;
  
  // Journey
  currentPart: number;
  overallStatus: SessionStatus;
  
  // Part statuses
  part1Status: PartStatus;
  part2Status: PartStatus;
  part3Status: PartStatus;
  
  // Progress
  completedParts: number;
  totalActiveParts: number;
  
  // Timestamps
  createdAt: number;
  updatedAt: number;
  archivedAt?: number;
  
  gradingSummary?: GradingSummary;
  fullContent?: SpeakingSimulationContent; // Fully typed content
  noticeMessage?: string;
}

export interface GradingSummary {
  overallBand: number;
  strongestCriterion?: string;
  weakestCriterion?: string;
  improvementPriorities: string[];
}

export interface SpeakingSimulationSessionFilter {
  status?: SessionStatus;
  topic?: string;
  gradingMode?: GradingMode;
  questionsSource?: QuestionsSource;
  part?: number;
  createdFrom?: number;
  createdTo?: number;
}

export interface CreateSpeakingSimulationSessionRequest {
  name?: string;
  gradingMode: GradingMode;
  selectedParts: Record<number, boolean>;
  questionsSource: QuestionsSource;
  
  // Unified content structure
  content?: {
    part1?: Partial<Part1Content>;
    part2?: Partial<Part2Content>;
    part3?: Partial<Part3Content>;
  };

  // AI Topics (optional if using content)
  part1Topic?: string;
  part1Subtopic?: string;
  part2And3Topic?: string;
  part2And3Subtopic?: string;
  metadata?: SessionMetadata;
}

export enum SpeakingDifficulty {
  NONE = 'NONE',
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

export interface CloneSimulationSessionRequest {
  name: string;
  gradingMode: GradingMode;
  difficulty?: SpeakingDifficulty;
  source?: string;
  notes?: string;
}

export interface QuestionGenerationRequest {
  selectedParts: Record<number, boolean>;
  part1Topic?: string;
  part1Subtopic?: string;
  part2And3Topic?: string;
  part2And3Subtopic?: string;
}

export interface QuestionGenerationResponse {
  suggestedName?: string;
  content: SpeakingSimulationContent;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
}

// Individual response submission (for progressive saves)
export interface SubmitResponseRequest {
  partNumber: number;
  questionId?: string; // For Part 1 & 3, optional for Part 2
  responseText: string;
  preparationNotes?: string; // For Part 2 only
}

// Part submission types
export interface SubmitPartRequest {
  partNumber: number;
  responses?: Array<{
    questionId: string;
    responseText: string;
  }>;
  part2Response?: {
    preparationNotes?: string;
    mainResponse: string;
  };
}

export interface PartDetailsResponse {
  partNumber: number;
  status: PartStatus;
  questions?: Question[];
  cueCard?: CueCard;
  currentResponses?: QuestionResponse[];
  preparationNotes?: string;
  mainResponse?: string;
  wordCount?: number;
  grading?: PartGrading;
  suggestionHistory: SuggestedVersion[];
}

// Session summary types
export interface SessionSummaryResponse {
  sessionId: string;
  gradingMode: GradingMode;
  part1: PartSummary;
  part2: PartSummary;
  part3: PartSummary;
  gradingSummary?: GradingSummary;
  noticeMessage?: string;
}

export interface PartSummary {
  partNumber: number;
  status: PartStatus;
  grading?: PartGrading;
  suggestionHistory: SuggestedVersion[];
}
