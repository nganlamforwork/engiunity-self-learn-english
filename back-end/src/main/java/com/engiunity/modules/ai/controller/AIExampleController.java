package com.engiunity.modules.ai.controller;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;
import com.engiunity.modules.ai.service.AIOrchestratorService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.modules.user.entities.User;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ai/testing")
@RequiredArgsConstructor
public class AIExampleController {

    private final AIOrchestratorService aiOrchestratorService;

    @PostMapping("/generate")
    public ResponseEntity<AIResponse> generateExample(
            @CurrentUser User user,
            @RequestBody ExampleRequest request) {

        String userIdStr = String.valueOf(user.getId());

        AIRequest aiRequest = AIRequest.builder()
                .prompt(request.getPrompt())
                .feature(request.getFeature() != null ? request.getFeature() : AIFeature.VOCAB_GENERATION)
                .temperature(0.7)
                .maxOutputTokens(1000)
                .build();

        AIResponse response = aiOrchestratorService.generateContent(userIdStr, aiRequest);
        return ResponseEntity.ok(response);
    }

    @Data
    public static class ExampleRequest {
        private String prompt;
        private AIFeature feature;
    }
}
