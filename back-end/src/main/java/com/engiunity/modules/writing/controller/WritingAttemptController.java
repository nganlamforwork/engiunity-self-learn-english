package com.engiunity.modules.writing.controller;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.common.dto.ApiResponse;
import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.writing.dtos.WritingAttemptStartRequest;
import com.engiunity.modules.writing.dtos.WritingAttemptSubmitRequest;
import com.engiunity.modules.writing.dtos.WritingAttemptSummary;
import com.engiunity.modules.writing.dtos.CreateWritingExampleRequest;
import com.engiunity.modules.writing.entities.CreateWritingExampleMode;
import com.engiunity.modules.writing.entities.WritingAttempt;
import com.engiunity.modules.writing.services.WritingAttemptService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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
    public ResponseEntity<ApiResponse<WritingAttempt>> createAttempt(
            @Valid @RequestBody WritingAttemptStartRequest request,
            @CurrentUser User currentUser) {
        log.info("User {} initializing writing attempt for task {}", currentUser.getId(), request.getTaskId());
        WritingAttempt attempt = writingAttemptService.createAttempt(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Attempt initialized successfully", attempt));
    }

    /**
     * Start the timer for an initialized writing effort.
     */
    @PostMapping("/{id}/start")
    public ResponseEntity<ApiResponse<WritingAttempt>> startAttempt(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        log.info("User {} starting writing attempt {}", currentUser.getId(), id);
        WritingAttempt attempt = writingAttemptService.startAttempt(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Attempt started successfully", attempt));
    }

    /**
     * Submit completed content for an attempt.
     */
    @PostMapping("/{id}/submit")
    public ResponseEntity<ApiResponse<WritingAttempt>> submitAttempt(
            @PathVariable String id,
            @Valid @RequestBody WritingAttemptSubmitRequest request,
            @CurrentUser User currentUser) {
        log.info("User {} submitting attempt {}", currentUser.getId(), id);
        WritingAttempt attempt = writingAttemptService.submitAttempt(currentUser.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Attempt submitted successfully", attempt));
    }

    /**
     * Mark an attempt as abandoned.
     */
    @PostMapping("/{id}/abandon")
    public ResponseEntity<ApiResponse<WritingAttempt>> abandonAttempt(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        log.info("User {} abandoning attempt {}", currentUser.getId(), id);
        WritingAttempt attempt = writingAttemptService.abandonAttempt(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Attempt abandoned successfully", attempt));
    }

    /**
     * Get specific attempt details.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<WritingAttempt>> getAttempt(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        WritingAttempt attempt = writingAttemptService.getAttempt(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Attempt retrieved successfully", attempt));
    }

    /**
     * Get all attempts for a specific task as summary DTOs.
     */
    @GetMapping("/task/{taskId}")
    public ResponseEntity<ApiResponse<Page<WritingAttemptSummary>>> getAttemptsByTaskId(
            @PathVariable String taskId,
            @PageableDefault(size = 3) Pageable pageable,
            @CurrentUser User currentUser) {
        log.info("User {} requesting attempts for task {} with pageable: {}", currentUser.getId(), taskId, pageable);
        Page<WritingAttemptSummary> attempts = writingAttemptService.getAttemptsByTaskId(currentUser.getId(), taskId, pageable);
        return ResponseEntity.ok(ApiResponse.success("Attempts retrieved successfully", attempts));
    }

    /**
     * Get the current active writing session for the current user.
     */
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<WritingAttempt>> getActiveAttempt(
            @RequestParam(required = false) String taskId,
            @CurrentUser User currentUser) {
        log.info("User {} requesting active writing session for task {}", currentUser.getId(), taskId);
        return writingAttemptService.getActiveAttempt(currentUser.getId(), taskId)
                .map(attempt -> ResponseEntity.ok(ApiResponse.success("Active attempt found", attempt)))
                .orElseGet(() -> ResponseEntity.ok(ApiResponse.success("No active attempt found", null)));
    }

    /**
     * Request AI grading for a submitted attempt.
     */
    @PostMapping("/{id}/grade")
    public ResponseEntity<ApiResponse<WritingAttempt>> gradeAttempt(
            @PathVariable String id,
            @CurrentUser User currentUser) {
        log.info("User {} requesting grade for attempt {}", currentUser.getId(), id);
        WritingAttempt attempt = writingAttemptService.gradeAttempt(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Grading request received", attempt));
    }

    /**
     * Request AI refined example responses for an attempt.
     */
    @PostMapping("/{id}/sample-answer/refine")
    public ResponseEntity<ApiResponse<WritingAttempt>> refineAttempt(
            @PathVariable String id,
            @Valid @RequestBody CreateWritingExampleRequest request,
            @CurrentUser User currentUser) {
        log.info("User {} requesting refine for attempt {} with increment +{}", currentUser.getId(), id, request.getIncrement());
        if (request.getMode() != CreateWritingExampleMode.REFINE) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Attempt-level samples only support REFINE mode.");
        }
        WritingAttempt attempt = writingAttemptService.generateRefineSample(currentUser.getId(), id, request.getIncrement());
        return ResponseEntity.ok(ApiResponse.success("Refined example generated successfully", attempt));
    }
}
