package com.engiunity.modules.speaking.controller;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.modules.speaking.dtos.QuestionGenerationRequest;
import com.engiunity.modules.speaking.dtos.QuestionGenerationResponse;
import com.engiunity.modules.speaking.service.SpeakingAIService;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/speaking/simulation")
@RequireRole(Role.USER)
@RequiredArgsConstructor
public class SpeakingAIController {

    private final SpeakingAIService speakingAIService;

    /**
     * Generate IELTS Speaking questions using AI
     * 
     * @param user Authenticated user context
     * @param request Question generation configuration
     * @return Generated questions with token usage information
     */
    @PostMapping("/questions/generate")
    public ResponseEntity<QuestionGenerationResponse> generateQuestions(
            @CurrentUser User user,
            @RequestBody QuestionGenerationRequest request) {
        
        QuestionGenerationResponse response = speakingAIService.generateQuestions(user.getId().toString(), request);
        return ResponseEntity.ok(response);
    }
}
