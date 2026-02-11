package com.engiunity.modules.vocab.repositories;

import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.enums.SessionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for managing VocabMasterySession persistence in MongoDB.
 */
@Repository
public interface VocabMasterySessionRepository extends MongoRepository<VocabMasterySession, String> {
    /**
     * Find all sessions for a user, sorted by creation date (paginated).
     */
    Page<VocabMasterySession> findByUserId(Long userId, Pageable pageable);

    /**
     * Find sessions by status (e.g., active LEARNING sessions, paginated).
     */
    Page<VocabMasterySession> findByUserIdAndJourneyOverallStatus(Long userId, SessionStatus status, Pageable pageable);

    /**
     * Find active sessions (unpaginated list for quick retrieval).
     */
    List<VocabMasterySession> findByUserIdAndJourneyOverallStatus(Long userId, SessionStatus status);

    /**
     * Find sessions by status and topic (paginated).
     */
    Page<VocabMasterySession> findByUserIdAndJourneyOverallStatusAndConfigTopic(Long userId, SessionStatus status, String topic, Pageable pageable);

    /**
     * Find sessions by topic (paginated).
     */
    Page<VocabMasterySession> findByUserIdAndConfigTopic(Long userId, String topic, Pageable pageable);
}
