package com.engiunity.modules.vocab.repositories;

import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.enums.SessionStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for managing VocabMasterySession persistence in MongoDB.
 */
@Repository
public interface VocabMasterySessionRepository extends MongoRepository<VocabMasterySession, String> {
    /**
     * Find all sessions for a user, sorted by creation date.
     */
    List<VocabMasterySession> findByUserIdOrderByCreatedAtDesc(Long userId);

    /**
     * Find sessions by status (e.g., active LEARNING sessions).
     */
    List<VocabMasterySession> findByUserIdAndJourneyOverallStatus(Long userId, SessionStatus status);
}
