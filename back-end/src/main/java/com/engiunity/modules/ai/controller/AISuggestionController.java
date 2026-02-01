package com.engiunity.modules.ai.controller;

import com.engiunity.common.ai.AIConstants;
import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.ai.GeminiModel;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/ai/suggestion")
@RequiredArgsConstructor
@Slf4j
public class AISuggestionController {

    @GetMapping("/model")
    public ResponseEntity<Map<String, String>> getSuggestedModel(@RequestParam AIFeature feature) {
        log.info("[AISuggestionController][getSuggestedModel] Request model suggestion for feature: {}", feature);
        GeminiModel suggestedModel = AIConstants.DEFAULT_RECOMMENDED_MODELS.getOrDefault(
                feature,
                GeminiModel.FLASH_002 // Fallback default
        );
        log.info("[AISuggestionController][getSuggestedModel] Suggested model: {}", suggestedModel);
        return ResponseEntity.ok(Map.of("model", suggestedModel.getValue()));
    }
}
