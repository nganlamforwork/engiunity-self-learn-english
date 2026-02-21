package com.engiunity.modules.writing.services;

import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.ResourceNotFoundException;
import com.engiunity.modules.writing.dtos.WritingAttemptResponse;
import com.engiunity.modules.writing.dtos.WritingAttemptStartRequest;
import com.engiunity.modules.writing.dtos.WritingGradingResponse;
import com.engiunity.modules.writing.entities.WritingAttempt;
import com.engiunity.modules.writing.entities.WritingAttemptStatus;
import com.engiunity.modules.writing.entities.WritingTask;
import com.engiunity.modules.writing.repositories.WritingAttemptRepository;
import com.engiunity.modules.writing.repositories.WritingTaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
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
    public WritingAttemptResponse createAttempt(Long userId, WritingAttemptStartRequest request) {
        // Verify task exists and is accessible
        if (!taskRepository.existsById(request.getTaskId())) {
            throw new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND);
        }

        // 1. Check if there is an existing ACTIVE attempt (NOT_STARTED or IN_PROGRESS) for THIS specific task
        var existingActive = attemptRepository.findFirstByUserIdAndTaskIdAndStatusInOrderByCreatedAtDesc(userId, request.getTaskId(), ACTIVE_STATUSES);
        if (existingActive.isPresent()) {
            return WritingAttemptResponse.fromEntity(existingActive.get(), true);
        }

        WritingAttempt attempt = WritingAttempt.builder()
                .userId(userId)
                .taskId(request.getTaskId())
                .practiceMode(request.getPracticeMode())
                .exampleResponses(new ArrayList<>())
                .build();
        
        attempt.onBeforeCreate();
        attempt = attemptRepository.save(attempt);
        return WritingAttemptResponse.fromEntity(attempt, true);
    }

    /**
     * Start the timer and transition from NOT_STARTED to IN_PROGRESS.
     */
    public WritingAttemptResponse startAttempt(Long userId, String attemptId) {
        WritingAttempt attempt = getAttemptAndVerifyOwnership(attemptId, userId);

        if (attempt.getStatus() == WritingAttemptStatus.IN_PROGRESS) {
            return WritingAttemptResponse.fromEntity(attempt, true); // Idempotent start
        }

        if (attempt.getStatus() != WritingAttemptStatus.NOT_STARTED) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Attempt has already been started or processed.");
        }

        attempt.setStatus(WritingAttemptStatus.IN_PROGRESS);
        attempt.setStartedAt(System.currentTimeMillis());

        attempt = attemptRepository.save(attempt);
        return WritingAttemptResponse.fromEntity(attempt, true);
    }

    /**
     * Submit a writing attempt.
     */
    public WritingAttemptResponse submitAttempt(Long userId, String attemptId, com.engiunity.modules.writing.dtos.WritingAttemptSubmitRequest request) {
        WritingAttempt attempt = getAttemptAndVerifyOwnership(attemptId, userId);

        if (attempt.getStatus() != WritingAttemptStatus.IN_PROGRESS) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Attempt is not in progress and cannot be submitted.");
        }

        attempt.setContent(request.getContent());
        attempt.setTimeSpentSeconds(request.getTimeSpentSeconds());
        attempt.setStatus(WritingAttemptStatus.SUBMITTED);
        attempt.setSubmittedAt(System.currentTimeMillis());

        attempt = attemptRepository.save(attempt);
        return WritingAttemptResponse.fromEntity(attempt, true);
    }

    /**
     * Abandon a writing attempt.
     */
    public WritingAttemptResponse abandonAttempt(Long userId, String attemptId) {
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

        attempt = attemptRepository.save(attempt);
        return WritingAttemptResponse.fromEntity(attempt, true);
    }

    /**
     * Get attempt details.
     */
    public WritingAttemptResponse getAttempt(Long userId, String attemptId) {
        return WritingAttemptResponse.fromEntity(getAttemptAndVerifyOwnership(attemptId, userId), true);
    }

    /**
     * Get all attempts for a specific task and user.
     */
    public List<WritingAttemptResponse> getAttemptsByTaskId(Long userId, String taskId) {
        List<WritingAttempt> attempts = attemptRepository.findByUserIdAndTaskIdOrderByCreatedAtDesc(userId, taskId);
        // Optimize list: exclude heavy grading details (handled by DTO mapper)
        return attempts.stream()
                .map(a -> WritingAttemptResponse.fromEntity(a, false))
                .collect(Collectors.toList());
    }

    /**
     * AI Grading functionality.
     */
    public WritingAttemptResponse gradeAttempt(Long userId, String attemptId) {
        WritingAttempt attempt = getAttemptAndVerifyOwnership(attemptId, userId);

        if (attempt.getStatus() != WritingAttemptStatus.SUBMITTED && attempt.getStatus() != WritingAttemptStatus.GRADED) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Only submitted or already graded attempts can be graded.");
        }

        // Idempotency check: if already graded, return existing result
        if (attempt.getStatus() == WritingAttemptStatus.GRADED && attempt.getGradingContent() != null) {
            log.info("Attempt {} already graded. Returning existing result.", attemptId);
            return WritingAttemptResponse.fromEntity(attempt, true);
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

        attempt = attemptRepository.save(attempt);
        return WritingAttemptResponse.fromEntity(attempt, true);
    }

    /**
     * Get the current active (NOT_STARTED or IN_PROGRESS) attempt for the user.
     * Optionally filtered by task ID.
     */
    public Optional<WritingAttemptResponse> getActiveAttempt(Long userId, String taskId) {
        if (taskId != null) {
            return attemptRepository.findFirstByUserIdAndTaskIdAndStatusInOrderByCreatedAtDesc(userId, taskId, ACTIVE_STATUSES)
                    .map(a -> WritingAttemptResponse.fromEntity(a, true));
        }
        return attemptRepository.findFirstByUserIdAndStatusInOrderByCreatedAtDesc(userId, ACTIVE_STATUSES)
                .map(a -> WritingAttemptResponse.fromEntity(a, true));
    }

    /**
     * AI Generate example response (placeholder).
     */
    public WritingAttemptResponse generateExamples(Long userId, String attemptId) {
        WritingAttempt attempt = getAttemptAndVerifyOwnership(attemptId, userId);

        if (attempt.getStatus() != WritingAttemptStatus.GRADED) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Examples can only be generated for graded attempts.");
        }

        log.info("Example generation requested for attempt: {} by user: {}", attemptId, userId);
        // Implementation will call AI service and append to the list
        return WritingAttemptResponse.fromEntity(attempt, true);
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
