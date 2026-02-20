package com.engiunity.modules.writing.services;

import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.ResourceNotFoundException;
import com.engiunity.modules.writing.dtos.WritingTaskFilter;
import com.engiunity.modules.writing.dtos.WritingTaskResponse;
import com.engiunity.modules.writing.entities.TaskSource;
import com.engiunity.modules.writing.entities.WritingTask;
import com.engiunity.modules.writing.repositories.WritingTaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Service for user-facing writing task operations (practice).
 */
@Service
@Transactional
@RequiredArgsConstructor
public class WritingTaskService {

    private final WritingTaskRepository writingTaskRepository;
    private final MongoTemplate mongoTemplate;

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
            if (filter.getTaskType() != null) andList.add(Criteria.where("taskType").is(filter.getTaskType()));
            if (filter.getTaskSubtype() != null) andList.add(Criteria.where("taskSubtype").is(filter.getTaskSubtype()));
            if (filter.getDifficulty() != null) andList.add(Criteria.where("difficulty").is(filter.getDifficulty()));
            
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
        return new PageImpl<>(list.stream().map(WritingTaskResponse::fromEntity).toList(), pageable, total);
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

        return WritingTaskResponse.fromEntity(task);
    }

    /**
     * Create a task for the current user.
     */
    public WritingTaskResponse createTask(Long userId, AdminCreateWritingTaskRequest request) {
        WritingTask task = WritingTask.builder()
                .source(TaskSource.USER)
                .taskType(request.getTaskType())
                .name(request.getName() != null ? request.getName().trim() : null)
                .body(request.getBody().trim())
                .illustrationImageUrl(request.getIllustrationImageUrl() != null ? request.getIllustrationImageUrl().trim() : null)
                .topic(request.getTopic().trim())
                .subtopic(request.getSubtopic() != null ? request.getSubtopic().trim() : null)
                .createdBy(userId)
                .difficulty(request.getDifficulty())
                .taskSubtype(request.getTaskSubtype() != null ? request.getTaskSubtype() : WritingTaskSubtype.UNKNOWN)
                .sourceLabel("User created")
                .notes(request.getNotes() != null ? request.getNotes().trim() : null)
                .build();
        task.onBeforeCreate();
        task = writingTaskRepository.save(task);
        return WritingTaskResponse.fromEntity(task);
    }
}
