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
import com.engiunity.modules.vocab.service.VocabMasteryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
     * Progress from Step 1 (Discovery) to Step 2 (Immersion).
     */
    @PostMapping("/{sessionId}/transition/immersion")
    public ResponseEntity<VocabSessionResponse> transitionToImmersion(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Transitioning session {} to immersion for user: {}", sessionId, user.getId());
        VocabMasterySession session = vocabMasteryService.transitionToImmersion(sessionId, user.getId());
        return ResponseEntity.ok(vocabMapper.toResponse(session));
    }

    /**
     * Progress from Step 2 (Immersion) to Step 3 (Production).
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
}
