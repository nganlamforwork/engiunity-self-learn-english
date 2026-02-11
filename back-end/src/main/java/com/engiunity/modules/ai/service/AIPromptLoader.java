package com.engiunity.modules.ai.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.util.StreamUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Global utility component to load AI prompt templates from the classpath resources.
 * Templates should be located under src/main/resources/prompts/.
 */
@Component
@Slf4j
public class AIPromptLoader {

    /**
     * Loads a prompt template from the specified path.
     * 
     * @param path relative path in resources (e.g., "prompts/vocab/vocab_generation.txt").
     * @return Content of the file as a string.
     */
    public String load(String path) {
        try {
            log.debug("[AIPromptLoader] Loading template from path: {}", path);
            ClassPathResource resource = new ClassPathResource(path);
            return StreamUtils.copyToString(resource.getInputStream(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            log.error("[AIPromptLoader] Failed to load prompt template from path: {}", path, e);
            throw new RuntimeException("Could not load AI prompt template: " + path);
        }
    }
}
