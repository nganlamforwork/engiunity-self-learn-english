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
import jakarta.validation.Valid;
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
            @Valid @RequestBody CreateSessionRequest request) {
        log.info("Creating vocab session for user: {}", user.getId());
        VocabMasterySession session = vocabMasteryService.createSession(user.getId(), request);
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Phase 1: Discovery (Step 1)
     */
    @GetMapping("/{sessionId}/discovery")
    public ResponseEntity<VocabSessionResponse> getDiscoveryPhase(@CurrentUser User user, @PathVariable String sessionId) {
        VocabMasterySession session = vocabMasteryService.getDiscoveryData(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @PostMapping("/{sessionId}/discovery/regenerate")
    public ResponseEntity<VocabSessionResponse> regenerateVocabulary(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Regenerating vocabulary for session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.regenerateVocabulary(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @PutMapping("/{sessionId}/discovery/vocabulary")
    public ResponseEntity<VocabSessionResponse> updateVocabularyList(
            @CurrentUser User user,
            @PathVariable String sessionId,
            @Valid @RequestBody UpdateVocabularyRequest request) {
        log.info("Updating vocabulary list for session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.updateVocabularyList(sessionId, user.getId(), request.getWords());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @PostMapping("/{sessionId}/discovery/confirm")
    public ResponseEntity<VocabSessionResponse> confirmVocabulary(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Confirming vocabulary for session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.confirmVocabularyList(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @PostMapping("/{sessionId}/discovery/transition")
    public ResponseEntity<VocabSessionResponse> transitionToContextualization(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Transitioning session {} to contextualization for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.transitionToContextualization(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Phase 2: Contextualization (Step 2)
     */
    @GetMapping("/{sessionId}/contextualization")
    public ResponseEntity<VocabSessionResponse> getContextualizationPhase(@CurrentUser User user, @PathVariable String sessionId) {
        VocabMasterySession session = vocabMasteryService.getContextualizationData(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @PostMapping("/{sessionId}/contextualization/regenerate")
    public ResponseEntity<VocabSessionResponse> regenerateNarrative(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Regenerating narrative for session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.regenerateNarrative(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @GetMapping("/{sessionId}/narrative/versions")
    public ResponseEntity<List<VocabMasterySession.LearningContent.ContextualNarrative>> getNarrativeVersions(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Fetching narrative versions for session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.getContextualizationData(sessionId, user.getId());
        return ResponseEntity.ok(session.getContent().getContextualNarratives());
    }

    @PostMapping("/{sessionId}/contextualization/transition")
    public ResponseEntity<VocabSessionResponse> transitionToProduction(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Transitioning session {} to production for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.transitionToProduction(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Phase 3: Production (Step 3)
     */
    @GetMapping("/{sessionId}/production")
    public ResponseEntity<VocabSessionResponse> getProductionPhase(@CurrentUser User user, @PathVariable String sessionId) {
        VocabMasterySession session = vocabMasteryService.getProductionData(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @PostMapping("/{sessionId}/production/submit")
    public ResponseEntity<VocabProductionHistory> submitWriting(
            @CurrentUser User user,
            @PathVariable String sessionId,
            @RequestBody SubmitWritingRequest request) {
        log.info("Submitting writing for session {} for user: {}", sessionId, user.getId());
        VocabProductionHistory history = vocabMasteryService.submitProduction(sessionId, user.getId(), request.getUserParagraph());
        return ResponseEntity.ok(history);
    }

    @PostMapping("/{sessionId}/production/draft")
    public ResponseEntity<VocabProductionHistory> saveDraft(
            @CurrentUser User user,
            @PathVariable String sessionId,
            @RequestBody SaveDraftRequest request) {
        log.info("Saving draft for session {} for user: {}", sessionId, user.getId());
        VocabProductionHistory draft = vocabMasteryService.saveProductionDraft(sessionId, user.getId(), request.getUserDraft());
        return ResponseEntity.ok(draft);
    }

    @GetMapping("/{sessionId}/production/history")
    public ResponseEntity<List<VocabProductionHistory>> getProductionHistory(@CurrentUser User user, @PathVariable String sessionId) {
        List<VocabProductionHistory> history = vocabMasteryService.getProductionHistory(sessionId, user.getId());
        return ResponseEntity.ok(history);
    }

    /**
     * Session Management
     */
    @PostMapping("/{sessionId}/sync-wordbook")
    public ResponseEntity<VocabSessionResponse> syncToWordbook(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Manually syncing session {} to wordbook for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.syncToWordbook(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @PostMapping("/{sessionId}/complete")
    public ResponseEntity<VocabSessionResponse> completeSession(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Completing session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.completeSession(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @PostMapping("/{sessionId}/archive")
    public ResponseEntity<VocabSessionResponse> archiveSession(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Archiving session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.archiveSession(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @PostMapping("/{sessionId}/unarchive")
    public ResponseEntity<VocabSessionResponse> unarchiveSession(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Unarchiving session {} for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.unarchiveSession(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @DeleteMapping("/{sessionId}")
    public ResponseEntity<Void> deleteSession(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Deleting session {} for user: {}", sessionId, user.getId());
        vocabMasteryService.deleteSession(sessionId, user.getId());
        return ResponseEntity.noContent().build();
    }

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

    @GetMapping("/last-active")
    public ResponseEntity<VocabSessionResponse> getLastActiveSession(@CurrentUser User user) {
        VocabMasterySession session = vocabMasteryService.getLastActiveSession(user.getId());
        if (session == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<VocabSessionResponse> getSession(@CurrentUser User user, @PathVariable String sessionId) {
        log.info("Getting session overview for session: {}", sessionId);
        VocabMasterySession session = vocabMasteryService.getDiscoveryData(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }
}
