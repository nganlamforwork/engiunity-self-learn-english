package com.engiunity.modules.ai.config;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AIConfigRepository extends MongoRepository<AIConfig, String> {
    Optional<AIConfig> findByUserId(String userId);
}
