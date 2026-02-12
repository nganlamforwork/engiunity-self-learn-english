package com.engiunity.modules.vocab.service;

import com.engiunity.modules.vocab.dtos.CreateSessionRequest;
import com.engiunity.modules.vocab.dtos.VocabSessionFilter;
import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.entities.VocabProductionHistory;
import com.engiunity.modules.vocab.entities.VocabWordbook;
import com.engiunity.modules.vocab.enums.PhaseStatus;
import com.engiunity.modules.vocab.enums.SessionPhase;
import com.engiunity.modules.vocab.enums.SessionStatus;
import com.engiunity.modules.vocab.enums.VocabSourceTag;
import com.engiunity.modules.vocab.repositories.VocabMasterySessionRepository;
import com.engiunity.modules.vocab.repositories.VocabProductionHistoryRepository;
import com.engiunity.modules.vocab.repositories.VocabWordbookRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Orchestrator service for the Vocabulary Mastery module.
 * Manages session lifecycle transitions (Discovery -> Contextualization -> Production),
 * persists learning progress, and synchronizes results with the user's wordbook.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VocabMasteryService {

    private final VocabMasterySessionRepository sessionRepository;
    private final VocabProductionHistoryRepository productionHistoryRepository;
    private final VocabWordbookRepository wordbookRepository;
    private final VocabAIService vocabAIService;
    private final MongoTemplate mongoTemplate;

    /**
     * Initializes a new vocabulary mastery session and triggers initial AI generation if requested.
     */
    public VocabMasterySession createSession(Long userId, CreateSessionRequest request) {
        VocabMasterySession session = VocabMasterySession.builder()
                .userId(userId)
                .config(VocabMasterySession.SessionConfig.builder()
                        .topic(request.getTopic())
                        .subTopic(request.getSubTopic())
                        .level(request.getLevel())
                        .sourceTag(request.getSourceTag())
                        .wordCount(request.getWordCount())
                        .build())
                .journey(VocabMasterySession.LearningJourney.builder()
                        .currentPhase(SessionPhase.DISCOVERY)
                        .overallStatus(SessionStatus.NEW)
                        .phaseStates(VocabMasterySession.LearningJourney.PhaseStates.builder()
                                .discovery(VocabMasterySession.LearningJourney.PhaseState.builder()
                                        .status(PhaseStatus.IN_PROGRESS)
                                        .updatedAt(System.currentTimeMillis())
                                        .build())
                                .contextualization(VocabMasterySession.LearningJourney.PhaseState.builder()
                                        .status(PhaseStatus.NOT_STARTED)
                                        .build())
                                .production(VocabMasterySession.LearningJourney.PhaseState.builder()
                                        .status(PhaseStatus.NOT_STARTED)
                                        .build())
                                .build())
                        .build())
                .content(VocabMasterySession.LearningContent.builder()
                        .vocabularyList(VocabMasterySession.LearningContent.VocabularyList.builder()
                                .words(new ArrayList<>())
                                .build())
                        .build())
                .createdAt(System.currentTimeMillis())
                .updatedAt(System.currentTimeMillis())
                .build();

        if (request.getSourceTag() == VocabSourceTag.VOCAB_AUTO_GEN) {
            // Determine exclusion list based on mode (Default: STRICT)
            List<String> excludedWords = new ArrayList<>();
            String mode = request.getMode() != null ? request.getMode() : "STRICT";

            if ("STRICT".equalsIgnoreCase(mode)) {
                // Fetch all words from existing sessions with same topic
                Query query = new Query();
                query.addCriteria(Criteria.where("userId").is(userId));
                query.addCriteria(Criteria.where("config.topic").is(request.getTopic()));
                
                // Projection to fetch only words is ideal, but for simplicity/safety with nested structures,
                // we'll fetch necessary fields.
                query.fields().include("content.vocabularyList.words.word");

                List<VocabMasterySession> existingSessions = mongoTemplate.find(query, VocabMasterySession.class);
                
                for (VocabMasterySession s : existingSessions) {
                    if (s.getContent() != null && s.getContent().getVocabularyList() != null 
                            && s.getContent().getVocabularyList().getWords() != null) {
                        for (VocabMasterySession.LearningContent.WordEntry word : s.getContent().getVocabularyList().getWords()) {
                            excludedWords.add(word.getWord());
                        }
                    }
                }
            }

            // Generate words via AI
            List<VocabMasterySession.LearningContent.WordEntry> words = vocabAIService.generateVocabulary(
                    userId.toString(), 
                    request.getTopic(), 
                    request.getSubTopic(), 
                    request.getLevel(), 
                    request.getWordCount(), 
                    excludedWords); 
            
            words.forEach(this::normalizeWordEntry);
            session.getContent().getVocabularyList().setWords(words);
        }

        return sessionRepository.save(session);
    }

    /**
     * Regenerates the vocabulary list for an existing session.
     * Counts as 1 action toward the "Rule of 3" limit.
     */
    public VocabMasterySession regenerateVocabulary(String sessionId, Long userId) {
        VocabMasterySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        VocabMasterySession.LearningJourney.PhaseState discovery = session.getJourney().getPhaseStates().getDiscovery();
        
        if (discovery.getEditCount() >= 3) {
            throw new RuntimeException("Maximum edits reached for this session");
        }

        if (session.getContent().getVocabularyList().isLocked()) {
            throw new RuntimeException("Vocabulary list is locked");
        }

        // Generate new words via AI
        List<VocabMasterySession.LearningContent.WordEntry> words = vocabAIService.generateVocabulary(
                userId.toString(), 
                session.getConfig().getTopic(), 
                session.getConfig().getSubTopic(), 
                session.getConfig().getLevel(), 
                session.getConfig().getWordCount(), 
                new ArrayList<>()); // Potentially pass previous words here to avoid repeats

        words.forEach(this::normalizeWordEntry);
        session.getContent().getVocabularyList().setWords(words);
        discovery.setEditCount(discovery.getEditCount() + 1);
        discovery.setUpdatedAt(System.currentTimeMillis());
        session.setUpdatedAt(System.currentTimeMillis());

        return sessionRepository.save(session);
    }

    /**
     * Updates the vocabulary list with manually edited entries.
     * Counts as 1 action toward the "Rule of 3" limit.
     */
    public VocabMasterySession updateVocabularyList(String sessionId, Long userId, List<VocabMasterySession.LearningContent.WordEntry> words) {
        VocabMasterySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        VocabMasterySession.LearningJourney.PhaseState discovery = session.getJourney().getPhaseStates().getDiscovery();

        if (discovery.getEditCount() >= 3) {
            throw new RuntimeException("Maximum edits reached for this session");
        }

        if (session.getContent().getVocabularyList().isLocked()) {
            throw new RuntimeException("Vocabulary list is locked");
        }

        session.getContent().getVocabularyList().setWords(words);
        discovery.setEditCount(discovery.getEditCount() + 1);
        discovery.setUpdatedAt(System.currentTimeMillis());
        session.setUpdatedAt(System.currentTimeMillis());

        return sessionRepository.save(session);
    }

    /**
     * Explicitly locks the vocabulary list for the session.
     */
    public VocabMasterySession confirmVocabularyList(String sessionId, Long userId) {
        VocabMasterySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        VocabMasterySession.LearningJourney.PhaseState discovery = session.getJourney().getPhaseStates().getDiscovery();
        session.getContent().getVocabularyList().setLocked(true);
        discovery.setStatus(PhaseStatus.COMPLETED);
        discovery.setUpdatedAt(System.currentTimeMillis());
        session.setUpdatedAt(System.currentTimeMillis());

        return sessionRepository.save(session);
    }

    /**
     * Finalizes the Discovery phase (locks vocabulary) and transitions to the Contextualization phase.
     * Generates the first AI contextual narrative during transition.
     */
    public VocabMasterySession transitionToContextualization(String sessionId, Long userId) {
        VocabMasterySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        // Lock vocab list and update phase status
        session.getContent().getVocabularyList().setLocked(true);
        session.getJourney().getPhaseStates().getDiscovery().setStatus(PhaseStatus.COMPLETED);
        session.getJourney().getPhaseStates().getDiscovery().setUpdatedAt(System.currentTimeMillis());

        // Prepare Contextualization (Start as NEW, not IN_PROGRESS)
        session.getJourney().setCurrentPhase(SessionPhase.CONTEXTUALIZATION);
        if (session.getJourney().getPhaseStates().getContextualization() == null) {
            session.getJourney().getPhaseStates().setContextualization(new VocabMasterySession.LearningJourney.PhaseState());
        }
        session.getJourney().getPhaseStates().getContextualization().setStatus(PhaseStatus.NEW);
        session.getJourney().getPhaseStates().getContextualization().setUpdatedAt(System.currentTimeMillis());
        
        session.getJourney().setOverallStatus(SessionStatus.LEARNING);
        session.setUpdatedAt(System.currentTimeMillis());

        return sessionRepository.save(session);
    }

    /**
     * Explicitly regenerates the contextual narrative for a session.
     */
    public VocabMasterySession regenerateNarrative(String sessionId, Long userId) {
        VocabMasterySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        List<String> words = session.getContent().getVocabularyList().getWords().stream()
                .map(VocabMasterySession.LearningContent.WordEntry::getWord)
                .collect(Collectors.toList());

        VocabMasterySession.LearningContent.ContextualNarrative narrative = vocabAIService.generateNarrative(
                userId.toString(),
                session.getConfig().getTopic(),
                session.getConfig().getSubTopic(),
                session.getConfig().getLevel(),
                words);

        session.getContent().getContextualNarratives().add(narrative);
        session.getJourney().getPhaseStates().getContextualization().setUpdatedAt(System.currentTimeMillis());
        session.setUpdatedAt(System.currentTimeMillis());

        return sessionRepository.save(session);
    }

    /**
     * Finalizes the Contextualization phase and transitions to the Production (Active Usage) phase.
     */
    public VocabMasterySession transitionToProduction(String sessionId, Long userId) {
        VocabMasterySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        session.getJourney().getPhaseStates().getContextualization().setStatus(PhaseStatus.COMPLETED);
        session.getJourney().getPhaseStates().getContextualization().setUpdatedAt(System.currentTimeMillis());

        session.getJourney().setCurrentPhase(SessionPhase.PRODUCTION);
        if (session.getJourney().getPhaseStates().getProduction() == null) {
            session.getJourney().getPhaseStates().setProduction(new VocabMasterySession.LearningJourney.PhaseState());
        }
        session.getJourney().getPhaseStates().getProduction().setStatus(PhaseStatus.IN_PROGRESS);
        session.getJourney().getPhaseStates().getProduction().setUpdatedAt(System.currentTimeMillis());

        session.setUpdatedAt(System.currentTimeMillis());
        return sessionRepository.save(session);
    }

    /**
     * Processes a user writing attempt, evaluates it via AI, and stores feedback in history.
     */
    public VocabProductionHistory submitProduction(String sessionId, Long userId, String userParagraph) {
        VocabMasterySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        List<String> words = session.getContent().getVocabularyList().getWords().stream()
                .map(VocabMasterySession.LearningContent.WordEntry::getWord)
                .toList();

        // 1. Evaluate via AI
        VocabProductionHistory.AIEvaluation evaluation = vocabAIService.evaluateWriting(
                userId.toString(),
                userParagraph,
                words,
                session.getConfig().getLevel());

        // 2. Save history
        List<VocabProductionHistory> previousAttempts = productionHistoryRepository.findBySessionIdOrderByAttemptIndexAsc(sessionId);
        int nextIndex = previousAttempts.size() + 1;

        VocabProductionHistory history = VocabProductionHistory.builder()
                .sessionId(sessionId)
                .userId(userId)
                .userParagraph(userParagraph)
                .aiEvaluation(evaluation)
                .attemptIndex(nextIndex)
                .createdAt(System.currentTimeMillis())
                .build();

        return productionHistoryRepository.save(history);
    }

    /**
     * Finalizes the session, marks it as completed, and synchronizes vocabulary to the user's wordbook.
     */
    @Transactional
    public VocabMasterySession completeSession(String sessionId, Long userId) {
        VocabMasterySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        session.getJourney().getPhaseStates().getProduction().setStatus(PhaseStatus.COMPLETED);
        session.getJourney().getPhaseStates().getProduction().setUpdatedAt(System.currentTimeMillis());
        session.getJourney().setOverallStatus(SessionStatus.COMPLETED);

        // Sync words to wordbook
        for (VocabMasterySession.LearningContent.WordEntry entry : session.getContent().getVocabularyList().getWords()) {
            upsertWord(userId, session.getId(), entry);
        }

        session.getSyncStatus().setSyncedToWordbook(true);
        session.getSyncStatus().setSyncedAt(System.currentTimeMillis());
        session.setUpdatedAt(System.currentTimeMillis());

        return sessionRepository.save(session);
    }

    /**
     * Retrieves the most recent active session (NEW or LEARNING) for a user.
     */
    public VocabMasterySession getLastActiveSession(Long userId) {
        return sessionRepository.findByUserIdAndJourneyOverallStatus(userId, SessionStatus.LEARNING).stream()
                .findFirst()
                .or(() -> sessionRepository.findByUserIdAndJourneyOverallStatus(userId, SessionStatus.NEW).stream().findFirst())
                .orElse(null);
    }

    /**
     * Retrieves sessions for a specific user with support for pagination and complex filtering.
     * Uses dynamic Query building with Criteria.
     * 
     * @param userId user ID context.
     * @param filter advanced filter criteria.
     * @param pageable pagination parameters.
     * @return Page of VocabMasterySession.
     */
    public Page<VocabMasterySession> getSessions(Long userId, VocabSessionFilter filter, Pageable pageable) {
        Query query = new Query().with(pageable);
        List<Criteria> criteriaList = new ArrayList<>();

        // Mandatory ownership check
        criteriaList.add(Criteria.where("userId").is(userId));

        if (filter != null) {
            if (filter.getStatus() != null) {
                criteriaList.add(Criteria.where("journey.overallStatus").is(filter.getStatus()));
            }
            if (filter.getPhase() != null) {
                criteriaList.add(Criteria.where("journey.currentPhase").is(filter.getPhase()));
            }
            if (filter.getTopic() != null && !filter.getTopic().isBlank()) {
                criteriaList.add(Criteria.where("config.topic").is(filter.getTopic()));
            }
            if (filter.getLevel() != null && !filter.getLevel().isBlank()) {
                criteriaList.add(Criteria.where("config.level").is(filter.getLevel()));
            }
            if (filter.getSourceTag() != null) {
                criteriaList.add(Criteria.where("config.sourceTag").is(filter.getSourceTag()));
            }
            
            // Date Range
            if (filter.getCreatedFrom() != null && filter.getCreatedTo() != null) {
                criteriaList.add(Criteria.where("createdAt").gte(filter.getCreatedFrom()).lte(filter.getCreatedTo()));
            } else if (filter.getCreatedFrom() != null) {
                criteriaList.add(Criteria.where("createdAt").gte(filter.getCreatedFrom()));
            } else if (filter.getCreatedTo() != null) {
                criteriaList.add(Criteria.where("createdAt").lte(filter.getCreatedTo()));
            }

            // Word Count Range
            if (filter.getMinWordCount() != null && filter.getMaxWordCount() != null) {
                criteriaList.add(Criteria.where("config.wordCount").gte(filter.getMinWordCount()).lte(filter.getMaxWordCount()));
            } else if (filter.getMinWordCount() != null) {
                criteriaList.add(Criteria.where("config.wordCount").gte(filter.getMinWordCount()));
            } else if (filter.getMaxWordCount() != null) {
                criteriaList.add(Criteria.where("config.wordCount").lte(filter.getMaxWordCount()));
            }
        }

        query.addCriteria(new Criteria().andOperator(criteriaList.toArray(new Criteria[0])));

        long total = mongoTemplate.count(query.skip(-1).limit(-1), VocabMasterySession.class);
        List<VocabMasterySession> sessions = mongoTemplate.find(query, VocabMasterySession.class);

        return new PageImpl<>(sessions, pageable, total);
    }

    /**
     * Retrieves a specific session by ID with an ownership check.
     */
    public VocabMasterySession getSessionById(String sessionId, Long userId) {
        VocabMasterySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized access to session");
        }
        return session;
    }

    /**
     * Optimized fetch for Phase 1: Discovery.
     * Only returns config, journey, and vocabulary words.
     */
    public VocabMasterySession getDiscoveryData(String sessionId, Long userId) {
        Query query = new Query(Criteria.where("id").is(sessionId).and("userId").is(userId));
        query.fields()
                .include("id", "userId", "config", "journey", "createdAt", "updatedAt")
                .include("content.vocabularyList");
        
        VocabMasterySession session = mongoTemplate.findOne(query, VocabMasterySession.class);
        if (session == null) throw new RuntimeException("Session not found or unauthorized");
        return session;
    }

    /**
     * Optimized fetch for Phase 2: Contextualization.
     * Returns config, journey, vocabulary, and narratives.
     */
    public VocabMasterySession getContextualizationData(String sessionId, Long userId) {
        Query query = new Query(Criteria.where("id").is(sessionId).and("userId").is(userId));
        query.fields()
                .include("id", "userId", "config", "journey", "createdAt", "updatedAt")
                .include("content.vocabularyList")
                .include("content.contextualNarratives");
        
        VocabMasterySession session = mongoTemplate.findOne(query, VocabMasterySession.class);
        if (session == null) throw new RuntimeException("Session not found or unauthorized");
        return session;
    }

    /**
     * Optimized fetch for Phase 3: Production.
     * Returns config, journey, and vocabulary. Excludes narratives.
     */
    public VocabMasterySession getProductionData(String sessionId, Long userId) {
        Query query = new Query(Criteria.where("id").is(sessionId).and("userId").is(userId));
        query.fields()
                .include("id", "userId", "config", "journey", "createdAt", "updatedAt")
                .include("content.vocabularyList");
        
        VocabMasterySession session = mongoTemplate.findOne(query, VocabMasterySession.class);
        if (session == null) throw new RuntimeException("Session not found or unauthorized");
        return session;
    }

    /**
     * Fetch production history for a session.
     */
    public List<VocabProductionHistory> getProductionHistory(String sessionId, Long userId) {
        // Verification of session ownership before fetching history
        getSessionById(sessionId, userId);
        return productionHistoryRepository.findBySessionIdOrderByAttemptIndexAsc(sessionId);
    }

    /**
     * Helper to insert or update a word in the wordbook.
     */
    private void upsertWord(Long userId, String sessionId, VocabMasterySession.LearningContent.WordEntry entry) {
        String normalized = entry.getWord().toLowerCase().trim();
        VocabWordbook word = wordbookRepository.findByUserIdAndNormalized(userId, normalized)
                .orElse(VocabWordbook.builder()
                        .userId(userId)
                        .word(entry.getWord())
                        .normalized(normalized)
                        .lexicalData(VocabWordbook.LexicalData.builder()
                                .pos(entry.getPos())
                                .transliteration(entry.getTransliteration())
                                .defEn(entry.getDefinition().getEn())
                                .defVi(entry.getDefinition().getVi())
                                .build())
                        .createdAt(System.currentTimeMillis())
                        .build());

        word.getSources().add(VocabWordbook.WordSource.builder()
                .type("SESSION")
                .referenceId(sessionId)
                .addedAt(System.currentTimeMillis())
                .build());

        word.setUpdatedAt(System.currentTimeMillis());
        wordbookRepository.save(word);
    }

    /**
     * Normalizes a word entry by lowercasing word and part of speech.
     */
    private void normalizeWordEntry(VocabMasterySession.LearningContent.WordEntry entry) {
        if (entry.getWord() != null) {
            entry.setWord(entry.getWord().toLowerCase().trim());
        }
        if (entry.getPos() != null) {
            entry.setPos(entry.getPos().toLowerCase().trim());
        }
    }
}
