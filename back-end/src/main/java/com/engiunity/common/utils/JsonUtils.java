package com.engiunity.common.utils;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import lombok.extern.slf4j.Slf4j;

@Slf4j
public class JsonUtils {

    private JsonUtils() {
        throw new UnsupportedOperationException("Utility class");
    }

    private static final ObjectMapper defaultMapper = new ObjectMapper()
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    private static final ObjectMapper snakeCaseMapper = new ObjectMapper()
            .setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE)
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    /**
     * Converts an object to a JSON string.
     */
    public static String toJson(Object object) {
        try {
            return defaultMapper.writeValueAsString(object);
        } catch (JsonProcessingException e) {
            log.error("Error converting object to JSON string", e);
            throw new RuntimeException("Error converting object to JSON", e);
        }
    }

    /**
     * Converts an object to a JSON string using Snake Case strategy.
     */
    public static String toJsonSnakeCase(Object object) {
        try {
            return snakeCaseMapper.writeValueAsString(object);
        } catch (JsonProcessingException e) {
            log.error("Error converting object to JSON string (snake_case)", e);
            throw new RuntimeException("Error converting object to JSON", e);
        }
    }

    /**
     * Converts a JSON string to an object of the specified class.
     */
    public static <T> T fromJson(String json, Class<T> clazz) {
        try {
            return defaultMapper.readValue(json, clazz);
        } catch (JsonProcessingException e) {
            log.error("Error converting JSON string to object", e);
            throw new RuntimeException("Error converting JSON to object", e);
        }
    }

    /**
     * Converts a JSON string to an object using Snake Case strategy.
     */
    public static <T> T fromJsonSnakeCase(String json, Class<T> clazz) {
        try {
            return snakeCaseMapper.readValue(json, clazz);
        } catch (JsonProcessingException e) {
            log.error("Error converting JSON string to object (snake_case)", e);
            throw new RuntimeException("Error converting JSON to object", e);
        }
    }

    /**
     * Converts a JSON string to an object using a TypeReference (for complex types
     * like List).
     */
    public static <T> T fromJson(String json, TypeReference<T> typeReference) {
        try {
            return defaultMapper.readValue(json, typeReference);
        } catch (JsonProcessingException e) {
            log.error("Error converting JSON string to object via TypeReference", e);
            throw new RuntimeException("Error converting JSON to object", e);
        }
    }

    /**
     * Reads a JSON string into a JsonNode tree.
     * Useful for navigating dynamic or unknown JSON structures.
     */
    public static JsonNode readTree(String json) {
        try {
            return defaultMapper.readTree(json);
        } catch (JsonProcessingException e) {
            log.error("Error reading JSON tree", e);
            throw new RuntimeException("Error reading JSON tree", e);
        }
    }

    /**
     * Reads a JSON string into a JsonNode tree using the snake case mapper.
     */
    public static JsonNode readTreeSnakeCase(String json) {
        try {
            return snakeCaseMapper.readTree(json);
        } catch (JsonProcessingException e) {
            log.error("Error reading JSON tree (snake_case)", e);
            throw new RuntimeException("Error reading JSON tree", e);
        }
    }

    /**
     * Manually converts a JsonNode to a specific class.
     */
    public static <T> T treeToValue(JsonNode node, Class<T> clazz) {
        try {
            return defaultMapper.treeToValue(node, clazz);
        } catch (JsonProcessingException e) {
            log.error("Error converting JsonNode to object", e);
            throw new RuntimeException("Error converting JsonNode to object", e);
        }
    }
    /**
     * Extracts JSON content from a string that might contain markdown formatting.
     */
    public static String extractJson(String text) {
        if (text == null || text.trim().isEmpty()) {
            return text;
        }

        String cleaned = text.trim();
        // Remove markdown code blocks if present
        if (cleaned.startsWith("```")) {
            // Remove the first line which might be ```json or just ```
            int firstNewline = cleaned.indexOf('\n');
            if (firstNewline != -1) {
                cleaned = cleaned.substring(firstNewline + 1);
            } else {
                cleaned = cleaned.substring(3);
            }

            // Remove the ending ```
            int lastBackticks = cleaned.lastIndexOf("```");
            if (lastBackticks != -1) {
                cleaned = cleaned.substring(0, lastBackticks);
            }
        }

        return cleaned.trim();
    }
}
