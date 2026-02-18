package com.engiunity.common.ai;

/**
 * Enumeration of all supported AI-powered features across the system.
 */
public enum AIFeature {
    /**
     * Vocab Mastery (CAM Session) Features
     */

    VOCAB_GENERATION, // Generates vocab words (Discovery phase)

    NARRATIVE_GENERATION, // Generates contextual narratives (Contextualization phase)

    WRITING_EVALUATION, // Evaluates user writing (Production phase)

    CONTENT_REWRITE, // Rewrites user drafts for better grammar/flow

    /**
     * General / Foundation Features
     */

    CODE_SWITCHING, // Generates content using mixed languages

    /**
     * Speaking Simulation Features
     */

    SPEAKING_QUESTION_GEN, // Generates IELTS Speaking questions (Parts 1-3)

    SPEAKING_GRADING_PER_PART, // Grades a single part immediately (PER_PART mode)

    SPEAKING_GRADING_FINAL, // Grades all parts in one call (FINAL mode)
    
    SPEAKING_EXAMPLE_RESPONSE_GEN, // Generates example responses (refine or create)
}
