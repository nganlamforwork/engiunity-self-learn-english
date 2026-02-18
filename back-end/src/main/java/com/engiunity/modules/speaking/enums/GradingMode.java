package com.engiunity.modules.speaking.enums;

/**
 * Grading mode determining when AI evaluation occurs.
 */
public enum GradingMode {
    /**
     * Grade each part immediately after submission.
     * Best for learning mode - provides immediate feedback.
     */
    PER_PART,
    
    /**
     * Grade all parts together after completing the entire test.
     * Best for test simulation - maintains continuous flow.
     */
    FINAL
}
