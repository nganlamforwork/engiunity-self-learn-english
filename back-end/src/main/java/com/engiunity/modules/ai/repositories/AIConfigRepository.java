package com.engiunity.modules.ai.repositories;

import com.engiunity.modules.ai.entities.AIConfig;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AIConfigRepository extends MongoRepository<AIConfig, String> {
    Optional<AIConfig> findByUserId(String userId);
}
