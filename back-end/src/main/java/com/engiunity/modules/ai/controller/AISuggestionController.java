package com.engiunity.modules.ai.controller;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.ai.FeatureModelConfig;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.provider.AIProviderFactory;
import com.engiunity.modules.ai.service.AIUserManagementService;
import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.modules.user.entities.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai/suggestion")
@RequiredArgsConstructor
@Slf4j
public class AISuggestionController {

    private final AIProviderFactory aiProviderFactory;
    private final AIUserManagementService aiUserManagementService;

    @GetMapping("/model")
    public ResponseEntity<FeatureModelConfig> getSuggestedModel(
            @CurrentUser User user,
            @RequestParam AIFeature feature) {
        log.info("[AISuggestionController][getSuggestedModel] Request model suggestion for feature: {} from user: {}", feature, user.getId());

        AIConfig config = aiUserManagementService.getOrCreateConfig(String.valueOf(user.getId()));
        var provider = aiProviderFactory.getProvider(config.getProvider());

        FeatureModelConfig featureConfig = provider.getFeatureConfigurations().get(feature);

        if (featureConfig == null) {
            log.warn("[AISuggestionController][getSuggestedModel] No configuration found for feature: {}", feature);
            return ResponseEntity.notFound().build();
        }

        log.info("[AISuggestionController][getSuggestedModel] Returning configuration for feature: {}", feature);
        return ResponseEntity.ok(featureConfig);
    }
}
