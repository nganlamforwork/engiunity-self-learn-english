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
import jakarta.validation.Valid;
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
            @Valid @RequestBody CreateSimulationSessionRequest request) {
        log.info("Creating simulation session for user: {}", user.getId());
        SpeakingSimulationSession session = simulationService.createSession(user.getId(), request);
        return ResponseEntity.ok(speakingMapper.toResponse(session));
    }

    /**
     * Get a specific session by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<SimulationSessionResponse> getSession(
            @CurrentUser User user,
            @PathVariable String id) {
        log.info("Getting simulation session: {} for user: {}", id, user.getId());
        SpeakingSimulationSession session = simulationService.getSessionById(id, user.getId());
        return ResponseEntity.ok(speakingMapper.toDetailedResponse(session));
    }

    /**
     * Submit a response to a question or cue card
     */
    @PostMapping("/{id}/responses")
    public ResponseEntity<SimulationSessionResponse> submitResponse(
            @CurrentUser User user,
            @PathVariable String id,
            @Valid @RequestBody SubmitResponseRequest request) {
        log.info("Submitting response for session: {} by user: {}", id, user.getId());
        SpeakingSimulationSession session = simulationService.submitResponse(id, user.getId(), request);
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
    @PostMapping("/{id}/archive")
    public ResponseEntity<SimulationSessionResponse> archiveSession(
            @CurrentUser User user,
            @PathVariable String id) {
        log.info("Archiving simulation session: {} for user: {}", id, user.getId());
        SpeakingSimulationSession session = simulationService.archiveSession(id, user.getId());
        return ResponseEntity.ok(speakingMapper.toResponse(session));
    }

    /**
     * Clone an existing session
     */
    @PostMapping("/{id}/clone")
    public ResponseEntity<SimulationSessionResponse> cloneSession(
            @CurrentUser User user,
            @PathVariable String id,
            @RequestBody CloneSimulationSessionRequest request) {
        log.info("Cloning simulation session: {} for user: {}", id, user.getId());
        SpeakingSimulationSession session = simulationService.cloneSession(id, user.getId(), request);
        return ResponseEntity.ok(speakingMapper.toResponse(session));
    }

    /**
     * Update session title and metadata (difficulty, source, notes). Partial update.
     */
    @PatchMapping("/{id}")
    public ResponseEntity<SimulationSessionResponse> updateSessionMetadata(
            @CurrentUser User user,
            @PathVariable String id,
            @RequestBody UpdateSessionMetadataRequest request) {
        log.info("Updating session metadata: {} for user: {}", id, user.getId());
        SpeakingSimulationSession session = simulationService.updateSessionMetadata(id, user.getId(), request);
        return ResponseEntity.ok(speakingMapper.toResponse(session));
    }

    /**
     * Unarchive a session
     */
    @PostMapping("/{id}/unarchive")
    public ResponseEntity<SimulationSessionResponse> unarchiveSession(
            @CurrentUser User user,
            @PathVariable String id) {
        log.info("Unarchiving simulation session: {} for user: {}", id, user.getId());
        SpeakingSimulationSession session = simulationService.unarchiveSession(id, user.getId());
        return ResponseEntity.ok(speakingMapper.toResponse(session));
    }

    /**
     * Soft delete a session
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSession(
            @CurrentUser User user,
            @PathVariable String id) {
        log.info("Deleting simulation session: {} for user: {}", id, user.getId());
        simulationService.deleteSession(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    /**
     * Submit all responses for a specific part (auto-grades if PER_PART mode)
     */
    @PostMapping("/{id}/parts/{partNum}/submit")
    public ResponseEntity<SimulationSessionResponse> submitPart(
            @PathVariable String id,
            @PathVariable Integer partNum,
            @RequestBody com.engiunity.modules.speaking.dtos.SubmitPartRequest request,
            @CurrentUser User user) {
        
        request.setPartNumber(partNum);
        SpeakingSimulationSession session = simulationService.submitPart(id, user.getId(), request);
        return ResponseEntity.ok(speakingMapper.toDetailedResponse(session));
    }

    /**
     * Submit and grade all parts (FINAL mode only)
     */
    @PostMapping("/{id}/submit-all")
    public ResponseEntity<SimulationSessionResponse> submitAndGradeAll(
            @PathVariable String id,
            @CurrentUser User user) {
        
        SpeakingSimulationSession session = simulationService.submitAndGradeAll(id, user.getId());
        return ResponseEntity.ok(speakingMapper.toDetailedResponse(session));
    }

    /**
     * Get details for a specific part
     */
    @GetMapping("/{id}/parts/{partNum}")
    public ResponseEntity<com.engiunity.modules.speaking.dtos.PartDetailsResponse> getPartDetails(
            @PathVariable String id,
            @PathVariable Integer partNum,
            @CurrentUser User user) {
        
        com.engiunity.modules.speaking.dtos.PartDetailsResponse response = 
                simulationService.getPartDetails(id, user.getId(), partNum);
        return ResponseEntity.ok(response);
    }

    /**
     * Manually grade a specific part (PER_PART mode)
     */
    @PostMapping("/{id}/parts/{partNum}/grade")
    public ResponseEntity<SimulationSessionResponse> gradePart(
            @PathVariable String id,
            @PathVariable Integer partNum,
            @CurrentUser User user) {
        
        log.info("Manually grading Part {} for session: {} by user: {}", partNum, id, user.getId());
        SpeakingSimulationSession session = simulationService.gradePartManually(id, user.getId(), partNum);
        return ResponseEntity.ok(speakingMapper.toDetailedResponse(session));
    }

    /**
     * Get overall session summary with all parts grading
     */
    @GetMapping("/{id}/summary")
    public ResponseEntity<SessionSummaryResponse> getSessionSummary(
            @PathVariable String id,
            @CurrentUser User user) {
        
        log.info("Getting session summary for: {} by user: {}", id, user.getId());
        SessionSummaryResponse summary =
                simulationService.getSessionSummary(id, user.getId());
        return ResponseEntity.ok(summary);
    }

    /**
     * Generate AI example responses for a part
     */
    @PostMapping("/{id}/parts/{partNum}/example-responses")
    public ResponseEntity<SimulationSessionResponse> generateExampleResponses(
            @CurrentUser User user,
            @PathVariable String id,
            @PathVariable Integer partNum,
            @RequestBody GenerateExampleResponseRequest request) {
        
        log.info("Generating example responses for session: {} part: {} by user: {}", id, partNum, user.getId());
        request.setPartNumber(partNum);
        SpeakingSimulationSession session = simulationService.generateExampleResponses(id, partNum, user.getId(), request);
        return ResponseEntity.ok(speakingMapper.toDetailedResponse(session));
    }

    /**
     * Generate AI example responses for ALL parts (FINAL mode only)
     */
    @PostMapping("/{id}/example-responses-all")
    public ResponseEntity<SimulationSessionResponse> generateAllExampleResponses(
            @CurrentUser User user,
            @PathVariable String id,
            @RequestBody GenerateExampleResponseRequest request) {
        
        log.info("Generating ALL example responses for session: {} by user: {} with target increment: {}", id, user.getId(), request.getTargetBandIncrement());
        SpeakingSimulationSession session = simulationService.generateAllExampleResponsesFinal(id, user.getId(), request);
        return ResponseEntity.ok(speakingMapper.toDetailedResponse(session));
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
