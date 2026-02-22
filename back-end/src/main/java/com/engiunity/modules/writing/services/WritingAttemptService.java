package com.engiunity.modules.writing.services;

import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.ResourceNotFoundException;
import com.engiunity.modules.writing.dtos.WritingAttemptStartRequest;
import com.engiunity.modules.writing.dtos.WritingAttemptSubmitRequest;
import com.engiunity.modules.writing.dtos.WritingAttemptSummary;
import com.engiunity.modules.writing.dtos.WritingGradingResponse;
import com.engiunity.modules.writing.entities.*;
import com.engiunity.modules.writing.repositories.WritingAttemptRepository;
import com.engiunity.modules.writing.repositories.WritingTaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class WritingAttemptService {

    private final WritingAttemptRepository attemptRepository;
    private final WritingTaskRepository taskRepository;
    private final WritingAIService writingAiService;

    private static final List<WritingAttemptStatus> ACTIVE_STATUSES = List.of(
            WritingAttemptStatus.NOT_STARTED, 
            WritingAttemptStatus.IN_PROGRESS
    );

    /**
     * Create a new writing attempt in NOT_STARTED state.
     */
    public WritingAttempt createAttempt(Long userId, WritingAttemptStartRequest request) {
        // Verify task exists and is accessible
        if (!taskRepository.existsById(request.getTaskId())) {
            throw new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND);
        }

        // 1. Check if there is an existing ACTIVE attempt (NOT_STARTED or IN_PROGRESS) for THIS specific task
        var existingActive = attemptRepository.findFirstByUserIdAndTaskIdAndStatusInOrderByCreatedAtDesc(userId, request.getTaskId(), ACTIVE_STATUSES);
        if (existingActive.isPresent()) {
            return existingActive.get();
        }

        WritingAttempt attempt = WritingAttempt.builder()
                .userId(userId)
                .taskId(request.getTaskId())
                .practiceMode(request.getPracticeMode())
                .exampleResponses(new ArrayList<>())
                .build();
        
        attempt.onBeforeCreate();
        return attemptRepository.save(attempt);
    }

    /**
     * Start the timer and transition from NOT_STARTED to IN_PROGRESS.
     */
    public WritingAttempt startAttempt(Long userId, String attemptId) {
        WritingAttempt attempt = getAttemptAndVerifyOwnership(attemptId, userId);

        if (attempt.getStatus() == WritingAttemptStatus.IN_PROGRESS) {
            return attempt; // Idempotent start
        }

        if (attempt.getStatus() != WritingAttemptStatus.NOT_STARTED) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Attempt has already been started or processed.");
        }

        attempt.setStatus(WritingAttemptStatus.IN_PROGRESS);
        attempt.setStartedAt(System.currentTimeMillis());

        return attemptRepository.save(attempt);
    }

    /**
     * Submit a writing attempt.
     */
    public WritingAttempt submitAttempt(Long userId, String attemptId, WritingAttemptSubmitRequest request) {
        WritingAttempt attempt = getAttemptAndVerifyOwnership(attemptId, userId);

        if (attempt.getStatus() != WritingAttemptStatus.IN_PROGRESS) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Attempt is not in progress and cannot be submitted.");
        }

        attempt.setContent(request.getContent());
        attempt.setTimeSpentSeconds(request.getTimeSpentSeconds());
        attempt.setStatus(WritingAttemptStatus.SUBMITTED);
        attempt.setSubmittedAt(System.currentTimeMillis());

        return attemptRepository.save(attempt);
    }

    /**
     * Abandon a writing attempt.
     */
    public WritingAttempt abandonAttempt(Long userId, String attemptId) {
        WritingAttempt attempt = getAttemptAndVerifyOwnership(attemptId, userId);
        long now = System.currentTimeMillis();

        if (attempt.getStatus() != WritingAttemptStatus.IN_PROGRESS && attempt.getStatus() != WritingAttemptStatus.NOT_STARTED) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Only in-progress or unstarted attempts can be abandoned.");
        }

        if (attempt.getStatus() == WritingAttemptStatus.NOT_STARTED) {
            attempt.setStartedAt(now);
        }

        attempt.setStatus(WritingAttemptStatus.ABANDONED);
        attempt.setAbandonedAt(now);

        return attemptRepository.save(attempt);
    }

    /**
     * Get attempt details.
     */
    public WritingAttempt getAttempt(Long userId, String attemptId) {
        return getAttemptAndVerifyOwnership(attemptId, userId);
    }

    /**
     * Get all attempts for a specific task and user as summary DTOs.
     */
    public Page<WritingAttemptSummary> getAttemptsByTaskId(Long userId, String taskId, Pageable pageable) {
        Page<WritingAttempt> attempts = attemptRepository.findByUserIdAndTaskIdOrderByCreatedAtDesc(userId, taskId, pageable);
        List<WritingAttemptSummary> summaries = attempts.stream()
                .map(WritingAttemptSummary::fromEntity)
                .collect(Collectors.toList());
        return new PageImpl<>(summaries, pageable, attempts.getTotalElements());
    }

    /**
     * AI Grading functionality.
     */
    public WritingAttempt gradeAttempt(Long userId, String attemptId) {
        WritingAttempt attempt = getAttemptAndVerifyOwnership(attemptId, userId);

        if (attempt.getStatus() != WritingAttemptStatus.SUBMITTED && attempt.getStatus() != WritingAttemptStatus.GRADED) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Only submitted or already graded attempts can be graded.");
        }

        // Idempotency check: if already graded, return existing result
        if (attempt.getStatus() == WritingAttemptStatus.GRADED && attempt.getGradingContent() != null) {
            log.info("Attempt {} already graded. Returning existing result.", attemptId);
            return attempt;
        }

        WritingTask task = taskRepository.findById(attempt.getTaskId())
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));

        log.info("Grading requested for attempt: {} by user: {}", attemptId, userId);

        WritingGradingResponse aiResponse = writingAiService.gradeAttempt(userId.toString(), task, attempt);

        // Calculate overall band score as average of criteria scores (rounded to nearest 0.5)
        Double overallBand = aiResponse.getCriteria().values().stream()
                .mapToDouble(WritingGradingResponse.CriterionGrade::getScore)
                .average()
                .orElse(0.0);
        overallBand = Math.round(overallBand * 2) / 2.0;

        // Map AI Response to Entity
        WritingAttempt.GradingContent gradingContent = WritingAttempt.GradingContent.builder()
                .overallBand(overallBand)
                .generalAssessment(aiResponse.getGeneralAssessment())
                .criteria(aiResponse.getCriteria().entrySet().stream()
                        .collect(Collectors.toMap(
                                Map.Entry::getKey,
                                e -> WritingAttempt.CriterionGrade.builder()
                                        .score(e.getValue().getScore())
                                        .feedback(e.getValue().getFeedback())
                                        .build()
                        )))
                .segmentFeedback(aiResponse.getSegmentFeedback().stream()
                        .map(f -> WritingAttempt.SegmentFeedback.builder()
                                .span(f.getSpan())
                                .criterion(f.getCriterion())
                                .category(f.getCategory())
                                .message(f.getMessage())
                                .suggestion(f.getSuggestion())
                                .sampleSentence(f.getSampleSentence())
                                .build())
                        .collect(Collectors.toList()))
                .build();

        attempt.setGradingContent(gradingContent);
        attempt.setStatus(WritingAttemptStatus.GRADED);
        attempt.setGradingAt(System.currentTimeMillis());

        return attemptRepository.save(attempt);
    }

    /**
     * Get the current active (NOT_STARTED or IN_PROGRESS) attempt for the user.
     * Optionally filtered by task ID.
     */
    public Optional<WritingAttempt> getActiveAttempt(Long userId, String taskId) {
        if (taskId != null) {
            return attemptRepository.findFirstByUserIdAndTaskIdAndStatusInOrderByCreatedAtDesc(userId, taskId, ACTIVE_STATUSES);
        }
        return attemptRepository.findFirstByUserIdAndStatusInOrderByCreatedAtDesc(userId, ACTIVE_STATUSES);
    }

    /**
     * AI Generate refined example response based on user attempt.
     */
    public WritingAttempt generateRefineSample(Long userId, String attemptId, Double increment) {
        WritingAttempt attempt = getAttemptAndVerifyOwnership(attemptId, userId);

        if (attempt.getStatus() != WritingAttemptStatus.GRADED || attempt.getGradingContent() == null) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Examples can only be generated for graded attempts.");
        }

        double currentBand = attempt.getGradingContent().getOverallBand();
        double targetBand = Math.max(5.0, currentBand + increment);

        if (currentBand >= 9.0) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Current band is already 9.0. No refinement needed.");
        }

        // Idempotency check: don't generate the same target band twice for the same attempt
        boolean alreadyExists = attempt.getExampleResponses().stream()
                .anyMatch(ex -> CreateWritingExampleMode.REFINE.equals(ex.getMode()) && targetBand == ex.getTargetBand());
        
        if (alreadyExists) {
            log.info("Refined example with target band {} already exists for attempt {}. Throwing exception.", targetBand, attemptId);
            throw new BusinessException(ErrorCode.WRITING_SAMPLE_EXISTS);
        }

        WritingTask task = taskRepository.findById(attempt.getTaskId())
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));

        WritingExampleResponse refinedResponse = writingAiService.generateRefineExampleResponse(
                userId.toString(), task, attempt, currentBand, targetBand - currentBand);
        
        if (attempt.getExampleResponses() == null) {
            attempt.setExampleResponses(new ArrayList<>());
        }
        attempt.getExampleResponses().add(refinedResponse);

        return attemptRepository.save(attempt);
    }

    private WritingAttempt getAttemptAndVerifyOwnership(String attemptId, Long userId) {
        WritingAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResourceNotFoundException("Writing attempt not found", ErrorCode.INVALID_REQUEST));

        if (!attempt.getUserId().equals(userId)) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "Access denied to this writing attempt.");
        }
        return attempt;
    }
}
