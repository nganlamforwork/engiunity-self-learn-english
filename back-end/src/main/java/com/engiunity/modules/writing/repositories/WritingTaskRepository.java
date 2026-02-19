package com.engiunity.modules.writing.repositories;

import com.engiunity.modules.writing.entities.TaskSource;
import com.engiunity.modules.writing.entities.TaskType;
import com.engiunity.modules.writing.entities.WritingTask;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.mongodb.repository.Query;
import java.util.Optional;

@Repository
public interface WritingTaskRepository extends MongoRepository<WritingTask, String> {

    @Query("{ 'deletedAt': null }")
    Page<WritingTask> findAll(Pageable pageable);

    @Query("{ 'source': ?0, 'deletedAt': null }")
    Page<WritingTask> findBySource(TaskSource source, Pageable pageable);

    @Query("{ 'taskType': ?0, 'deletedAt': null }")
    Page<WritingTask> findByTaskType(TaskType taskType, Pageable pageable);

    @Query("{ 'source': ?0, 'taskType': ?1, 'deletedAt': null }")
    Page<WritingTask> findBySourceAndTaskType(TaskSource source, TaskType taskType, Pageable pageable);

    @Query("{ 'id': ?0, 'deletedAt': null }")
    Optional<WritingTask> findById(String id);

    @Query("{ 'id': ?0, 'source': ?1, 'deletedAt': null }")
    Optional<WritingTask> findByIdAndSource(String id, TaskSource source);

    @Query(value = "{ 'id': ?0, 'source': ?1, 'deletedAt': null }", exists = true)
    boolean existsByIdAndSource(String id, TaskSource source);
}
