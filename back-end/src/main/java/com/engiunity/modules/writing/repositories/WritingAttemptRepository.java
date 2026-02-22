package com.engiunity.modules.writing.repositories;

import com.engiunity.modules.writing.entities.WritingAttempt;
import com.engiunity.modules.writing.entities.WritingAttemptStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WritingAttemptRepository extends MongoRepository<WritingAttempt, String> {
    
    Page<WritingAttempt> findByUserIdAndTaskIdOrderByCreatedAtDesc(Long userId, String taskId, Pageable pageable);

    List<WritingAttempt> findByUserId(Long userId);

    Optional<WritingAttempt> findFirstByUserIdAndStatusInOrderByCreatedAtDesc(Long userId, List<WritingAttemptStatus> statuses);

    Optional<WritingAttempt> findFirstByUserIdAndTaskIdAndStatusInOrderByCreatedAtDesc(Long userId, String taskId, List<WritingAttemptStatus> statuses);
}
