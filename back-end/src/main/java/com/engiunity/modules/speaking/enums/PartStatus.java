package com.engiunity.modules.speaking.enums;

/**
 * Status of an individual part (Part 1, 2, or 3) within a simulation session.
 */
public enum PartStatus {
    /**
     * Part has not been started yet (waiting for previous parts to complete)
     */
    PENDING,
    
    /**
     * User chose to skip this part during session configuration
     */
    BYPASSED,
    
    /**
     * User is currently working on this part
     */
    DOING,
    
    /**
     * User has submitted all responses for this part, waiting for AI grading
     */
    DONE,
    
    /**
     * Part has been graded by AI and results are available
     */
    MARKED
}
