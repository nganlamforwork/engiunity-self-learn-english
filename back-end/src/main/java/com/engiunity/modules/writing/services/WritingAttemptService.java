package com.engiunity.modules.writing.services;

import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.ResourceNotFoundException;
import com.engiunity.modules.writing.dtos.WritingAttemptStartRequest;
import com.engiunity.modules.writing.entities.WritingAttempt;
import com.engiunity.modules.writing.entities.WritingAttemptStatus;
import com.engiunity.modules.writing.repositories.WritingAttemptRepository;
import com.engiunity.modules.writing.repositories.WritingTaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class WritingAttemptService {

    private final WritingAttemptRepository attemptRepository;
    private final WritingTaskRepository taskRepository;

    /**
     * Start a new writing attempt.
     */
    public WritingAttempt startAttempt(Long userId, WritingAttemptStartRequest request) {
        // Verify task exists and is accessible
        if (!taskRepository.existsById(request.getTaskId())) {
            throw new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND);
        }

        // Check for existing in-progress attempt for this task? 
        // Logic: Usually we allow multiple attempts, but maybe we should warn or resume?
        // For now, let's just create a new one.

        WritingAttempt attempt = WritingAttempt.builder()
                .userId(userId)
                .taskId(request.getTaskId())
                .practiceMode(request.getPracticeMode())
                .status(WritingAttemptStatus.IN_PROGRESS)
                .exampleResponses(new ArrayList<>())
                .build();
        
        attempt.onBeforeStart();
        return attemptRepository.save(attempt);
    }

    /**
     * Submit a writing attempt.
     */
    public WritingAttempt submitAttempt(Long userId, String attemptId, String content) {
        WritingAttempt attempt = getAttemptAndVerifyOwnership(attemptId, userId);

        if (attempt.getStatus() != WritingAttemptStatus.IN_PROGRESS) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Attempt is not in progress and cannot be submitted.");
        }

        attempt.setContent(content);
        attempt.setStatus(WritingAttemptStatus.SUBMITTED);
        attempt.setSubmittedAt(System.currentTimeMillis());

        return attemptRepository.save(attempt);
    }

    /**
     * Abandon a writing attempt.
     */
    public WritingAttempt abandonAttempt(Long userId, String attemptId) {
        WritingAttempt attempt = getAttemptAndVerifyOwnership(attemptId, userId);

        if (attempt.getStatus() != WritingAttemptStatus.IN_PROGRESS) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Only in-progress attempts can be abandoned.");
        }

        attempt.setStatus(WritingAttemptStatus.ABANDONED);
        attempt.setAbandonedAt(System.currentTimeMillis());

        return attemptRepository.save(attempt);
    }

    /**
     * Get attempt details.
     */
    public WritingAttempt getAttempt(Long userId, String attemptId) {
        return getAttemptAndVerifyOwnership(attemptId, userId);
    }

    /**
     * AI Grading functionality (placeholder).
     */
    public WritingAttempt gradeAttempt(Long userId, String attemptId) {
        log.info("Grading requested for attempt: {} by user: {}", attemptId, userId);
        // Implementation will call AI service and update status to GRADED
        return getAttemptAndVerifyOwnership(attemptId, userId);
    }

    /**
     * AI Generate example response (placeholder).
     */
    public WritingAttempt generateExamples(Long userId, String attemptId) {
        log.info("Example generation requested for attempt: {} by user: {}", attemptId, userId);
        // Implementation will call AI service and append to the list
        return getAttemptAndVerifyOwnership(attemptId, userId);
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
