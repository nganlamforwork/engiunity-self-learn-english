package com.engiunity.modules.vocab.controller;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.vocab.dtos.CreateSessionRequest;
import com.engiunity.modules.vocab.dtos.SubmitWritingRequest;
import com.engiunity.modules.vocab.dtos.VocabSessionResponse;
import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.entities.VocabProductionHistory;
import com.engiunity.modules.vocab.mapper.VocabMapper;
import com.engiunity.modules.vocab.dtos.VocabSessionFilter;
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
            @RequestBody com.engiunity.modules.vocab.dtos.UpdateVocabularyRequest request) {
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
        VocabProductionHistory history = vocabMasteryService.submitProduction(sessionId, user.getId(), request.getUserDraft());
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
     * Get details of a specific session.
     */
    @GetMapping("/{sessionId}")
    public ResponseEntity<VocabSessionResponse> getSession(@CurrentUser User user, @PathVariable String sessionId) {
        VocabMasterySession session = vocabMasteryService.getSessionById(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }
}
