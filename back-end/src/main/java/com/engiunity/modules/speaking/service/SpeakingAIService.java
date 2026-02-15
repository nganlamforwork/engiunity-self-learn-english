package com.engiunity.modules.speaking.service;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.ai.AIResponseFormat;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;
import com.engiunity.modules.ai.service.AIOrchestratorService;
import com.engiunity.modules.ai.service.AIResponseValidator;
import com.engiunity.modules.speaking.dtos.QuestionGenerationRequest;
import com.engiunity.modules.speaking.dtos.QuestionGenerationResponse;
import com.engiunity.modules.speaking.entities.SpeakingSimulationSession.*;
import com.engiunity.modules.speaking.prompt.SpeakingPrompts;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class SpeakingAIService {

    private final AIOrchestratorService aiOrchestrator;
    private final ObjectMapper objectMapper;
    private final SpeakingPrompts speakingPrompts;
    private final AIResponseValidator aiResponseValidator;

    /**
     * Generates IELTS Speaking questions for selected parts using AI.
     *
     * @param userId User ID for AI usage tracking
     * @param request Question generation configuration
     * @return Generated content with token usage information
     */
    public QuestionGenerationResponse generateQuestions(String userId, QuestionGenerationRequest request) {
        log.info("Generating all IELTS Speaking parts in a single AI request for user: {}", userId);

        SpeakingPrompts.PromptBundle bundle = speakingPrompts.getQuestionGenerationPrompt(
                request.getSelectedParts(),
                request.getPart1Topic(),
                request.getPart1Subtopic(),
                request.getPart2And3Topic(),
                request.getPart2And3Subtopic()
        );

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.SPEAKING_QUESTION_GEN)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(Map.of(
                        "selectedParts", request.getSelectedParts().toString(),
                        "part1Topic", request.getPart1Topic() != null ? request.getPart1Topic() : "",
                        "part2And3Topic", request.getPart2And3Topic() != null ? request.getPart2And3Topic() : ""
                ))
                .build();

        AIResponse aiResponse = aiOrchestrator.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            JsonNode root = objectMapper.readTree(cleanedContent);
            SimulationContent content = parseCombinedResponse(root);
            String suggestedName = root.has("suggestedName") ? root.get("suggestedName").asText() : null;

            return QuestionGenerationResponse.builder()
                    .suggestedName(suggestedName)
                    .content(content)
                    .inputTokens(aiResponse.getInputTokens())
                    .outputTokens(aiResponse.getOutputTokens())
                    .totalTokens(aiResponse.getInputTokens() + aiResponse.getOutputTokens())
                    .build();
        } catch (Exception e) {
            log.error("Failed to parse combined AI response for speaking generation: {}", cleanedContent, e);
            throw new RuntimeException("AI generation failed for speaking simulation", e);
        }
    }

    private SimulationContent parseCombinedResponse(JsonNode root) {
        SimulationContent.SimulationContentBuilder contentBuilder = SimulationContent.builder();

        if (root.has("part1")) {
            contentBuilder.part1(parsePart1(root.get("part1")));
        }
        if (root.has("part2")) {
            contentBuilder.part2(parsePart2(root.get("part2")));
        }
        if (root.has("part3")) {
            contentBuilder.part3(parsePart3(root.get("part3")));
        }

        return contentBuilder.build();
    }

    private SimulationContent.Part1Content parsePart1(JsonNode part1Node) {
        List<SimulationContent.Question> questions = new ArrayList<>();
        JsonNode questionsNode = part1Node.get("questions");
        
        if (questionsNode != null && questionsNode.isArray()) {
            for (JsonNode node : questionsNode) {
                String id = node.has("id") ? node.get("id").asText() : UUID.randomUUID().toString();
                String questionText = node.get("questionText").asText();
                questions.add(SimulationContent.Question.builder()
                        .id(id)
                        .questionText(questionText)
                        .build());
            }
        }
        
        return SimulationContent.Part1Content.builder()
                .questions(questions)
                .responses(new ArrayList<>())
                .build();
    }

    private SimulationContent.Part2Content parsePart2(JsonNode part2Node) {
        JsonNode cueCardNode = part2Node.get("cueCard");
        if (cueCardNode == null) return SimulationContent.Part2Content.builder().build();

        String instructions = cueCardNode.has("instructions") 
                ? cueCardNode.get("instructions").asText() 
                : "You should say:";
        
        List<String> bulletPoints = new ArrayList<>();
        if (cueCardNode.has("bulletPoints") && cueCardNode.get("bulletPoints").isArray()) {
            for (JsonNode bullet : cueCardNode.get("bulletPoints")) {
                bulletPoints.add(bullet.asText());
            }
        }
        
        int prepTime = cueCardNode.has("preparationTimeSeconds") 
                ? cueCardNode.get("preparationTimeSeconds").asInt() 
                : 60;
        
        return SimulationContent.Part2Content.builder()
                .cueCard(SimulationContent.CueCard.builder()
                        .instructions(instructions)
                        .bulletPoints(bulletPoints)
                        .preparationTimeSeconds(prepTime)
                        .build())
                .build();
    }

    private SimulationContent.Part3Content parsePart3(JsonNode part3Node) {
        List<SimulationContent.Question> questions = new ArrayList<>();
        JsonNode questionsNode = part3Node.get("questions");
        
        if (questionsNode != null && questionsNode.isArray()) {
            for (JsonNode node : questionsNode) {
                String id = node.has("id") ? node.get("id").asText() : UUID.randomUUID().toString();
                String questionText = node.get("questionText").asText();
                questions.add(SimulationContent.Question.builder()
                        .id(id)
                        .questionText(questionText)
                        .build());
            }
        }
        
        return SimulationContent.Part3Content.builder()
                .questions(questions)
                .responses(new ArrayList<>())
                .build();
    }
}
