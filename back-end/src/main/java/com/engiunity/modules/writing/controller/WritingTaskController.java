package com.engiunity.modules.writing.controller;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.common.dto.ApiResponse;
import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.writing.entities.*;
import com.engiunity.modules.writing.services.WritingTaskService;
import com.engiunity.modules.writing.dtos.WritingTaskFilter;
import com.engiunity.modules.writing.dtos.WritingTaskResponse;
import com.engiunity.modules.writing.dtos.AdminCreateWritingTaskRequest;
import com.engiunity.modules.writing.dtos.CreateWritingExampleRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.validation.Valid;

import java.util.List;

/**
 * User-facing API for searching and retrieving writing exam tasks.
 * tasks can be SYSTEM (shared), USER (own), or AI (own).
 */
@RestController
@RequestMapping("/api/v1/writing/tasks")
@RequiredArgsConstructor
@RequireRole(Role.USER)
@Slf4j
public class WritingTaskController {

    private final WritingTaskService writingTaskService;

    /**
     * Search writing tasks for current user.
     * Filter by source, taskType, difficulty, or keyword.
     */
    @PostMapping("/search")
    public ResponseEntity<ApiResponse<Page<WritingTaskResponse>>> search(
            @RequestBody(required = false) WritingTaskFilter filter,
            @PageableDefault(size = 12) Pageable pageable,
            @CurrentUser User currentUser) {
        log.info("Searching writing tasks for user: {} with filter: {}", currentUser.getId(), filter);
        Page<WritingTaskResponse> page = writingTaskService.listTasks(currentUser.getId(), filter, pageable);
        return ResponseEntity.ok(ApiResponse.success("Tasks retrieved successfully", page));
    }

    /**
     * Get a specific task by ID.
     * User can only see SYSTEM tasks or their OWN tasks.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<WritingTaskResponse>> getById(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        log.info("Getting writing task: {} for user: {}", id, currentUser.getId());
        WritingTaskResponse response = writingTaskService.getById(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Task retrieved successfully", response));
    }

    /**
     * Create a personal writing task.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<WritingTaskResponse>> create(
            @Valid @RequestBody com.engiunity.modules.writing.dtos.AdminCreateWritingTaskRequest request,
            @CurrentUser User currentUser) {
        log.info("User {} creating personal writing task: {}", currentUser.getId(), request.getTopic());
        WritingTaskResponse response = writingTaskService.createTask(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Task created successfully", response));
    }

    /**
     * Create a personal writing task using AI.
     */
    @PostMapping("/ai")
    public ResponseEntity<ApiResponse<WritingTaskResponse>> createWithAI(
            @Valid @RequestBody com.engiunity.modules.writing.dtos.CreateAIWritingTaskRequest request,
            @CurrentUser User currentUser) {
        log.info("User {} creating personal writing task with AI: {}", currentUser.getId(), request.getTopic());
        WritingTaskResponse response = writingTaskService.createAITask(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("AI Task created successfully", response));
    }

    /**
     * Create a personal writing task with multipart (illustration file).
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
            @RequestPart(value = "notes", required = false) String notes,
            @RequestPart(value = "illustration", required = false) MultipartFile illustrationFile,
            @CurrentUser User currentUser) {
        log.info("User {} creating personal writing task with multipart: {}", currentUser.getId(), topic);
        
        AdminCreateWritingTaskRequest request = AdminCreateWritingTaskRequest.builder()
                .body(body != null ? body : "")
                .taskType(taskType)
                .topic(topic != null ? topic : "")
                .name(trimOrNull(name))
                .subtopic(trimOrNull(subtopic))
                .difficulty(difficulty)
                .taskSubtype(taskSubtype)
                .notes(trimOrNull(notes))
                .build();
                
        WritingTaskResponse response;
        if (illustrationFile != null && !illustrationFile.isEmpty()) {
            response = writingTaskService.createTaskWithIllustrationFile(currentUser.getId(), request, illustrationFile);
        } else {
            response = writingTaskService.createTask(currentUser.getId(), request);
        }
        return ResponseEntity.ok(ApiResponse.success("Task created successfully", response));
    }

    /**
     * Update a personal writing task.
     */
    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<WritingTaskResponse>> update(
            @PathVariable String id,
            @Valid @RequestBody com.engiunity.modules.writing.dtos.AdminUpdateWritingTaskRequest request,
            @CurrentUser User currentUser) {
        log.info("User {} updating personal writing task: {}", currentUser.getId(), id);
        WritingTaskResponse response = writingTaskService.updateTask(currentUser.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Task updated successfully", response));
    }

    /**
     * Get all AI sample answers for a specific task.
     */
    @GetMapping("/{id}/samples")
    public ResponseEntity<ApiResponse<List<WritingExampleResponse>>> getSamples(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        log.info("User {} getting AI samples for task {}", currentUser.getId(), id);
        List<WritingExampleResponse> samples = writingTaskService.getSamplesByTaskId(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("AI Samples retrieved successfully", samples));
    }

    /**
     * Request AI to create a new sample answer for a task.
     */
    @PostMapping("/{id}/sample-answer/create")
    public ResponseEntity<ApiResponse<WritingTask>> createSampleAnswer(
            @PathVariable String id,
            @Valid @RequestBody CreateWritingExampleRequest request,
            @CurrentUser User currentUser) {
        log.info("User {} requesting AI sample for task {} at band {}", currentUser.getId(), id, request.getTargetBand());
        if (request.getMode() != CreateWritingExampleMode.CREATE) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Task-level samples only support CREATE mode.");
        }
        WritingTask task = writingTaskService.generateCreateSample(currentUser.getId(), id, request.getTargetBand());
        return ResponseEntity.ok(ApiResponse.success("AI Sample answer created successfully", task));
    }

    private static String trimOrNull(String s) {
        return s != null && !s.isBlank() ? s.trim() : null;
    }
}
