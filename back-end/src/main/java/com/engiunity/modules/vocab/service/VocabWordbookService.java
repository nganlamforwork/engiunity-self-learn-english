package com.engiunity.modules.vocab.service;

import com.engiunity.modules.vocab.dtos.BatchImportResult;
import com.engiunity.modules.vocab.dtos.VocabWordbookSearchRequest;
import com.engiunity.modules.vocab.dtos.VocabWordbookStatsResponse;
import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.entities.VocabWordbook;
import com.engiunity.modules.vocab.repositories.VocabWordbookRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class VocabWordbookService {

    private final VocabWordbookRepository wordbookRepository;
    private final MongoTemplate mongoTemplate;

    /**
     * Synchronizes words from a completed session into the user's wordbook.
     * Prevents duplication based on normalized word string.
     */
    @Transactional
    public void syncSessionWords(VocabMasterySession session) {
        if (session.getContent() == null || session.getContent().getVocabularyList() == null) {
            return;
        }

        Long userId = session.getUserId();
        List<VocabMasterySession.LearningContent.WordEntry> words = session.getContent().getVocabularyList().getWords();

        for (VocabMasterySession.LearningContent.WordEntry entry : words) {
            String wordStr = entry.getWord().toLowerCase().trim();
            Optional<VocabWordbook> existing = wordbookRepository.findByUserIdAndWord(userId, wordStr);

            VocabWordbook wordbook;
            if (existing.isPresent()) {
                wordbook = existing.get();
                // Update top-level fields (latest sync wins)
                wordbook.setTopic(session.getConfig() != null ? session.getConfig().getTopic() : null);
                wordbook.setSubTopic(session.getConfig() != null ? session.getConfig().getSubTopic() : null);
                wordbook.setLevel(session.getConfig() != null ? session.getConfig().getLevel() : null);

                // Add this session as a source if not already present
                boolean sourceExists = wordbook.getSources().stream()
                        .anyMatch(s -> session.getId().equals(s.getReferenceId()));
                if (!sourceExists) {
                    wordbook.getSources().add(VocabWordbook.WordSource.builder()
                            .type("SESSION")
                            .referenceId(session.getId())
                            .addedAt(System.currentTimeMillis())
                            .build());
                }
            } else {
                wordbook = VocabWordbook.builder()
                        .userId(userId)
                        .word(wordStr)
                        .topic(session.getConfig() != null ? session.getConfig().getTopic() : null)
                        .subTopic(session.getConfig() != null ? session.getConfig().getSubTopic() : null)
                        .level(session.getConfig() != null ? session.getConfig().getLevel() : null)
                        .lexicalData(VocabWordbook.LexicalData.builder()
                                .pos(entry.getPos())
                                .transliteration(entry.getTransliteration())
                                .defEn(entry.getDefinitionEn())
                                .defVi(entry.getDefinitionVi())
                                .exampleEn(entry.getExample() != null ? entry.getExample().getEn() : null)
                                .exampleVi(entry.getExample() != null ? entry.getExample().getVi() : null)
                                .build())
                        .sources(new ArrayList<>(List.of(VocabWordbook.WordSource.builder()
                                .type("SESSION")
                                .referenceId(session.getId())
                                .addedAt(System.currentTimeMillis())
                                .build())))
                        .masteryStats(new VocabWordbook.MasteryStats())
                        .build();
            }
            wordbookRepository.save(wordbook);
        }
    }

    /**
     * Retrieves words from the wordbook with support for search and pagination.
     */
    public Page<VocabWordbook> getWordbook(Long userId, String search, Pageable pageable) {
        Query query = new Query().with(pageable);
        List<Criteria> criteriaList = new ArrayList<>();

        criteriaList.add(Criteria.where("userId").is(userId));
        criteriaList.add(Criteria.where("isDeleted").is(false));

        if (search != null && !search.isBlank()) {
            criteriaList.add(Criteria.where("word").regex(search.toLowerCase().trim(), "i"));
        }

        query.addCriteria(new Criteria().andOperator(criteriaList.toArray(new Criteria[0])));

        long total = mongoTemplate.count(query.skip(-1).limit(-1), VocabWordbook.class);
        List<VocabWordbook> words = mongoTemplate.find(query, VocabWordbook.class);

        return new PageImpl<>(words, pageable, total);
    }

    /**
     * Adds a word manually to the wordbook.
     */
    public VocabWordbook addWordManually(Long userId, VocabWordbook word) {
        validateWordEntry(word);
        
        String wordStr = word.getWord().toLowerCase().trim();
        Optional<VocabWordbook> existing = wordbookRepository.findByUserIdAndWord(userId, wordStr);

        if (existing.isPresent()) {
            throw new RuntimeException("Word '" + wordStr + "' already exists in your wordbook");
        }

        word.setUserId(userId);
        word.setWord(wordStr);
        word.setSources(new ArrayList<>(List.of(VocabWordbook.WordSource.builder()
                .type("MANUAL")
                .addedAt(System.currentTimeMillis())
                .build())));
        word.setMasteryStats(new VocabWordbook.MasteryStats());
        
        return wordbookRepository.save(word);
    }

    /**
     * Adds multiple words manually to the wordbook.
     */
    @Transactional
    public BatchImportResult addWordsBatch(Long userId, List<VocabWordbook> words) {
        if (words == null || words.isEmpty()) {
            return BatchImportResult.builder().totalAttempted(0).successCount(0).skippedCount(0).build();
        }
        if (words.size() > 100) {
            throw new RuntimeException("Batch size exceeds limit of 100 words");
        }

        int skippedCount = 0;
        List<VocabWordbook> toSave = new ArrayList<>();
        for (VocabWordbook word : words) {
            validateWordEntry(word);
            String wordStr = word.getWord().toLowerCase().trim();
            
            // Skip if exists in DB
            Optional<VocabWordbook> existing = wordbookRepository.findByUserIdAndWord(userId, wordStr);
            if (existing.isPresent()) {
                log.warn("Skipping duplicate word: {}", wordStr);
                skippedCount++;
                continue;
            }

            word.setUserId(userId);
            word.setWord(wordStr);
            word.setSources(new ArrayList<>(List.of(VocabWordbook.WordSource.builder()
                    .type("MANUAL")
                    .addedAt(System.currentTimeMillis())
                    .build())));
            word.setMasteryStats(new VocabWordbook.MasteryStats());
            toSave.add(word);
        }

        if (!toSave.isEmpty()) {
            wordbookRepository.saveAll(toSave);
        }

        return BatchImportResult.builder()
                .totalAttempted(words.size())
                .successCount(toSave.size())
                .skippedCount(skippedCount)
                .build();
    }

    private void validateWordEntry(VocabWordbook word) {
        if (word.getWord() == null || word.getWord().isBlank()) {
            throw new RuntimeException("Word content is required");
        }
        if (word.getLexicalData() == null) {
            throw new RuntimeException("Lexical data is required for '" + word.getWord() + "'");
        }

        VocabWordbook.LexicalData lex = word.getLexicalData();
        if (lex.getPos() == null || lex.getPos().isBlank()) 
            throw new RuntimeException("Part of speech is required for '" + word.getWord() + "'");
        if (lex.getDefEn() == null || lex.getDefEn().isBlank()) 
            throw new RuntimeException("English definition is required for '" + word.getWord() + "'");
        if (lex.getDefVi() == null || lex.getDefVi().isBlank()) 
            throw new RuntimeException("Vietnamese definition is required for '" + word.getWord() + "'");
    }

    /**
     * Marks a word as reviewed, incrementing count and logging timestamp.
     */
    public VocabWordbook markAsReviewed(String wordId, Long userId) {
        VocabWordbook word = wordbookRepository.findById(wordId)
                .orElseThrow(() -> new RuntimeException("Word not found"));

        if (!word.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        VocabWordbook.MasteryStats stats = word.getMasteryStats();
        if (stats == null) {
            stats = new VocabWordbook.MasteryStats();
        }

        long now = System.currentTimeMillis();
        stats.setReviewCount(stats.getReviewCount() + 1);
        stats.setLastReviewedAt(now);
        
        if (stats.getReviewHistory() == null) {
            stats.setReviewHistory(new ArrayList<>());
        }
        stats.getReviewHistory().add(now);
        
        word.setMasteryStats(stats);
        return wordbookRepository.save(word);
    }

    /**
     * Soft deletes a word from the wordbook.
     */
    public void deleteWord(String wordId, Long userId) {
        VocabWordbook word = wordbookRepository.findById(wordId)
                .orElseThrow(() -> new RuntimeException("Word not found"));

        if (!word.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        word.setDeleted(true);
        word.setDeletedAt(System.currentTimeMillis());
        wordbookRepository.save(word);
    }

    public VocabWordbook getWordById(String wordId, Long userId) {
        VocabWordbook word = wordbookRepository.findById(wordId)
                .orElseThrow(() -> new RuntimeException("Word not found"));

        if (!word.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        return word;
    }

    /**
     * Updates an existing word in the wordbook.
     */
    @Transactional
    public VocabWordbook updateWord(String wordId, VocabWordbook updatedWord, Long userId) {
        VocabWordbook existing = wordbookRepository.findById(wordId)
                .orElseThrow(() -> new RuntimeException("Word not found"));

        if (!existing.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        // Only allow updating lexical data and word string
        if (updatedWord.getWord() != null) {
            existing.setWord(updatedWord.getWord().toLowerCase().trim());
        }

        if (updatedWord.getLexicalData() != null) {
            VocabWordbook.LexicalData existingLex = existing.getLexicalData();
            VocabWordbook.LexicalData updatedLex = updatedWord.getLexicalData();
            
            if (updatedLex.getPos() != null) existingLex.setPos(updatedLex.getPos());
            if (updatedLex.getTransliteration() != null) existingLex.setTransliteration(updatedLex.getTransliteration());
            if (updatedLex.getDefEn() != null) existingLex.setDefEn(updatedLex.getDefEn());
            if (updatedLex.getDefVi() != null) existingLex.setDefVi(updatedLex.getDefVi());
            if (updatedLex.getExampleEn() != null) existingLex.setExampleEn(updatedLex.getExampleEn());
            if (updatedLex.getExampleVi() != null) existingLex.setExampleVi(updatedLex.getExampleVi());
        }

        if (updatedWord.getTopic() != null) existing.setTopic(updatedWord.getTopic());
        if (updatedWord.getSubTopic() != null) existing.setSubTopic(updatedWord.getSubTopic());
        if (updatedWord.getLevel() != null) existing.setLevel(updatedWord.getLevel());

        existing.setUpdatedAt(System.currentTimeMillis());
        return wordbookRepository.save(existing);
    }

    /**
     * Advanced search for wordbook entries with complex filtering.
     */
    public Page<VocabWordbook> searchWordbook(Long userId, VocabWordbookSearchRequest request) {
        Sort sort = Sort.by(request.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC, request.getSortBy());
        Pageable pageable = PageRequest.of(request.getPage(), request.getSize(), sort);
        
        Query query = new Query().with(pageable);
        List<Criteria> criteriaList = new ArrayList<>();

        criteriaList.add(Criteria.where("userId").is(userId));
        criteriaList.add(Criteria.where("isDeleted").is(false));

        // Core word filters
        if (request.getWord() != null && !request.getWord().isBlank()) {
            criteriaList.add(Criteria.where("word").regex(request.getWord().toLowerCase().trim(), "i"));
        }
        if (request.getPos() != null && !request.getPos().isBlank()) {
            criteriaList.add(Criteria.where("lexicalData.pos").is(request.getPos()));
        }

        // Source metadata filters (Topic, Level) - Now root fields
        if (request.getTopic() != null && !request.getTopic().isBlank()) {
            criteriaList.add(Criteria.where("topic").is(request.getTopic()));
        }
        if (request.getSubTopic() != null && !request.getSubTopic().isBlank()) {
            criteriaList.add(Criteria.where("subTopic").is(request.getSubTopic()));
        }
        if (request.getLevel() != null && !request.getLevel().isBlank()) {
            criteriaList.add(Criteria.where("level").is(request.getLevel()));
        }

        // Mastery stats filters
        if (request.getReviewCountMin() != null || request.getReviewCountMax() != null) {
            Criteria reviewCriteria = Criteria.where("masteryStats.reviewCount");
            if (request.getReviewCountMin() != null) reviewCriteria.gte(request.getReviewCountMin());
            if (request.getReviewCountMax() != null) reviewCriteria.lte(request.getReviewCountMax());
            criteriaList.add(reviewCriteria);
        }

        if (request.getLastReviewedStart() != null || request.getLastReviewedEnd() != null) {
            Criteria dateCriteria = Criteria.where("masteryStats.lastReviewedAt");
            if (request.getLastReviewedStart() != null) dateCriteria.gte(request.getLastReviewedStart());
            if (request.getLastReviewedEnd() != null) dateCriteria.lte(request.getLastReviewedEnd());
            criteriaList.add(dateCriteria);
        }

        // Addition date filters (createdAt)
        if (request.getAddedStart() != null || request.getAddedEnd() != null) {
            Criteria addedCriteria = Criteria.where("createdAt");
            if (request.getAddedStart() != null) addedCriteria.gte(request.getAddedStart());
            if (request.getAddedEnd() != null) addedCriteria.lte(request.getAddedEnd());
            criteriaList.add(addedCriteria);
        }

        query.addCriteria(new Criteria().andOperator(criteriaList.toArray(new Criteria[0])));

        long total = mongoTemplate.count(query.skip(-1).limit(-1), VocabWordbook.class);
        List<VocabWordbook> words = mongoTemplate.find(query, VocabWordbook.class);

        return new PageImpl<>(words, pageable, total);
    }

    /**
     * Retrieves global statistics for the user's wordbook.
     */
    public VocabWordbookStatsResponse getWordbookStats(Long userId) {
        long total = mongoTemplate.count(
                new Query(Criteria.where("userId").is(userId).and("isDeleted").is(false)),
                VocabWordbook.class
        );

        long mastered = mongoTemplate.count(
                new Query(Criteria.where("userId").is(userId).and("isDeleted").is(false)
                        .and("masteryStats.reviewCount").gt(0)),
                VocabWordbook.class
        );

        long unmastered = mongoTemplate.count(
                new Query(Criteria.where("userId").is(userId).and("isDeleted").is(false)
                        .and("masteryStats.reviewCount").is(0)),
                VocabWordbook.class
        );

        return VocabWordbookStatsResponse.builder()
                .total(total)
                .mastered(mastered)
                .unmastered(unmastered)
                .build();
    }
}
