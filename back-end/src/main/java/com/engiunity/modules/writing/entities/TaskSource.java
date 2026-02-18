package com.engiunity.modules.writing.entities;

/**
 * Who created / owns the writing exam task (đề thi).
 * SYSTEM = admin-uploaded; USER = user-uploaded; AI = AI-generated (Task 2 only).
 * Not to be confused with "prompt" text sent to the AI model.
 */
public enum TaskSource {
    SYSTEM,
    USER,
    AI
}
