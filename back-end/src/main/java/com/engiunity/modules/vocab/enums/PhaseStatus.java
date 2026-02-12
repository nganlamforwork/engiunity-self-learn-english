package com.engiunity.modules.vocab.enums;

/**
 * Tracks the detailed execution status within a specific CAM phase.
 */
public enum PhaseStatus {
    /**
     * Default state. The phase has not been reached yet or is not currently accessible within the session.
     */
    NOT_STARTED,

    /**
     * The phase has been reached (unlocked) but no data or AI content has been generated yet.
     * This marks an instructional or "Ready to Start" state waiting for user interaction.
     */
    NEW,

    /**
     * The phase is in active learning mode and has associated generated data or AI content.
     */
    IN_PROGRESS,

    /**
     * The user has completed all core activities within this phase.
     */
    COMPLETED
}
