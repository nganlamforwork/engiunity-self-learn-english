package com.engiunity.modules.speaking.enums;

/**
 * Status of the overall speaking simulation session.
 */
public enum SessionStatus {
    /**
     * Session is newly created and no part has been started yet
     */
    NEW,

    /**
     * Session is in progress - at least one part is pending or being worked on
     */
    IN_PROGRESS,
    
    /**
     * User has completed all parts, but AI grading is still in progress
     */
    PARTIALLY_COMPLETED,
    
    /**
     * All parts are graded and session is complete
     */
    COMPLETED,
    
    /**
     * Session has been archived by the user
     */
    ARCHIVED,
    
    /**
     * Session has been soft-deleted
     */
    DELETED
}
