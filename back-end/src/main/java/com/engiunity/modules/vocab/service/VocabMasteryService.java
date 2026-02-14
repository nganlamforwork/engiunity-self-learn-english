package com.engiunity.modules.vocab.service;

import com.engiunity.modules.vocab.dtos.CreateSessionRequest;
import com.engiunity.modules.vocab.dtos.VocabSessionFilter;
import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.entities.VocabProductionHistory;
import com.engiunity.modules.vocab.entities.VocabWordbook;
import com.engiunity.modules.vocab.enums.*;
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
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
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
    private final VocabWordbookService wordbookService;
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

            // Generate a temporary ID if we're creating a new session to track AI usage
            String preGeneratedId = UUID.randomUUID().toString();
            session.setId(preGeneratedId);

            // Generate words via AI
            List<VocabMasterySession.LearningContent.WordEntry> words = vocabAIService.generateVocabulary(
                    userId.toString(), 
                    request.getTopic(), 
                    request.getSubTopic(), 
                    request.getLevel(), 
                    request.getWordCount(), 
                    excludedWords,
                    preGeneratedId); 
            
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
                new ArrayList<>(), // Potentially pass previous words here to avoid repeats
                sessionId);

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

        List<VocabMasterySession.LearningContent.ContextualNarrative> narratives = session.getContent().getContextualNarratives();
        if (narratives.size() >= 5) {
            throw new RuntimeException("Maximum 5 narratives allowed per session");
        }

        List<String> words = session.getContent().getVocabularyList().getWords().stream()
                .map(VocabMasterySession.LearningContent.WordEntry::getWord)
                .collect(Collectors.toList());

        VocabMasterySession.LearningContent.ContextualNarrative narrative = vocabAIService.generateNarrative(
                userId.toString(),
                session.getConfig().getTopic(),
                session.getConfig().getSubTopic(),
                session.getConfig().getLevel(),
                words,
                sessionId);

        // Fallback: Ensure all keywords are wrapped in ** for FE highlighting
        narrative.setTextEn(ensureKeywordsFormatted(narrative.getTextEn(), words));
        narrative.setTextMixedVi(ensureKeywordsFormatted(narrative.getTextMixedVi(), words));

        narrative.setVersionId(UUID.randomUUID().toString());
        narrative.setCreatedAt(System.currentTimeMillis());

        narratives.add(narrative);

        // Sort by creation time to ensure chronological order
        narratives.sort(Comparator.comparing(VocabMasterySession.LearningContent.ContextualNarrative::getCreatedAt));

        // Enforce limit of 5 latest versions
        if (narratives.size() > 5) {
            List<VocabMasterySession.LearningContent.ContextualNarrative> latestVersions = narratives.subList(narratives.size() - 5, narratives.size());
            session.getContent().setContextualNarratives(new ArrayList<>(latestVersions));
        }

        session.getJourney().getPhaseStates().getContextualization().setStatus(PhaseStatus.IN_PROGRESS);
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
     * Transitions an existing DRAFT to COMPLETED if it exists, otherwise creates a new COMPLETED record.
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
                session.getConfig().getLevel(),
                sessionId);

        // 2. Find existing DRAFT or create new
        Query draftQuery = new Query(Criteria.where("sessionId").is(sessionId)
                .and("userId").is(userId)
                .and("status").is(ProductionStatus.DRAFT));
        VocabProductionHistory history = mongoTemplate.findOne(draftQuery, VocabProductionHistory.class);

        if (history == null) {
            history = VocabProductionHistory.builder()
                    .sessionId(sessionId)
                    .userId(userId)
                    .createdAt(System.currentTimeMillis())
                    .build();
        }

        List<VocabProductionHistory> previousAttempts = productionHistoryRepository.findBySessionIdOrderByAttemptIndexAsc(sessionId);
        // Only increment index if it's not already set (e.g. if we somehow had an index on draft, but usually drafts don't have one)
        if (history.getAttemptIndex() == 0) {
            // Find max index instead of list size to be safe
            int maxIndex = previousAttempts.stream()
                    .mapToInt(VocabProductionHistory::getAttemptIndex)
                    .max()
                    .orElse(0);
            history.setAttemptIndex(maxIndex + 1);
        }

        history.setUserParagraph(userParagraph);
        history.setAiEvaluation(evaluation);
        history.setStatus(ProductionStatus.COMPLETED);

        return productionHistoryRepository.save(history);
    }

    /**
     * Saves a draft of the user's paragraph during the Production phase.
     * Upserts a history record with status DRAFT.
     */
    public VocabProductionHistory saveProductionDraft(String sessionId, Long userId, String draft) {
        VocabMasterySession session = getSessionById(sessionId, userId);

        if (session.getJourney().getCurrentPhase() != SessionPhase.PRODUCTION) {
            throw new RuntimeException("Draft can only be saved during the Production phase");
        }

        Query draftQuery = new Query(Criteria.where("sessionId").is(sessionId)
                .and("userId").is(userId)
                .and("status").is(ProductionStatus.DRAFT));
        VocabProductionHistory history = mongoTemplate.findOne(draftQuery, VocabProductionHistory.class);

        if (history == null) {
            history = VocabProductionHistory.builder()
                    .sessionId(sessionId)
                    .userId(userId)
                    .status(ProductionStatus.DRAFT)
                    .createdAt(System.currentTimeMillis())
                    .build();
        }

        history.setUserParagraph(draft);
        return productionHistoryRepository.save(history);
    }

    /**
     * Finalizes the session and marks it as completed.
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


        session.setUpdatedAt(System.currentTimeMillis());

        return sessionRepository.save(session);
    }

    /**
     * Manually synchronizes words from a session to the Wordbook.
     * Only allowed if Discovery Phase is locked.
     */
    @Transactional
    public VocabMasterySession syncToWordbook(String sessionId, Long userId) {
        VocabMasterySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        // Check if Discovery Phase is locked
        if (!session.getContent().getVocabularyList().isLocked()) {
            throw new RuntimeException("Wait until Discovery Phase is locked before syncing to Wordbook");
        }

        // Perform the sync
        wordbookService.syncSessionWords(session);

        // Update sync status
        VocabMasterySession.SyncStatus syncStatus = session.getSyncStatus();
        if (syncStatus == null) {
            syncStatus = new VocabMasterySession.SyncStatus();
        }
        syncStatus.setSyncedToWordbook(true);
        syncStatus.setSyncedAt(System.currentTimeMillis());
        session.setSyncStatus(syncStatus);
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
     * Archives a session. Moves it to ARCHIVED status.
     */
    public VocabMasterySession archiveSession(String sessionId, Long userId) {
        VocabMasterySession session = getSessionById(sessionId, userId);
        session.getJourney().setOverallStatus(SessionStatus.ARCHIVED);
        session.setUpdatedAt(System.currentTimeMillis());
        return sessionRepository.save(session);
    }

    /**
     * Unarchives a session. Restores it to an active status (NEW, LEARNING, or COMPLETED)
     * based on its current progress.
     */
    public VocabMasterySession unarchiveSession(String sessionId, Long userId) {
        VocabMasterySession session = getSessionById(sessionId, userId);
        
        if (session.getJourney().getOverallStatus() != SessionStatus.ARCHIVED) {
            throw new RuntimeException("Only archived sessions can be unarchived");
        }

        // Deduce new status
        SessionStatus newStatus = SessionStatus.NEW;
        VocabMasterySession.LearningJourney.PhaseStates states = session.getJourney().getPhaseStates();
        
        if (states.getProduction().getStatus() == PhaseStatus.COMPLETED) {
            newStatus = SessionStatus.COMPLETED;
        } else if (states.getDiscovery().getStatus() == PhaseStatus.COMPLETED) {
            newStatus = SessionStatus.LEARNING;
        }
        
        session.getJourney().setOverallStatus(newStatus);
        session.setUpdatedAt(System.currentTimeMillis());
        
        return sessionRepository.save(session);
    }

    /**
     * Soft deletes an archived session. Moves it to DELETED status.
     * Only allowed if the session is already ARCHIVED.
     */
    public VocabMasterySession deleteSession(String sessionId, Long userId) {
        VocabMasterySession session = getSessionById(sessionId, userId);
        if (session.getJourney().getOverallStatus() != SessionStatus.ARCHIVED) {
            throw new RuntimeException("Only archived sessions can be deleted");
        }
        session.getJourney().setOverallStatus(SessionStatus.DELETED);
        session.setUpdatedAt(System.currentTimeMillis());
        return sessionRepository.save(session);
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

        // Filter out DELETED and ARCHIVED sessions by default unless explicitly requested
        if (filter == null || (filter.getStatus() != SessionStatus.DELETED && filter.getStatus() != SessionStatus.ARCHIVED)) {
            criteriaList.add(Criteria.where("journey.overallStatus").nin(SessionStatus.DELETED, SessionStatus.ARCHIVED));
        }

        if (filter != null) {
            if (filter.getStatus() != null) {
                criteriaList.add(Criteria.where("journey.overallStatus").is(filter.getStatus()));
            }
            if (filter.getPhase() != null) {
                criteriaList.add(Criteria.where("journey.currentPhase").is(filter.getPhase()));
            }
            if (filter.getTopic() != null && !filter.getTopic().isBlank()) {
                String searchRegex = ".*" + java.util.regex.Pattern.quote(filter.getTopic()) + ".*";
                criteriaList.add(new Criteria().orOperator(
                    Criteria.where("config.topic").regex(searchRegex, "i"),
                    Criteria.where("config.subTopic").regex(searchRegex, "i")
                ));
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
                .include("id", "userId", "config", "journey", "createdAt", "updatedAt", "syncStatus")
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
                .include("id", "userId", "config", "journey", "createdAt", "updatedAt", "syncStatus")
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
                .include("id", "userId", "config", "journey", "createdAt", "updatedAt", "syncStatus")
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
     * Ensures that all target keywords in the given text are enclosed in double asterisks (**word**).
     * Uses case-insensitive regex matching with word boundaries.
     * Only applies formatting if the word is not already properly wrapped.
     */
    private String ensureKeywordsFormatted(String text, List<String> keywords) {
        if (text == null || text.isBlank() || keywords == null || keywords.isEmpty()) {
            return text;
        }

        String result = text;
        for (String keyword : keywords) {
            if (keyword == null || keyword.isBlank()) continue;
            
            // Escape keyword for regex safe usage
            String escapedKeyword = java.util.regex.Pattern.quote(keyword);
            
            // Regex logic:
            // (?i) - Case-insensitive
            // (?<!\*\*) - Negative lookbehind: Not preceded by **
            // \b - Word boundary
            // (keyword) - The escaped keyword
            // \b - Word boundary
            // (?!\*\*) - Negative lookahead: Not followed by **
            String regex = "(?i)(?<!\\*\\*)\\b(" + escapedKeyword + ")\\b(?!\\*\\*)";
            
            result = result.replaceAll(regex, "**$1**");
        }
        return result;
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
