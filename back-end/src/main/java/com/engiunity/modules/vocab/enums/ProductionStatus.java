package com.engiunity.modules.vocab.enums;

/**
 * Status of a production writing attempt.
 */
public enum ProductionStatus {
    DRAFT,          // Saved progress, not yet submitted
    EVALUATING,     // Submitted, waiting for AI evaluation
    COMPLETED       // Evaluated and finalize
}
