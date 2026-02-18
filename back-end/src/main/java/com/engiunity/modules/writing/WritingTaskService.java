package com.engiunity.modules.writing;

import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.ForbiddenException;
import com.engiunity.exceptions.ResourceNotFoundException;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.writing.dtos.AdminCreateWritingTaskRequest;
import com.engiunity.modules.writing.dtos.AdminUpdateWritingTaskRequest;
import com.engiunity.modules.writing.dtos.WritingTaskResponse;
import com.engiunity.modules.writing.entities.TaskSource;
import com.engiunity.modules.writing.entities.TaskType;
import com.engiunity.modules.writing.entities.WritingTask;
import com.engiunity.modules.writing.repositories.WritingTaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service for writing exam tasks (đề thi). Admin operations (SYSTEM tasks) and future user/AI operations.
 */
@Service
@Transactional
@RequiredArgsConstructor
public class WritingTaskService {

    private final WritingTaskRepository writingTaskRepository;

    private static final int NAME_MAX_LENGTH = 200;
    private static final int BODY_MAX_LENGTH = 10_000;
    private static final int TOPIC_MAX_LENGTH = 100;

    // ---------- Admin: SYSTEM tasks ----------

    /**
     * Create a SYSTEM task (admin/superadmin only). ownerId is null.
     */
    public WritingTaskResponse createSystemTask(AdminCreateWritingTaskRequest request, User admin) {
        validateAdmin(admin);
        validateCreateBody(request.getBody(), request.getTopic(), null, TaskSource.SYSTEM);

        if (request.getName() != null && request.getName().trim().length() > NAME_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Name must be at most " + NAME_MAX_LENGTH + " characters");
        }
        if (request.getBody().length() > BODY_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Body must be at most " + BODY_MAX_LENGTH + " characters");
        }
        if (request.getTopic().length() > TOPIC_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Topic must be at most " + TOPIC_MAX_LENGTH + " characters");
        }

        WritingTask task = WritingTask.builder()
                .source(TaskSource.SYSTEM)
                .taskType(request.getTaskType())
                .name(trimOrNull(request.getName()))
                .body(request.getBody().trim())
                .illustrationImageUrl(trimOrNull(request.getIllustrationImageUrl()))
                .topic(request.getTopic().trim())
                .subtopic(trimOrNull(request.getSubtopic()))
                .createdBy(admin.getId())
                .ownerId(null)
                .difficulty(request.getDifficulty())
                .sourceLabel(trimOrNull(request.getSourceLabel()))
                .notes(trimOrNull(request.getNotes()))
                .build();
        task.onBeforeCreate();
        task = writingTaskRepository.save(task);
        return WritingTaskResponse.fromEntity(task);
    }

    /**
     * List tasks (admin). Paginated. Optional filter by source and/or taskType (filter on BE for scale).
     */
    @Transactional(readOnly = true)
    public Page<WritingTaskResponse> listTasks(Pageable pageable, TaskSource source, TaskType taskType, User admin) {
        validateAdmin(admin);
        if (source != null && taskType != null) {
            return writingTaskRepository.findBySourceAndTaskType(source, taskType, pageable)
                    .map(WritingTaskResponse::fromEntity);
        }
        if (source != null) {
            return writingTaskRepository.findBySource(source, pageable).map(WritingTaskResponse::fromEntity);
        }
        if (taskType != null) {
            return writingTaskRepository.findByTaskType(taskType, pageable).map(WritingTaskResponse::fromEntity);
        }
        return writingTaskRepository.findAll(pageable).map(WritingTaskResponse::fromEntity);
    }

    /**
     * Get one task by id. Admin can get any task (SYSTEM, USER, AI).
     */
    @Transactional(readOnly = true)
    public WritingTaskResponse getById(String id, User admin) {
        validateAdmin(admin);
        WritingTask task = writingTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));
        return WritingTaskResponse.fromEntity(task);
    }

    /**
     * PATCH: update only name and metadata. Admin can update any task.
     */
    public WritingTaskResponse updateTaskMetadata(String id, AdminUpdateWritingTaskRequest request, User admin) {
        validateAdmin(admin);
        WritingTask task = writingTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));

        boolean hasUpdate = false;
        if (request.getName() != null) {
            String trimmed = request.getName().trim();
            if (trimmed.length() > NAME_MAX_LENGTH) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Name must be at most " + NAME_MAX_LENGTH + " characters");
            }
            task.setName(trimmed.isEmpty() ? null : trimmed);
            hasUpdate = true;
        }
        if (request.getDifficulty() != null) {
            task.setDifficulty(request.getDifficulty());
            hasUpdate = true;
        }
        if (request.getSourceLabel() != null) {
            String sl = request.getSourceLabel().trim();
            if (sl.length() > 100) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Source label must be at most 100 characters");
            }
            task.setSourceLabel(sl.isEmpty() ? null : sl);
            hasUpdate = true;
        }
        if (request.getNotes() != null) {
            String n = request.getNotes().trim();
            if (n.length() > 500) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Notes must be at most 500 characters");
            }
            task.setNotes(n.isEmpty() ? null : n);
            hasUpdate = true;
        }
        if (!hasUpdate) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "At least one field (name, difficulty, sourceLabel, notes) must be provided");
        }

        task.onBeforeUpdate();
        task = writingTaskRepository.save(task);
        return WritingTaskResponse.fromEntity(task);
    }

    /**
     * Delete a task. Admin can delete any task (SYSTEM, USER, AI).
     */
    public void deleteTask(String id, User admin) {
        validateAdmin(admin);
        WritingTask task = writingTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));
        writingTaskRepository.delete(task);
    }

    private void validateAdmin(User user) {
        if (user == null || (user.getRole() != Role.ADMIN && user.getRole() != Role.SUPERADMIN)) {
            throw new ForbiddenException(ErrorCode.FORBIDDEN);
        }
    }

    private void validateCreateBody(String body, String topic, Long ownerId, TaskSource source) {
        if (body == null || body.isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Body is required");
        }
        if (topic == null || topic.isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Topic is required");
        }
        if (source == TaskSource.USER || source == TaskSource.AI) {
            if (ownerId == null) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Owner is required for USER/AI tasks");
            }
        }
    }

    private static String trimOrNull(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }
}
