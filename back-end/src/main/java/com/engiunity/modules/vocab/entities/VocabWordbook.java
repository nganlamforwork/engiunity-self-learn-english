package com.engiunity.modules.vocab.entities;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

/**
 * The user's personal vocabulary database ("Wordbook").
 * Words are synced here after completing a CAM session.
 * This serves as the foundation for Spaced Repetition (SRS) features.
 */
@Data
@Document(collection = "vocab_wordbook")
@Builder
@NoArgsConstructor
@AllArgsConstructor
@CompoundIndex(name = "user_normalized_word", def = "{'userId': 1, 'normalized': 1}", unique = true)
public class VocabWordbook {

    @Id
    private String id;

    private Long userId;

    private String word;

    /**
     * Normalized version of the word (lowercase, trimmed) for unique indexing.
     */
    private String normalized;

    private LexicalData lexicalData;

    /**
     * Track where this word was learned from (Session, Manual entry, etc.)
     */
    @Builder.Default
    private List<WordSource> sources = new ArrayList<>();

    /**
     * Statistics for Spaced Repetition (SRS) algorithms.
     */
    @Builder.Default
    private MasteryStats masteryStats = new MasteryStats();

    @Builder.Default
    private boolean isDeleted = false;
    private Long deletedAt;

    @CreatedDate
    private Long createdAt;

    @LastModifiedDate
    private Long updatedAt;

    /**
     * Core dictionary data for the word.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LexicalData {
        private String pos;
        private String transliteration;
        private String defEn;
        private String defVi;
        private String exampleEn;
        private String exampleVi;
    }

    /**
     * Metadata about the origin of this word in the user's wordbook.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WordSource {
        private String type; // "SESSION" | "MANUAL" | "UPLOAD"
        private String referenceId; // Session ID if from session
        private String topic;
        private String subTopic;
        private String level;
        private Long addedAt;
    }

    /**
     * Simplified review stats for tracking progress.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MasteryStats {
        @Builder.Default
        private int reviewCount = 0;
        private Long lastReviewedAt;

        @Builder.Default
        private List<Long> reviewHistory = new ArrayList<>();
    }
}
