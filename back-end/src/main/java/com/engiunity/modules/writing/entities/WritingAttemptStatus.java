package com.engiunity.modules.writing.entities;

/**
 * Status of a writing attempt lifecycle.
 */
public enum WritingAttemptStatus {
    /** User is currently writing. */
    IN_PROGRESS,
    
    /** User has submitted the work, awaiting grading. */
    SUBMITTED,
    
    /** AI has graded the work. */
    GRADED,
    
    /** User abandoned the session. */
    ABANDONED
}
