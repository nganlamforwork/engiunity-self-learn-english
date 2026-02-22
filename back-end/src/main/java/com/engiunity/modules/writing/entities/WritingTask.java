package com.engiunity.modules.writing.entities;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;
import java.util.UUID;

/**
 * Writing exam task (đề thi) for IELTS Writing mock test.
 * Stored in MongoDB for flexible schema changes.
 * Supports SYSTEM (admin), USER, and AI sources. Task 1 and Task 2.
 * Not to be confused with "prompt" text we send to the AI for generation.
 */
@Document(collection = "writing_tasks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingTask {

    @Id
    private String id;

    @Indexed
    private TaskSource source;

    @Indexed
    private TaskType taskType;

    @Indexed
    private WritingTaskSubtype taskSubtype;

    private String name;
    private String body;
    private String illustrationImageUrl;
    private String topic;
    private String subtopic;

    private Long createdAt;
    private Long updatedAt;

    /** User who created/uploaded (optional for SYSTEM, required for USER/AI). */
    @Indexed
    private Long createdBy;

    private WritingTaskDifficulty difficulty;
    private String sourceLabel;
    private String notes;

    @Indexed
    private Long deletedAt;
    @Indexed
    private Long deletedBy;

    /** List of AI generated example responses for this task (CREATE mode). */
    private List<WritingExampleResponse> exampleResponses;

    /** Call before first persist: set id, createdAt, updatedAt. */
    public void onBeforeCreate() {
        if (id == null) {
            id = UUID.randomUUID().toString();
        }
        long now = System.currentTimeMillis();
        if (createdAt == null) {
            createdAt = now;
        }
        if (updatedAt == null) {
            updatedAt = now;
        }
    }

    /** Call before update: set updatedAt. */
    public void onBeforeUpdate() {
        updatedAt = System.currentTimeMillis();
    }
}
