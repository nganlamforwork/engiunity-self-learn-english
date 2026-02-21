package com.engiunity.modules.writing.controller;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.common.dto.ApiResponse;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.writing.dtos.WritingAttemptResponse;
import com.engiunity.modules.writing.dtos.WritingAttemptStartRequest;
import com.engiunity.modules.writing.dtos.WritingAttemptSubmitRequest;
import com.engiunity.modules.writing.entities.WritingAttempt;
import com.engiunity.modules.writing.services.WritingAttemptService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/writing/attempts")
@RequiredArgsConstructor
@RequireRole(Role.USER)
@Slf4j
public class WritingAttemptController {

    private final WritingAttemptService writingAttemptService;

    /**
     * Initialize a new writing effort.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<WritingAttemptResponse>> createAttempt(
            @Valid @RequestBody WritingAttemptStartRequest request,
            @CurrentUser User currentUser) {
        log.info("User {} initializing writing attempt for task {}", currentUser.getId(), request.getTaskId());
        WritingAttemptResponse attempt = writingAttemptService.createAttempt(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Attempt initialized successfully", attempt));
    }

    /**
     * Start the timer for an initialized writing effort.
     */
    @PostMapping("/{id}/start")
    public ResponseEntity<ApiResponse<WritingAttemptResponse>> startAttempt(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        log.info("User {} starting writing attempt {}", currentUser.getId(), id);
        WritingAttemptResponse attempt = writingAttemptService.startAttempt(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Attempt started successfully", attempt));
    }

    /**
     * Submit completed content for an attempt.
     */
    @PostMapping("/{id}/submit")
    public ResponseEntity<ApiResponse<WritingAttemptResponse>> submitAttempt(
            @PathVariable String id,
            @Valid @RequestBody WritingAttemptSubmitRequest request,
            @CurrentUser User currentUser) {
        log.info("User {} submitting attempt {}", currentUser.getId(), id);
        WritingAttemptResponse attempt = writingAttemptService.submitAttempt(currentUser.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Attempt submitted successfully", attempt));
    }

    /**
     * Mark an attempt as abandoned.
     */
    @PostMapping("/{id}/abandon")
    public ResponseEntity<ApiResponse<WritingAttemptResponse>> abandonAttempt(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        log.info("User {} abandoning attempt {}", currentUser.getId(), id);
        WritingAttemptResponse attempt = writingAttemptService.abandonAttempt(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Attempt abandoned successfully", attempt));
    }

    /**
     * Get specific attempt details.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<WritingAttemptResponse>> getAttempt(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        WritingAttemptResponse attempt = writingAttemptService.getAttempt(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Attempt retrieved successfully", attempt));
    }

    /**
     * Get all attempts for a specific task.
     */
    @GetMapping("/task/{taskId}")
    public ResponseEntity<ApiResponse<java.util.List<WritingAttemptResponse>>> getAttemptsByTaskId(
            @PathVariable String taskId,
            @CurrentUser User currentUser) {
        log.info("User {} requesting attempts for task {}", currentUser.getId(), taskId);
        java.util.List<WritingAttemptResponse> attempts = writingAttemptService.getAttemptsByTaskId(currentUser.getId(), taskId);
        return ResponseEntity.ok(ApiResponse.success("Attempts retrieved successfully", attempts));
    }

    /**
     * Get the current active writing session for the current user.
     */
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<WritingAttemptResponse>> getActiveAttempt(
            @RequestParam(required = false) String taskId,
            @CurrentUser User currentUser) {
        log.info("User {} requesting active writing session for task {}", currentUser.getId(), taskId);
        return writingAttemptService.getActiveAttempt(currentUser.getId(), taskId)
                .map(attempt -> ResponseEntity.ok(ApiResponse.success("Active attempt found", attempt)))
                .orElseGet(() -> ResponseEntity.ok(ApiResponse.success("No active attempt found", null)));
    }

    /**
     * Request AI grading for a submitted attempt (Placeholder).
     */
    @PostMapping("/{id}/grade")
    public ResponseEntity<ApiResponse<WritingAttemptResponse>> gradeAttempt(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        log.info("User {} requesting grade for attempt {}", currentUser.getId(), id);
        WritingAttemptResponse attempt = writingAttemptService.gradeAttempt(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Grading request received", attempt));
    }

    /**
     * Request AI example responses for an attempt (Placeholder).
     */
    @PostMapping("/{id}/examples")
    public ResponseEntity<ApiResponse<WritingAttemptResponse>> generateExamples(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        log.info("User {} requesting examples for attempt {}", currentUser.getId(), id);
        WritingAttemptResponse attempt = writingAttemptService.generateExamples(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Example generation request received", attempt));
    }
}
