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
}
