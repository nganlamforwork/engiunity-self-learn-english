package com.engiunity.modules.writing.controller;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.common.dto.ApiResponse;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.writing.services.WritingTaskService;
import com.engiunity.modules.writing.dtos.WritingTaskFilter;
import com.engiunity.modules.writing.dtos.WritingTaskResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
            @RequestBody com.engiunity.modules.writing.dtos.AdminCreateWritingTaskRequest request,
            @CurrentUser User currentUser) {
        log.info("User {} creating personal writing task: {}", currentUser.getId(), request.getTopic());
        WritingTaskResponse response = writingTaskService.createTask(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Task created successfully", response));
    }
}
