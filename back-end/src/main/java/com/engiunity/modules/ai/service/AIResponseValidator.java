package com.engiunity.modules.ai.service;

import com.engiunity.common.utils.JsonUtils;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Service to validate and clean AI responses, ensuring they conform to expected formats (like JSON).
 */
@Service
@Slf4j
public class AIResponseValidator {

    private static final Pattern JSON_BLOCK_PATTERN = Pattern.compile("(?s)```json\\s*(.*?)\\s*```");

    /**
     * Cleans an AI response by removing potential Markdown code blocks and whitespace.
     * 
     * @param content The raw content from AI.
     * @return Cleaned content.
     */
    public String cleanJsonResponse(String content) {
        if (content == null) return "";
        
        content = content.trim();
        
        // Try to extract from ```json ... ``` blocks
        Matcher matcher = JSON_BLOCK_PATTERN.matcher(content);
        if (matcher.find()) {
            return matcher.group(1).trim();
        }
        
        // Also handle generic ``` ... ``` blocks if json tag is missing but it looks like JSON
        if (content.startsWith("```") && content.endsWith("```")) {
            String stripped = content.substring(3, content.length() - 3).trim();
            if (stripped.startsWith("{") || stripped.startsWith("[")) {
                return stripped;
            }
        }
        
        return content;
    }

    /**
     * Validates if the content is a valid JSON string.
     * 
     * @param content The string to validate.
     * @return true if valid JSON, false otherwise.
     */
    public boolean isValidJson(String content) {
        try {
            JsonUtils.readTree(content);
            return true;
        } catch (Exception e) {
            log.warn("Invalid JSON response received: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Validates if the content is a valid JSON and contains specific required fields.
     * 
     * @param content The JSON string.
     * @param requiredFields List of top-level fields that must exist.
     * @return true if valid and contains all fields.
     */
    public boolean validateJsonStructure(String content, String... requiredFields) {
        try {
            JsonNode node = JsonUtils.readTree(content);
            for (String field : requiredFields) {
                if (!node.has(field)) {
                    log.warn("JSON response missing required field: {}", field);
                    return false;
                }
            }
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
