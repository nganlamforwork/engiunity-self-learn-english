package com.engiunity.modules.ai.repositories;

import com.engiunity.modules.ai.entities.AIUsageHistory;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface AIUsageHistoryRepository extends MongoRepository<AIUsageHistory, String> {

    Page<AIUsageHistory> findByUserId(String userId, Pageable pageable);

    List<AIUsageHistory> findByUserIdAndTimestampBetween(String userId, Instant start, Instant end);
}
