package com.engiunity.modules.speaking.controller;

import com.engiunity.modules.speaking.dtos.QuestionGenerationRequest;
import com.engiunity.modules.speaking.dtos.QuestionGenerationResponse;
import com.engiunity.modules.speaking.service.SpeakingAIService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/speaking/simulation")
@RequiredArgsConstructor
public class SpeakingAIController {

    private final SpeakingAIService speakingAIService;

    /**
     * Generate IELTS Speaking questions using AI
     * 
     * @param userId User ID from authentication context
     * @param request Question generation configuration
     * @return Generated questions with token usage information
     */
    @PostMapping("/questions/generate")
    public ResponseEntity<QuestionGenerationResponse> generateQuestions(
            @RequestAttribute("userId") String userId,
            @RequestBody QuestionGenerationRequest request) {
        
        QuestionGenerationResponse response = speakingAIService.generateQuestions(userId, request);
        return ResponseEntity.ok(response);
    }
}
