package com.engiunity.modules.writing.entities;

/**
 * Status of a writing attempt lifecycle.
 */
public enum WritingAttemptStatus {
    /** User has initialized the session but hasn't clicked start yet. */
    NOT_STARTED,
    
    /** User is currently writing. */
    IN_PROGRESS,
    
    /** User has submitted the work, awaiting grading. */
    SUBMITTED,
    
    /** AI has graded the work. */
    GRADED,
    
    /** User abandoned the session. */
    ABANDONED
}
