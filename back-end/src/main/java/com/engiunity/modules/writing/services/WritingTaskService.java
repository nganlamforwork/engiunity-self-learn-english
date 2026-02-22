package com.engiunity.modules.writing.services;

import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.ResourceNotFoundException;
import com.engiunity.modules.ai.service.AIUsageService;
import com.engiunity.modules.storage.ImageStorageService;
import com.engiunity.modules.storage.config.StorageProperties;
import com.engiunity.modules.writing.dtos.*;
import com.engiunity.modules.writing.entities.*;
import com.engiunity.modules.writing.repositories.WritingAttemptRepository;
import com.engiunity.modules.writing.repositories.WritingTaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Service for user-facing writing task operations (practice).
 */
@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class WritingTaskService {

    private final WritingTaskRepository writingTaskRepository;
    private final MongoTemplate mongoTemplate;
    private final WritingAIService writingAIService;
    private final AIUsageService aiUsageService;
    private final WritingAttemptRepository attemptRepository;

    @Autowired(required = false)
    private ImageStorageService imageStorageService;

    @Autowired(required = false)
    private StorageProperties storageProperties;

    /**
     * List tasks for current user.
     */
    @Transactional(readOnly = true)
    public Page<WritingTaskResponse> listTasks(Long userId, WritingTaskFilter filter, Pageable pageable) {
        List<Criteria> andList = new ArrayList<>();
        
        // Ownership: (Source is SYSTEM) OR (Created by User)
        andList.add(new Criteria().orOperator(
                Criteria.where("source").is(TaskSource.SYSTEM),
                Criteria.where("createdBy").is(userId)
        ));
        
        // Must not be deleted
        andList.add(Criteria.where("deletedAt").is(null));

        if (filter != null) {
            if (filter.getSource() != null) andList.add(Criteria.where("source").is(filter.getSource()));
            if (filter.getSources() != null && !filter.getSources().isEmpty()) {
                andList.add(Criteria.where("source").in(filter.getSources()));
            }
            if (filter.getTaskType() != null) andList.add(Criteria.where("taskType").is(filter.getTaskType()));
            if (filter.getTaskSubtype() != null) andList.add(Criteria.where("taskSubtype").is(filter.getTaskSubtype()));
            if (filter.getDifficulty() != null) andList.add(Criteria.where("difficulty").is(filter.getDifficulty()));
            
            if (filter.getAttemptStatus() != null && filter.getAttemptStatus() != WritingTaskAttemptStatusFilter.ALL) {
                List<String> attemptedTaskIds = attemptRepository.findByUserId(userId).stream()
                        .map(WritingAttempt::getTaskId)
                        .distinct()
                        .toList();
                
                if (filter.getAttemptStatus() == WritingTaskAttemptStatusFilter.ATTEMPTED) {
                    andList.add(Criteria.where("_id").in(attemptedTaskIds));
                } else if (filter.getAttemptStatus() == WritingTaskAttemptStatusFilter.NOT_ATTEMPTED) {
                    andList.add(Criteria.where("_id").nin(attemptedTaskIds));
                }
            }

            if (filter.getSearch() != null && !filter.getSearch().isBlank()) {
                Pattern searchPattern = Pattern.compile(Pattern.quote(filter.getSearch().trim()), Pattern.CASE_INSENSITIVE);
                andList.add(new Criteria().orOperator(
                        Criteria.where("name").regex(searchPattern),
                        Criteria.where("topic").regex(searchPattern),
                        Criteria.where("body").regex(searchPattern)
                ));
            }
        }

        Query query = new Query(new Criteria().andOperator(andList.toArray(new Criteria[0])));
        long total = mongoTemplate.count(query, WritingTask.class);
        List<WritingTask> list = mongoTemplate.find(query.with(pageable), WritingTask.class);
        
        List<WritingTaskResponse> responses = list.stream().map(task -> {
            WritingTaskResponse response = WritingTaskResponse.fromEntity(task);
            populateAttemptMetadata(userId, response);
            return response;
        }).toList();

        return new PageImpl<>(responses, pageable, total);
    }

    /**
     * Get a specific task by ID if it's available to the user.
     */
    @Transactional(readOnly = true)
    public WritingTaskResponse getById(String id, Long userId) {
        WritingTask task = writingTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));
        
        // Check ownership/source
        if (task.getSource() != TaskSource.SYSTEM && (task.getCreatedBy() == null || !task.getCreatedBy().equals(userId))) {
            throw new ResourceNotFoundException("Writing task not found or access denied", ErrorCode.WRITING_TASK_NOT_FOUND);
        }
        
        // Check if deleted
        if (task.getDeletedAt() != null) {
            throw new ResourceNotFoundException("Writing task not found (deleted)", ErrorCode.WRITING_TASK_NOT_FOUND);
        }

        WritingTaskResponse response = WritingTaskResponse.fromEntity(task);
        populateAttemptMetadata(userId, response);
        return response;
    }

    public List<WritingExampleResponse> getSamplesByTaskId(String taskId, Long userId) {
        WritingTask task = writingTaskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));

        if (task.getSource() != TaskSource.SYSTEM && (task.getCreatedBy() == null || !task.getCreatedBy().equals(userId))) {
            throw new ResourceNotFoundException("Writing task not found or access denied", ErrorCode.WRITING_TASK_NOT_FOUND);
        }

        return task.getExampleResponses() != null ? task.getExampleResponses() : new ArrayList<>();
    }

    private void populateAttemptMetadata(Long userId, WritingTaskResponse response) {
        Page<WritingAttempt> attemptsPage = attemptRepository.findByUserIdAndTaskIdOrderByCreatedAtDesc(userId, response.getId(), Pageable.unpaged());
        response.setAttemptCount((int) attemptsPage.getTotalElements());
        
        attemptsPage.getContent().stream()
                .filter(a -> a.getStatus() == WritingAttemptStatus.NOT_STARTED || a.getStatus() == WritingAttemptStatus.IN_PROGRESS)
                .findFirst()
                .ifPresent(a -> response.setInProgressAttemptId(a.getId()));
    }

    /**
     * Create a task for the current user.
     */
    public WritingTaskResponse createTask(Long userId, AdminCreateWritingTaskRequest request) {
        WritingTask task = WritingTask.builder()
                .source(TaskSource.USER)
                .taskType(request.getTaskType())
                .name(trimOrNull(request.getName()))
                .body(request.getBody().trim())
                .illustrationImageUrl(trimOrNull(request.getIllustrationImageUrl()))
                .topic(request.getTopic().trim())
                .subtopic(trimOrNull(request.getSubtopic()))
                .createdBy(userId)
                .difficulty(request.getDifficulty())
                .taskSubtype(request.getTaskSubtype() != null ? request.getTaskSubtype() : WritingTaskSubtype.UNKNOWN)
                .sourceLabel("User created")
                .notes(trimOrNull(request.getNotes()))
                .build();
        task.onBeforeCreate();
        task = writingTaskRepository.save(task);
        return WritingTaskResponse.fromEntity(task);
    }

    /**
     * Create a task using AI for the current user.
     */
    public WritingTaskResponse createAITask(Long userId, com.engiunity.modules.writing.dtos.CreateAIWritingTaskRequest request) {
        if (request.getTaskType() != com.engiunity.modules.writing.entities.TaskType.TASK_2) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Only Task 2 is supported for AI generation.");
        }

        WritingAIService.GeneratedWritingTask generated = writingAIService.generateTask(userId.toString(), request);

        WritingTask task = WritingTask.builder()
                .source(TaskSource.AI)
                .taskType(request.getTaskType())
                .name(generated.getSuggestedName())
                .body(generated.getBody())
                .topic(generated.getTopic())
                .subtopic(generated.getSubtopic())
                .createdBy(userId)
                .difficulty(null) // AI tasks don't have preset difficulty unless we ask AI for it
                .taskSubtype(request.getTaskSubtype())
                .sourceLabel("AI Generated")
                .build();
        
        task.onBeforeCreate();
        task = writingTaskRepository.save(task);

        // Link this task to the AI history record if usageId is present
        if (generated.getUsageId() != null) {
            aiUsageService.updateMetadata(generated.getUsageId(), java.util.Map.of("taskId", task.getId()));
        }

        return WritingTaskResponse.fromEntity(task);
    }

    /**
     * Update an existing task for the current user.
     * Only works for USER or AI source tasks created by this user.
     */
    public WritingTaskResponse updateTask(Long userId, String taskId, AdminUpdateWritingTaskRequest request) {
        WritingTask task = writingTaskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));

        // Ownership check: must be created by this user and NOT from SYSTEM
        if (task.getSource() == TaskSource.SYSTEM || task.getCreatedBy() == null || !task.getCreatedBy().equals(userId)) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "You cannot edit this task.");
        }

        if (task.getDeletedAt() != null) {
            throw new BusinessException(ErrorCode.WRITING_TASK_NOT_FOUND, "Task is deleted.");
        }

        // Apply updates
        if (request.getBody() != null) task.setBody(request.getBody().trim());
        if (request.getName() != null) task.setName(trimOrNull(request.getName()));
        if (request.getTopic() != null) task.setTopic(request.getTopic().trim());
        if (request.getSubtopic() != null) task.setSubtopic(trimOrNull(request.getSubtopic()));
        if (request.getDifficulty() != null) task.setDifficulty(request.getDifficulty());
        if (request.getTaskSubtype() != null) task.setTaskSubtype(request.getTaskSubtype());
        if (request.getNotes() != null) task.setNotes(trimOrNull(request.getNotes()));
        
        // Illustration update (URL only for this general patch, multipart handled separately if needed, 
        // but User FE usually uploads first or sends new URL)
        // If illustrationImageUrl is provided as empty string, it means "remove"
        if (request.getIllustrationImageUrl() != null) {
            String url = trimOrNull(request.getIllustrationImageUrl());
            task.setIllustrationImageUrl(url);
        }

        task.onBeforeUpdate();
        task = writingTaskRepository.save(task);
        return WritingTaskResponse.fromEntity(task);
    }

    /**
     * Create a task for the current user with illustration file.
     */
    public WritingTaskResponse createTaskWithIllustrationFile(
            Long userId,
            AdminCreateWritingTaskRequest request,
            MultipartFile illustrationFile) {
        if (request.getTaskType() != TaskType.TASK_1) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Illustration file is only for Task 1.");
        }
        if (imageStorageService == null || storageProperties == null) {
            throw new BusinessException(ErrorCode.SERVER_ERROR, "Image storage is not configured.");
        }
        validateIllustrationFile(illustrationFile);

        WritingTask task = WritingTask.builder()
                .source(TaskSource.USER)
                .taskType(request.getTaskType())
                .name(trimOrNull(request.getName()))
                .body(request.getBody().trim())
                .illustrationImageUrl(null)
                .topic(request.getTopic().trim())
                .subtopic(trimOrNull(request.getSubtopic()))
                .createdBy(userId)
                .difficulty(request.getDifficulty())
                .taskSubtype(request.getTaskSubtype() != null ? request.getTaskSubtype() : WritingTaskSubtype.UNKNOWN)
                .sourceLabel("User created")
                .notes(trimOrNull(request.getNotes()))
                .build();
        task.onBeforeCreate();
        task = writingTaskRepository.save(task);

        String contentType = illustrationFile.getContentType();
        if (contentType == null || contentType.isBlank()) {
            contentType = "image/jpeg";
        }
        String ext = extensionFromContentType(contentType);
        String objectKey = "writing/illustrations/users/" + userId + "/" + task.getId() + "_task1" + ext;
        try {
            byte[] bytes = illustrationFile.getBytes();
            String url = imageStorageService.upload(bytes, contentType, objectKey);
            task.setIllustrationImageUrl(url);
            task.onBeforeUpdate();
            task = writingTaskRepository.save(task);
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.SERVER_ERROR, "Failed to upload illustration: " + e.getMessage());
        }
        return WritingTaskResponse.fromEntity(task);
    }

    private void validateIllustrationFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Illustration file is required.");
        }
        long maxSize = storageProperties.getMaxImageSizeBytes();
        if (file.getSize() > maxSize) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST,
                    "File size exceeds maximum allowed " + (maxSize / 1024 / 1024) + "MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || contentType.isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "File content type is required.");
        }
        String[] allowed = storageProperties.getAllowedImageTypes();
        if (allowed != null && allowed.length > 0) {
            boolean allowedType = Arrays.stream(allowed).anyMatch(t -> t.equalsIgnoreCase(contentType));
            if (!allowedType) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST,
                        "File type not allowed. Allowed: " + String.join(", ", allowed));
            }
        }
    }

    private static String extensionFromContentType(String contentType) {
        String base = contentType.toLowerCase().split(";")[0].trim();
        return switch (base) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "image/gif" -> ".gif";
            default -> ".jpg";
        };
    }

    private static String trimOrNull(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }

    /**
     * AI Generate a completely new example response at a specific target band.
     */
    public WritingTask generateCreateSample(Long userId, String taskId, Double targetBand) {
        WritingTask task = writingTaskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));

        if (task.getTaskType() == TaskType.TASK_1) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "CREATE mode is not supported for Task 1 tasks as they require visual context.");
        }

        // Note: targetBand is validated at DTO level (5.0-9.0). 
        // We assume 0.5 increments are standard for IELTS.

        // Idempotency check: don't generate the same band twice for the same task
        if (task.getExampleResponses() != null) {
            boolean alreadyExists = task.getExampleResponses().stream()
                    .anyMatch(ex -> CreateWritingExampleMode.CREATE.equals(ex.getMode()) && targetBand.equals(ex.getTargetBand()));
            
            if (alreadyExists) {
                log.info("Create example with band {} already exists for task {}. Throwing exception.", targetBand, taskId);
                throw new BusinessException(ErrorCode.WRITING_SAMPLE_EXISTS);
            }
        } else {
            task.setExampleResponses(new ArrayList<>());
        }

        WritingExampleResponse sampleResponse = writingAIService.generateCreateExampleResponse(
                userId.toString(), task, targetBand);

        task.getExampleResponses().add(sampleResponse);
        return writingTaskRepository.save(task);
    }
}
