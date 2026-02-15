package com.engiunity.modules.speaking.controller;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.modules.speaking.dtos.*;
import com.engiunity.modules.speaking.entities.SpeakingSimulationSession;
import com.engiunity.modules.speaking.mapper.SpeakingMapper;
import com.engiunity.modules.speaking.service.SpeakingSimulationService;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for Speaking Simulation sessions.
 * Manages IELTS-style typing practice sessions.
 */
@RestController
@RequestMapping("/api/v1/speaking/simulation/sessions")
@RequireRole(Role.USER)
@RequiredArgsConstructor
@Slf4j
public class SpeakingSimulationController {

    private final SpeakingSimulationService simulationService;
    private final SpeakingMapper speakingMapper;

    /**
     * Create a new simulation session
     */
    @PostMapping
    public ResponseEntity<SimulationSessionResponse> createSession(
            @CurrentUser User user,
            @RequestBody CreateSimulationSessionRequest request) {
        log.info("Creating simulation session for user: {}", user.getId());
        SpeakingSimulationSession session = simulationService.createSession(user.getId(), request);
        return ResponseEntity.ok(speakingMapper.toResponse(session));
    }

    /**
     * Get a specific session by ID
     */
    @GetMapping("/{sessionId}")
    public ResponseEntity<SimulationSessionResponse> getSession(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Getting simulation session: {} for user: {}", sessionId, user.getId());
        SpeakingSimulationSession session = simulationService.getSessionById(sessionId, user.getId());
        return ResponseEntity.ok(speakingMapper.toDetailedResponse(session));
    }

    /**
     * Submit a response to a question or cue card
     */
    @PostMapping("/{sessionId}/responses")
    public ResponseEntity<SimulationSessionResponse> submitResponse(
            @CurrentUser User user,
            @PathVariable String sessionId,
            @RequestBody SubmitResponseRequest request) {
        log.info("Submitting response for session: {} by user: {}", sessionId, user.getId());
        SpeakingSimulationSession session = simulationService.submitResponse(sessionId, user.getId(), request);
        return ResponseEntity.ok(speakingMapper.toDetailedResponse(session));
    }

    /**
     * List sessions with filtering and pagination
     */
    @PostMapping("/search")
    public ResponseEntity<Page<SimulationSessionResponse>> searchSessions(
            @CurrentUser User user,
            @RequestBody(required = false) SimulationSessionFilter filter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        log.info("Searching simulation sessions for user: {} with filter: {}", user.getId(), filter);

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<SpeakingSimulationSession> sessions = simulationService.getSessions(user.getId(), filter, pageable);

        return ResponseEntity.ok(sessions.map(speakingMapper::toResponse));
    }

    /**
     * Archive a session
     */
    @PostMapping("/{sessionId}/archive")
    public ResponseEntity<SimulationSessionResponse> archiveSession(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Archiving simulation session: {} for user: {}", sessionId, user.getId());
        SpeakingSimulationSession session = simulationService.archiveSession(sessionId, user.getId());
        return ResponseEntity.ok(speakingMapper.toResponse(session));
    }

    /**
     * Unarchive a session
     */
    @PostMapping("/{sessionId}/unarchive")
    public ResponseEntity<SimulationSessionResponse> unarchiveSession(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Unarchiving simulation session: {} for user: {}", sessionId, user.getId());
        SpeakingSimulationSession session = simulationService.unarchiveSession(sessionId, user.getId());
        return ResponseEntity.ok(speakingMapper.toResponse(session));
    }

    /**
     * Soft delete a session
     */
    @DeleteMapping("/{sessionId}")
    public ResponseEntity<Void> deleteSession(
            @CurrentUser User user,
            @PathVariable String sessionId) {
        log.info("Deleting simulation session: {} for user: {}", sessionId, user.getId());
        simulationService.deleteSession(sessionId, user.getId());
        return ResponseEntity.noContent().build();
    }

    /**
     * Download CSV template for manual question import
     */
    @GetMapping("/templates/csv")
    public ResponseEntity<String> downloadCsvTemplate() {
        String template = "part,type,question_text,topic,source,notes\n" +
                "1,question,\"Do you work or study?\",Work/Studies,Cambridge 17,\n" +
                "1,question,\"What do you like about your job?\",Work/Studies,Cambridge 17,\n" +
                "2,cuecard,\"Describe a person who inspired you\",People,Forecast Jan 2024,\n" +
                "2,bullet,\"Who this person is\",People,,\n" +
                "2,bullet,\"How you met them\",People,,\n" +
                "3,question,\"Why do people need role models?\",People,Cambridge 17,Related to Part 2";
        
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=speaking_simulation_template.csv")
                .header("Content-Type", "text/csv")
                .body(template);
    }
}
