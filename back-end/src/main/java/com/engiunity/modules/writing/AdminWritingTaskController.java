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
import com.engiunity.modules.writing.entities.WritingTaskDifficulty;
import com.engiunity.modules.writing.entities.WritingTaskSubtype;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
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
     * Create a new SYSTEM task (Task 1 or Task 2) with JSON body.
     * Body: body, taskType, topic required; name, illustrationImageUrl, subtopic, difficulty, sourceLabel, notes optional.
     */
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<WritingTaskResponse>> create(
            @Valid @RequestBody AdminCreateWritingTaskRequest request,
            @CurrentUser User currentUser,
            UriComponentsBuilder uriBuilder) {
        WritingTaskResponse created = writingTaskService.createSystemTask(request, currentUser);
        var uri = uriBuilder.path("/admin/writing/tasks/{id}").buildAndExpand(created.getId()).toUri();
        return ResponseEntity.created(uri).body(ApiResponse.success("Writing task created successfully", created));
    }

    /**
     * Create a new SYSTEM task with multipart (e.g. Task 1 with illustration file).
     * Illustration file is stored as {@code writing/illustrations/{taskId}_task1_1.{ext}} for easy find/query/delete.
     * Form parts: body, taskType, topic (required); name, subtopic, difficulty, sourceLabel, notes (optional); illustration (file, required for Task 1 when not using URL).
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<WritingTaskResponse>> createWithMultipart(
            @RequestPart("body") String body,
            @RequestParam("taskType") TaskType taskType,
            @RequestPart(value = "topic", required = false) String topic,
            @RequestPart(value = "name", required = false) String name,
            @RequestPart(value = "subtopic", required = false) String subtopic,
            @RequestParam(value = "difficulty", required = false) WritingTaskDifficulty difficulty,
            @RequestParam(value = "taskSubtype", required = false) WritingTaskSubtype taskSubtype,
            @RequestPart(value = "sourceLabel", required = false) String sourceLabel,
            @RequestPart(value = "notes", required = false) String notes,
            @RequestPart(value = "illustrationImageUrl", required = false) String illustrationImageUrl,
            @RequestPart(value = "illustration", required = false) MultipartFile illustrationFile,
            @CurrentUser User currentUser,
            UriComponentsBuilder uriBuilder) {
        AdminCreateWritingTaskRequest request = AdminCreateWritingTaskRequest.builder()
                .body(body != null ? body : "")
                .taskType(taskType)
                .topic(topic != null ? topic : "")
                .name(trimOrNull(name))
                .subtopic(trimOrNull(subtopic))
                .difficulty(difficulty)
                .taskSubtype(taskSubtype)
                .sourceLabel(trimOrNull(sourceLabel))
                .notes(trimOrNull(notes))
                .illustrationImageUrl(trimOrNull(illustrationImageUrl))
                .build();
        WritingTaskResponse created;
        if (illustrationFile != null && !illustrationFile.isEmpty()) {
            created = writingTaskService.createSystemTaskWithIllustrationFile(request, illustrationFile, currentUser);
        } else {
            created = writingTaskService.createSystemTask(request, currentUser);
        }
        var uri = uriBuilder.path("/admin/writing/tasks/{id}").buildAndExpand(created.getId()).toUri();
        return ResponseEntity.created(uri).body(ApiResponse.success("Writing task created successfully", created));
    }

    private static String trimOrNull(String s) {
        return s != null && !s.isBlank() ? s.trim() : null;
    }

    /**
     * List tasks with pagination. Filter: source, taskType. Search: searchBody (body only), search (name/topic/subtopic).
     * Query: page, size, sort, source, taskType, searchBody, search.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Page<WritingTaskResponse>>> list(
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable,
            @RequestParam(required = false) TaskSource source,
            @RequestParam(required = false) TaskType taskType,
            @RequestParam(required = false) WritingTaskSubtype taskSubtype,
            @RequestParam(required = false) WritingTaskDifficulty difficulty,
            @RequestParam(required = false) String searchBody,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "false") boolean includeDeleted,
            @CurrentUser User currentUser) {
        Page<WritingTaskResponse> page = writingTaskService.listTasks(pageable, source, taskType, taskSubtype, difficulty, searchBody, search, includeDeleted, currentUser);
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
    public ResponseEntity<ApiResponse<WritingTaskResponse>> update(
            @PathVariable String id,
            @Valid @RequestBody AdminUpdateWritingTaskRequest request,
            @CurrentUser User currentUser) {
        WritingTaskResponse updated = writingTaskService.updateTask(id, request, currentUser);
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

    /**
     * Delete multiple tasks.
     */
    @DeleteMapping("/batch")
    public ResponseEntity<ApiResponse<Void>> batchDelete(
            @RequestBody java.util.List<String> ids,
            @CurrentUser User currentUser) {
        writingTaskService.batchDeleteTasks(ids, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Tasks deleted successfully"));
    }
}
