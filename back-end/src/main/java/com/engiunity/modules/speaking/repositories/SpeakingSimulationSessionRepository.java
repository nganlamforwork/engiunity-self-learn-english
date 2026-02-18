package com.engiunity.modules.speaking.repositories;

import com.engiunity.modules.speaking.entities.SpeakingSimulationSession;
import com.engiunity.modules.speaking.enums.SessionStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * MongoDB repository for SpeakingSimulationSession
 */
@Repository
public interface SpeakingSimulationSessionRepository extends MongoRepository<SpeakingSimulationSession, String> {
    
    /**
     * Find sessions by user ID and overall status
     */
    List<SpeakingSimulationSession> findByUserIdAndJourneyOverallStatus(Long userId, SessionStatus status);
    
    /**
     * Find all sessions for a user (excluding deleted)
     */
    List<SpeakingSimulationSession> findByUserIdAndJourneyOverallStatusNot(Long userId, SessionStatus status);
}
