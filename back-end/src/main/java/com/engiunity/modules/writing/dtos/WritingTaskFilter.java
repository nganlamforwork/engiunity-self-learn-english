package com.engiunity.modules.writing.dtos;

import com.engiunity.modules.writing.entities.TaskSource;
import java.util.List;
import com.engiunity.modules.writing.entities.TaskType;
import com.engiunity.modules.writing.entities.WritingTaskDifficulty;
import com.engiunity.modules.writing.entities.WritingTaskSubtype;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Filter for searching writing tasks by user.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WritingTaskFilter {
    private TaskSource source;
    private List<TaskSource> sources;
    private TaskType taskType;
    private WritingTaskSubtype taskSubtype;
    private WritingTaskDifficulty difficulty;
    private WritingTaskAttemptStatusFilter attemptStatus;
    private String search;
}
