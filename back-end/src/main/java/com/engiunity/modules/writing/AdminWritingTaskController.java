package com.engiunity.modules.writing;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.common.dto.ApiResponse;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.writing.dtos.AdminCreateWritingTaskRequest;
import com.engiunity.modules.writing.dtos.AdminUpdateWritingTaskRequest;
import com.engiunity.modules.writing.dtos.WritingTaskResponse;
import com.engiunity.modules.writing.entities.TaskSource;
import com.engiunity.modules.writing.entities.TaskType;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

/**
 * Admin API for uploading and managing writing exam tasks (all sources: SYSTEM, USER, AI).
 * "Task" = đề thi (exam task), not the text prompt sent to the AI model.
 * All endpoints require ADMIN or SUPERADMIN role. List supports server-side filter by source and taskType.
 */
@RestController
@RequestMapping("/admin/writing/tasks")
@RequiredArgsConstructor
@RequireRole({ Role.ADMIN, Role.SUPERADMIN })
public class AdminWritingTaskController {

    private final WritingTaskService writingTaskService;

    /**
     * Create a new SYSTEM task (Task 1 or Task 2).
     * Body: body, taskType, topic required; name, illustrationImageUrl, subtopic, difficulty, sourceLabel, notes optional.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<WritingTaskResponse>> create(
            @Valid @RequestBody AdminCreateWritingTaskRequest request,
            @CurrentUser User currentUser,
            UriComponentsBuilder uriBuilder) {
        WritingTaskResponse created = writingTaskService.createSystemTask(request, currentUser);
        var uri = uriBuilder.path("/admin/writing/tasks/{id}").buildAndExpand(created.getId()).toUri();
        return ResponseEntity.created(uri).body(ApiResponse.success("Writing task created successfully", created));
    }

    /**
     * List tasks with pagination. Filter on BE: source (SYSTEM, USER, AI) and/or taskType (TASK_1, TASK_2).
     * Query: page, size, sort (e.g. sort=createdAt,desc), source (optional), taskType (optional).
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Page<WritingTaskResponse>>> list(
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable,
            @RequestParam(required = false) TaskSource source,
            @RequestParam(required = false) TaskType taskType,
            @CurrentUser User currentUser) {
        Page<WritingTaskResponse> page = writingTaskService.listTasks(pageable, source, taskType, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Tasks retrieved successfully", page));
    }

    /**
     * Get one task by id (any source).
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<WritingTaskResponse>> getById(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        WritingTaskResponse response = writingTaskService.getById(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Task retrieved successfully", response));
    }

    /**
     * PATCH: update only name and metadata (difficulty, sourceLabel, notes).
     * Cannot change body, taskType, topic, illustrationImageUrl, etc.
     */
    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<WritingTaskResponse>> updateMetadata(
            @PathVariable String id,
            @Valid @RequestBody AdminUpdateWritingTaskRequest request,
            @CurrentUser User currentUser) {
        WritingTaskResponse updated = writingTaskService.updateTaskMetadata(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Task updated successfully", updated));
    }

    /**
     * Delete a task (any source).
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        writingTaskService.deleteTask(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Task deleted successfully"));
    }
}
