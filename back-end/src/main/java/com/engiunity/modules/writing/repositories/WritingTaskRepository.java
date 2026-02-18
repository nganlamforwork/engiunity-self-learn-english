package com.engiunity.modules.writing.repositories;

import com.engiunity.modules.writing.entities.TaskSource;
import com.engiunity.modules.writing.entities.TaskType;
import com.engiunity.modules.writing.entities.WritingTask;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface WritingTaskRepository extends MongoRepository<WritingTask, String> {

    Page<WritingTask> findAll(Pageable pageable);

    Page<WritingTask> findBySource(TaskSource source, Pageable pageable);

    Page<WritingTask> findByTaskType(TaskType taskType, Pageable pageable);

    Page<WritingTask> findBySourceAndTaskType(TaskSource source, TaskType taskType, Pageable pageable);

    Optional<WritingTask> findByIdAndSource(String id, TaskSource source);

    boolean existsByIdAndSource(String id, TaskSource source);
}
