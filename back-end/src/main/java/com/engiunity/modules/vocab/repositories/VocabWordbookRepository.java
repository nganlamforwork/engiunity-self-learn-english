package com.engiunity.modules.vocab.repositories;

import com.engiunity.modules.vocab.entities.VocabWordbook;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository for managing the user's personal VocabWordbook in MongoDB.
 */
@Repository
public interface VocabWordbookRepository extends MongoRepository<VocabWordbook, String> {
    /**
     * Find a specific word in a user's wordbook using the normalized (lowercase/trimmed) version.
     */
    Optional<VocabWordbook> findByUserIdAndNormalized(Long userId, String normalized);
}
