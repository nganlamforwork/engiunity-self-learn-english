package com.engiunity.modules.writing.dtos;

import com.engiunity.modules.writing.entities.TaskSource;
import com.engiunity.modules.writing.entities.TaskType;
import com.engiunity.modules.writing.entities.WritingTask;
import com.engiunity.modules.writing.entities.WritingTaskDifficulty;
import com.engiunity.modules.writing.entities.WritingTaskSubtype;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WritingTaskResponse {

    private String id;
    private TaskSource source;
    private TaskType taskType;
    private WritingTaskSubtype taskSubtype;
    private String name;
    private String body;
    private String illustrationImageUrl;
    private String topic;
    private String subtopic;
    private Long createdAt;
    private Long updatedAt;
    private Long createdBy;
    private WritingTaskDifficulty difficulty;
    private String sourceLabel;
    private String notes;
    private Long deletedAt;
    private Long deletedBy;

    // Added for UI tracking
    private Integer attemptCount;
    private String inProgressAttemptId;

    public static WritingTaskResponse fromEntity(WritingTask task) {
        return WritingTaskResponse.builder()
                .id(task.getId())
                .source(task.getSource())
                .taskType(task.getTaskType())
                .taskSubtype(task.getTaskSubtype())
                .name(task.getName())
                .body(task.getBody())
                .illustrationImageUrl(task.getIllustrationImageUrl())
                .topic(task.getTopic())
                .subtopic(task.getSubtopic())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .createdBy(task.getCreatedBy())
                .difficulty(task.getDifficulty())
                .sourceLabel(task.getSourceLabel())
                .notes(task.getNotes())
                .deletedAt(task.getDeletedAt())
                .deletedBy(task.getDeletedBy())
                .build();
    }
}
