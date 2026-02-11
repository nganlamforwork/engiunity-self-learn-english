package com.engiunity.modules.vocab.repositories;

import com.engiunity.modules.vocab.entities.VocabProductionHistory;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for managing VocabProductionHistory (writing attempts) in MongoDB.
 */
@Repository
public interface VocabProductionHistoryRepository extends MongoRepository<VocabProductionHistory, String> {
    /**
     * Retrieve all writing attempts for a specific session in chronological order.
     */
    List<VocabProductionHistory> findBySessionIdOrderByAttemptIndexAsc(String sessionId);

    /**
     * Retrieve all writing attempts for a user across all sessions.
     */
    List<VocabProductionHistory> findByUserIdOrderByCreatedAtDesc(Long userId);
}
