package com.engiunity.modules.vocab.controller;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.vocab.dtos.*;
import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.entities.VocabProductionHistory;
import com.engiunity.modules.vocab.mapper.VocabMapper;
import com.engiunity.modules.vocab.enums.SessionStatus;
import com.engiunity.modules.vocab.service.VocabMasteryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * REST Controller for Vocab Mastery CAM Sessions.
 * Manage the end-to-end learning journey for a user.
 */
@RestController
@RequestMapping("/api/v1/vocab/sessions")
@RequireRole(Role.USER)
@RequiredArgsConstructor
@Slf4j
public class VocabController {

    private final VocabMasteryService vocabMasteryService;
    private final VocabMapper vocabMapper;

    /**
     * Start a new learning session.
     */
    @PostMapping
    public ResponseEntity<VocabSessionResponse> createSession(
            @CurrentUser User user,
            @RequestBody CreateSessionRequest request) {
        log.info("Creating vocab session for user: {}", user.getId());
        VocabMasterySession session = vocabMasteryService.createSession(user.getId(), request);
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Regenerate vocabulary list (Phase 1).
     */
    @PostMapping("/{sessionId}/regenerate")
    public ResponseEntity<VocabSessionResponse> regenerateVocabulary(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Regenerating vocabulary for session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.regenerateVocabulary(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Update the vocabulary list manually.
     */
    @PutMapping("/{sessionId}/vocabulary")
    public ResponseEntity<VocabSessionResponse> updateVocabularyList(
            @CurrentUser User user,
            @PathVariable String sessionId,
            @RequestBody UpdateVocabularyRequest request) {
        log.info("Updating vocabulary list for session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.updateVocabularyList(sessionId, user.getId(), request.getWords());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Lock the vocabulary list (Discovery phase).
     */
    @PostMapping("/{sessionId}/confirm-vocabulary")
    public ResponseEntity<VocabSessionResponse> confirmVocabulary(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Confirming vocabulary for session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.confirmVocabularyList(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Progress from Step 1 (Discovery) to Step 2 (Contextualization).
     */
    @PostMapping("/{sessionId}/transition/contextualization")
    public ResponseEntity<VocabSessionResponse> transitionToContextualization(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Transitioning session {} to contextualization for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.transitionToContextualization(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Regenerate the contextual narrative for a session (Phase 2).
     */
    @PostMapping("/{sessionId}/regenerate-narrative")
    public ResponseEntity<VocabSessionResponse> regenerateNarrative(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Regenerating narrative for session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.regenerateNarrative(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Progress from Step 2 (Contextualization) to Step 3 (Production).
     */
    @PostMapping("/{sessionId}/transition/production")
    public ResponseEntity<VocabSessionResponse> transitionToProduction(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Transitioning session {} to production for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.transitionToProduction(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Submit a writing draft for AI evaluation during the Production phase.
     */
    @PostMapping("/{sessionId}/submit")
    public ResponseEntity<VocabProductionHistory> submitWriting(
            @CurrentUser User user,
            @PathVariable String sessionId,
            @RequestBody SubmitWritingRequest request) {
        log.info("Submitting writing for session {} for user: {}", sessionId, user.getId());
        VocabProductionHistory history = vocabMasteryService.submitProduction(sessionId, user.getId(), request.getUserParagraph());
        return ResponseEntity.ok(history);
    }

    /**
     * Finalize the session and sync learned words to the wordbook.
     */
    @PostMapping("/{sessionId}/complete")
    public ResponseEntity<VocabSessionResponse> completeSession(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Completing session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.completeSession(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Search sessions for the current user with advanced pagination and multi-field filtering.
     * Uses POST body to support complex query criteria.
     */
    @PostMapping("/search")
    public ResponseEntity<Page<VocabSessionResponse>> searchSessions(
            @CurrentUser User user,
            @RequestBody(required = false) VocabSessionFilter filter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<VocabMasterySession> sessions = vocabMasteryService.getSessions(user.getId(), filter, pageable);
        return ResponseEntity.ok(sessions.map(vocabMapper::toResponse));
    }

    /**
     * Get the last active session (if any).
     */
    @GetMapping("/last-active")
    public ResponseEntity<VocabSessionResponse> getLastActiveSession(@CurrentUser User user) {
        VocabMasterySession session = vocabMasteryService.getLastActiveSession(user.getId());
        if (session == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Get overview details of a specific session (Lightweight).
     */
    @GetMapping("/{sessionId}")
    public ResponseEntity<VocabSessionResponse> getSession(@CurrentUser User user, @PathVariable String sessionId) {
        log.info("Getting session overview for session: {}", sessionId);
        // By default, we use the standard mapper which might include narratives if present in entity.
        // However, we can also use a dedicated "overview" fetch if we want to be strict.
        VocabMasterySession session = vocabMasteryService.getDiscoveryData(sessionId, user.getId()); // Using discovery data as overview for now
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Phase-specific GET: Discovery (Step 1).
     */
    @GetMapping("/{sessionId}/phases/discovery")
    public ResponseEntity<VocabSessionResponse> getDiscoveryPhase(@CurrentUser User user, @PathVariable String sessionId) {
        VocabMasterySession session = vocabMasteryService.getDiscoveryData(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Phase-specific GET: Contextualization (Step 2).
     */
    @GetMapping("/{sessionId}/phases/contextualization")
    public ResponseEntity<VocabSessionResponse> getContextualizationPhase(@CurrentUser User user, @PathVariable String sessionId) {
        VocabMasterySession session = vocabMasteryService.getContextualizationData(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Phase-specific GET: Production (Step 3).
     * Returns config, journey, and vocabulary. Excludes narratives and history for performance.
     */
    @GetMapping("/{sessionId}/phases/production")
    public ResponseEntity<VocabSessionResponse> getProductionPhase(@CurrentUser User user, @PathVariable String sessionId) {
        VocabMasterySession session = vocabMasteryService.getProductionData(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Get production history for a specific session.
     */
    @GetMapping("/{sessionId}/history")
    public ResponseEntity<List<VocabProductionHistory>> getProductionHistory(@CurrentUser User user, @PathVariable String sessionId) {
        List<VocabProductionHistory> history = vocabMasteryService.getProductionHistory(sessionId, user.getId());
        return ResponseEntity.ok(history);
    }
}
