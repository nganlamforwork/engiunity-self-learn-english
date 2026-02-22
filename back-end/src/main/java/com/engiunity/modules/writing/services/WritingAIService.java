package com.engiunity.modules.writing.services;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.ai.AIResponseFormat;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;
import com.engiunity.modules.ai.service.AIOrchestratorService;
import com.engiunity.modules.ai.service.AIResponseValidator;
import com.engiunity.modules.writing.dtos.CreateAIWritingTaskRequest;
import com.engiunity.modules.writing.dtos.WritingGradingResponse;
import com.engiunity.modules.writing.entities.WritingAttempt;
import com.engiunity.modules.writing.entities.WritingExampleResponse;
import com.engiunity.modules.writing.entities.WritingTask;
import com.engiunity.modules.writing.prompt.WritingPrompts;
import com.engiunity.modules.writing.entities.CreateWritingExampleMode;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Builder;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class WritingAIService {

    private final AIOrchestratorService aiOrchestrator;
    private final ObjectMapper objectMapper;
    private final WritingPrompts writingPrompts;
    private final AIResponseValidator aiResponseValidator;

    @Getter
    @Builder
    public static class GeneratedWritingTask {
        private String topic;
        private String subtopic;
        private String body;
        private String suggestedName;
        private Integer inputTokens;
        private Integer outputTokens;
        private Integer totalTokens;
        private String usageId;
    }

    /**
     * Generates an IELTS Writing Task prompt using AI.
     */
    public GeneratedWritingTask generateTask(String userId, CreateAIWritingTaskRequest request) {
        log.info("Generating IELTS Writing {} prompt for user: {}", request.getTaskType(), userId);

        WritingPrompts.PromptBundle bundle = writingPrompts.getTask2GenerationPrompt(
                request.getTopic(),
                request.getSubtopic(),
                request.getTaskSubtype().name()
        );

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.WRITING_TASK_GEN)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(Map.of(
                        "taskType", request.getTaskType().name(),
                        "taskSubtype", request.getTaskSubtype().name(),
                        "topic", request.getTopic(),
                        "subtopic", request.getSubtopic() != null ? request.getSubtopic() : ""
                ))
                .build();

        AIResponse aiResponse = aiOrchestrator.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            JsonNode root = objectMapper.readTree(cleanedContent);
            
            return GeneratedWritingTask.builder()
                    .topic(root.has("topic") ? root.get("topic").asText() : request.getTopic())
                    .subtopic(root.has("subtopic") ? root.get("subtopic").asText() : request.getSubtopic())
                    .body(root.get("body").asText())
                    .suggestedName(root.has("suggestedName") ? root.get("suggestedName").asText() : "AI Generated Task")
                    .inputTokens(aiResponse.getInputTokens())
                    .outputTokens(aiResponse.getOutputTokens())
                    .totalTokens(aiResponse.getInputTokens() + aiResponse.getOutputTokens())
                    .usageId(aiResponse.getUsageId())
                    .build();
        } catch (Exception e) {
            log.error("Failed to parse AI response for writing task generation: {}", cleanedContent, e);
            throw new RuntimeException("AI generation failed for writing task", e);
        }
    }

    /**
     * Grades a user's writing attempt using AI.
     */
    public WritingGradingResponse gradeAttempt(String userId, WritingTask task, WritingAttempt attempt) {
        log.info("Grading IELTS Writing attempt: {} by user: {}", attempt.getId(), userId);

        WritingPrompts.PromptBundle bundle = writingPrompts.getGradingPrompt(
                task.getTaskType().name(),
                task.getTaskSubtype() != null ? task.getTaskSubtype().name() : "N/A",
                task.getTopic(),
                task.getBody(),
                attempt.getContent()
        );

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.WRITING_GRADING)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(Map.of(
                        "taskId", task.getId(),
                        "attemptId", attempt.getId(),
                        "taskType", task.getTaskType().name()
                ))
                .build();

        AIResponse aiResponse = aiOrchestrator.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            return objectMapper.readValue(cleanedContent, WritingGradingResponse.class);
        } catch (Exception e) {
            log.error("Failed to parse AI response for writing grading: {}", cleanedContent, e);
            throw new RuntimeException("AI grading analysis failed", e);
        }
    }
    /**
     * Generates a refined example response based on a user's attempt.
     */
    public WritingExampleResponse generateRefineExampleResponse(
            String userId, WritingTask task, WritingAttempt attempt, Double currentBand, Double increment) {
        
        log.info("Generating refined example response for attempt: {} (increment: +{})", attempt.getId(), increment);

        WritingPrompts.PromptBundle bundle = writingPrompts.getSampleAnswerRefinePrompt(
                task.getTaskType().name(),
                task.getTopic(),
                task.getBody(),
                attempt.getContent(),
                currentBand,
                increment
        );

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.WRITING_SAMPLE_ANSWER_REFINE)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(Map.of(
                        "taskId", task.getId(),
                        "attemptId", attempt.getId(),
                        "mode", "REFINE",
                        "currentBand", String.valueOf(currentBand),
                        "bandIncrement", String.valueOf(increment)
                ))
                .build();

        AIResponse aiResponse = aiOrchestrator.generateContent(userId, aiRequest);
        return parseExampleResponse(aiResponse, CreateWritingExampleMode.REFINE, currentBand + increment, increment);
    }

    /**
     * Generates a completely new example response at a target band score.
     */
    public WritingExampleResponse generateCreateExampleResponse(
            String userId, WritingTask task, Double targetBand) {
        
        log.info("Generating new example response for task: {} (target band: {})", task.getId(), targetBand);

        WritingPrompts.PromptBundle bundle = writingPrompts.getSampleAnswerCreatePrompt(
                task.getTaskType().name(),
                task.getTopic(),
                task.getBody(),
                targetBand
        );

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.WRITING_SAMPLE_ANSWER_CREATE)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(Map.of(
                        "taskId", task.getId(),
                        "mode", "CREATE",
                        "targetBand", String.valueOf(targetBand)
                ))
                .build();

        AIResponse aiResponse = aiOrchestrator.generateContent(userId, aiRequest);
        return parseExampleResponse(aiResponse, CreateWritingExampleMode.CREATE, targetBand, null);
    }

    private WritingExampleResponse parseExampleResponse(AIResponse aiResponse, CreateWritingExampleMode mode, Double band, Double increment) {
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());
        try {
            JsonNode root = objectMapper.readTree(cleanedContent);
            
            java.util.List<String> explanations = new java.util.ArrayList<>();
            if (root.has("explanation") && root.get("explanation").isArray()) {
                root.get("explanation").forEach(node -> explanations.add(node.asText()));
            }

            return WritingExampleResponse.builder()
                    .content(root.get("content").asText())
                    .explanations(explanations)
                    .mode(CreateWritingExampleMode.valueOf(mode.name()))
                    .targetBand(band)
                    .targetBandIncrement(increment)
                    .generatedAt(System.currentTimeMillis())
                    .build();
        } catch (Exception e) {
            log.error("Failed to parse AI example response ({}): {}", mode, cleanedContent, e);
            throw new RuntimeException("AI example response parsing failed", e);
        }
    }
}
