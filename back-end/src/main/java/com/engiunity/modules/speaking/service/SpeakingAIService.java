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
import lombok.Builder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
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

    @lombok.Value
    @Builder
    public static class FinalGradingResult {
        Map<Integer, SimulationContent.PartGrading> parts;
        GradingSummary summary;
    }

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
                        "id", request.getId() != null ? request.getId() : "",
                        "selectedParts", request.getSelectedParts().keySet().toString(),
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

    /**
     * Grades a single part using AI (PER_PART mode).
     *
     * @param userId User ID for AI usage tracking
     * @param partNumber Part number (1, 2, or 3)
     * @param topic Topic for this part
     * @param questionsAndResponses Formatted string of questions and user responses
     * @return PartGrading object with scores and feedback
     */
    public SimulationContent.PartGrading gradePartPerPart(
            String userId,
            String id,
            List<Integer> selectedParts,
            Integer partNumber,
            String topic,
            String questionsAndResponses) {
        
        log.info("Grading Part {} for user: {} using PER_PART mode", partNumber, userId);

        SpeakingPrompts.PromptBundle bundle = speakingPrompts.getGradingPerPartPrompt(
                partNumber,
                topic,
                questionsAndResponses
        );

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.SPEAKING_GRADING_PER_PART)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(Map.of(
                        "id", id != null ? id : "",
                        "selectedParts", selectedParts != null ? selectedParts.toString() : "[]",
                        "partNumber", String.valueOf(partNumber),
                        "topic", topic != null ? topic : ""
                ))
                .build();

        AIResponse aiResponse = aiOrchestrator.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            JsonNode root = objectMapper.readTree(cleanedContent);
            return parsePartGrading(root);
        } catch (Exception e) {
            log.error("Failed to parse grading response for Part {}: {}", partNumber, cleanedContent, e);
            throw new RuntimeException("AI grading failed for Part " + partNumber, e);
        }
    }

    /**
     * Generates example responses for a specific part.
     */
    public SimulationContent.SuggestedVersion generateExampleResponses(
            String userId,
            String sessionId,
            Integer partNumber,
            String mode,
            Double targetIncrement,
            String topic,
            String contextQuestions,
            String userResponses,
            Double currentBand) {
        
        log.info("Generating example responses for Part {} (Mode: {}) for user: {}", partNumber, mode, userId);

        SpeakingPrompts.PromptBundle bundle = speakingPrompts.getExampleResponsePrompt(
                partNumber, mode, targetIncrement, topic, contextQuestions, userResponses, currentBand
        );

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.SPEAKING_EXAMPLE_RESPONSE_GEN)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(Map.of(
                        "sessionId", sessionId != null ? sessionId : "",
                        "partNumber", String.valueOf(partNumber),
                        "bandIncrement", String.valueOf(targetIncrement),
                        "mode", mode
                ))
                .build();

        AIResponse response = aiOrchestrator.generateContent(userId, aiRequest);
        String cleanedContent = response.getContent().replaceAll("```json|```", "").trim();

        try {
            JsonNode root = objectMapper.readTree(cleanedContent);
            // Always derive band from currentBand + targetIncrement to avoid AI drift and FE confusion
            double computedBand = (currentBand != null ? currentBand + targetIncrement : 7.0);

            List<SimulationContent.SuggestedResponseItem> items = new ArrayList<>();
            if (root.has("responses") && root.get("responses").isArray()) {
                for (JsonNode node : root.get("responses")) {
                    items.add(SimulationContent.SuggestedResponseItem.builder()
                            .questionId(node.has("questionId") ? node.get("questionId").asText() : null)
                            .content(node.get("content").asText())
                            .explanation(parseExplanation(node.get("explanation")))
                            .build());
                }
            }

            return SimulationContent.SuggestedVersion.builder()
                    .bandScore(computedBand)
                    .targetBandIncrement(targetIncrement)
                    .type(mode)
                    .generatedAt(System.currentTimeMillis())
                    .responses(items)
                    .build();

        } catch (Exception e) {
            log.error("Failed to parse example response JSON for Part {}: {}", partNumber, cleanedContent, e);
            throw new RuntimeException("AI generation failed to return valid JSON", e);
        }
    }

    /**
     * Generates example responses for all parts in one go (Final Mode).
     */
    public Map<Integer, SimulationContent.SuggestedVersion> generateAllExampleResponsesFinal(
            String userId,
            String sessionId,
            List<Integer> selectedParts,
            String part1Topic,
            String part2And3Topic,
            String part1Questions,
            String part1Responses,
            String part2CueCard,
            String part2Response,
            String part3Questions,
            String part3Responses,
            Double currentOverallBand,
            Double targetIncrement,
            String mode) {
        
        log.info("Generating all example responses for user: {} using FINAL mode with target increment: {} and mode: {}", userId, targetIncrement, mode);

        SpeakingPrompts.PromptBundle bundle = speakingPrompts.getExampleResponseFinalPrompt(
                selectedParts, part1Topic, part2And3Topic, 
                part1Questions, part1Responses, part2CueCard, part2Response, 
                part3Questions, part3Responses, currentOverallBand, targetIncrement, mode
        );

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.SPEAKING_EXAMPLE_RESPONSE_GEN)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(Map.of(
                        "sessionId", sessionId != null ? sessionId : "",
                        "partSelect", selectedParts.toString(),
                        "bandIncrement", String.valueOf(targetIncrement),
                        "mode", mode
                ))
                .build();

        AIResponse response = aiOrchestrator.generateContent(userId, aiRequest);
        String cleanedContent = response.getContent().replaceAll("```json|```", "").trim();

        try {
            JsonNode root = objectMapper.readTree(cleanedContent);
            JsonNode partsNode = root.get("parts");
            Map<Integer, SimulationContent.SuggestedVersion> resultMap = new HashMap<>();

            if (partsNode != null) {
                Iterator<Map.Entry<String, JsonNode>> fields = partsNode.fields();
                while (fields.hasNext()) {
                    Map.Entry<String, JsonNode> entry = fields.next();
                    String key = entry.getKey();
                    
                    Integer partNum;
                    try {
                        // Handle both "1" and "part1"
                        partNum = Integer.parseInt(key.replace("part", ""));
                    } catch (NumberFormatException e) {
                        log.warn("Skipping unknown part key in AI response: {}", key);
                        continue;
                    }
                    
                    JsonNode partContainer = entry.getValue();
                    // Always derive band from currentOverallBand + targetIncrement to avoid AI drift and FE confusion
                    double computedBand = (currentOverallBand != null ? currentOverallBand + targetIncrement : 7.0);

                    List<SimulationContent.SuggestedResponseItem> items = new ArrayList<>();
                    if (partContainer.has("responses") && partContainer.get("responses").isArray()) {
                        for (JsonNode node : partContainer.get("responses")) {
                            items.add(SimulationContent.SuggestedResponseItem.builder()
                                    .questionId(node.has("questionId") ? node.get("questionId").asText() : null)
                                    .content(node.get("content").asText())
                                    .explanation(parseExplanation(node.get("explanation")))
                                    .build());
                        }
                    }

                    resultMap.put(partNum, SimulationContent.SuggestedVersion.builder()
                            .bandScore(computedBand)
                            .targetBandIncrement(targetIncrement)
                            .type(mode)
                            .generatedAt(System.currentTimeMillis())
                            .responses(items)
                            .build());
                }
            }
            return resultMap;

        } catch (Exception e) {
            log.error("Failed to parse FINAL example response JSON for user {}: {}", userId, cleanedContent, e);
            throw new RuntimeException("AI generation failed to return valid JSON", e);
        }
    }

    /**
     * Grades all parts together using AI (FINAL mode).
     *
     * @return FinalGradingResult containing per-part results and overall summary
     */
    public FinalGradingResult gradeAllPartsFinal(
            String userId,
            String id,
            List<Integer> selectedParts,
            String part1Topic,
            String part2And3Topic,
            String part1QuestionsAndResponses,
            String part2CueCard,
            String part2Response,
            String part3QuestionsAndResponses) {
        
        log.info("Grading all parts for user: {} using FINAL mode", userId);

        SpeakingPrompts.PromptBundle bundle = speakingPrompts.getGradingFinalPrompt(
                selectedParts,
                part1Topic,
                part2And3Topic,
                part1QuestionsAndResponses,
                part2CueCard,
                part2Response,
                part3QuestionsAndResponses
        );

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.SPEAKING_GRADING_FINAL)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(Map.of(
                        "id", id != null ? id : "",
                        "selectedParts", selectedParts != null ? selectedParts.toString() : "[]",
                        "part1Topic", part1Topic != null ? part1Topic : "",
                        "part2And3Topic", part2And3Topic != null ? part2And3Topic : ""
                ))
                .build();

        AIResponse aiResponse = aiOrchestrator.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            JsonNode root = objectMapper.readTree(cleanedContent);
            Map<Integer, SimulationContent.PartGrading> gradingMap = new HashMap<>();
            
            JsonNode partsNode = root.get("parts");
            if (partsNode != null) {
                for (int i = 1; i <= 3; i++) {
                    String partKey = String.valueOf(i);
                    if (partsNode.has(partKey)) {
                        SimulationContent.PartGrading grading = parsePartGrading(partsNode.get(partKey));
                        gradingMap.put(i, grading);
                    }
                }
            }

            GradingSummary summary = null;
            if (root.has("summary")) {
                JsonNode summaryNode = root.get("summary");
                List<String> improvements = new ArrayList<>();
                if (summaryNode.has("improvementPriorities") && summaryNode.get("improvementPriorities").isArray()) {
                    for (JsonNode imp : summaryNode.get("improvementPriorities")) {
                        improvements.add(imp.asText());
                    }
                }
                
                summary = GradingSummary.builder()
                        .strongestCriterion(summaryNode.has("strongestCriterion") ? summaryNode.get("strongestCriterion").asText() : null)
                        .weakestCriterion(summaryNode.has("weakestCriterion") ? summaryNode.get("weakestCriterion").asText() : null)
                        .improvementPriorities(improvements)
                        .build();
            }
            
            return FinalGradingResult.builder()
                    .parts(gradingMap)
                    .summary(summary)
                    .build();
        } catch (Exception e) {
            log.error("Failed to parse final grading response: {}", cleanedContent, e);
            throw new RuntimeException("AI grading failed for final assessment", e);
        }
    }

    /**
     * Parses a PartGrading object from JSON.
     */
    private SimulationContent.PartGrading parsePartGrading(JsonNode node) throws JsonProcessingException {
        SimulationContent.PartGrading.PartGradingBuilder builder = SimulationContent.PartGrading.builder();
        
        // partNumber is no longer stored in PartGrading but we accept it from AI for debugging
        
        if (node.has("overallBand")) {
            builder.overallBand(node.get("overallBand").asDouble());
        }
        
        if (node.has("criteria")) {
            builder.criteria(parseCriteriaScores(node.get("criteria")));
        }
        
        if (node.has("vietnameseDetection")) {
            builder.vietnameseDetection(parseVietnameseDetection(node.get("vietnameseDetection")));
        }
        
        if (node.has("generalFeedback")) {
            builder.generalFeedback(node.get("generalFeedback").asText());
        }
        
        builder.gradedAt(System.currentTimeMillis());
        
        return builder.build();
    }

    private SimulationContent.CriteriaScores parseCriteriaScores(JsonNode node) {
        return SimulationContent.CriteriaScores.builder()
                .fluencyCoherence(parseCriterionScore(node.get("fluencyCoherence")))
                .lexicalResource(parseCriterionScore(node.get("lexicalResource")))
                .grammar(parseCriterionScore(node.get("grammar")))
                .build();
    }

    private SimulationContent.CriterionScore parseCriterionScore(JsonNode node) {
        if (node == null) return null;
        
        List<String> strengths = new ArrayList<>();
        if (node.has("strengths") && node.get("strengths").isArray()) {
            for (JsonNode strength : node.get("strengths")) {
                strengths.add(strength.asText());
            }
        }
        
        List<String> improvements = new ArrayList<>();
        if (node.has("improvements") && node.get("improvements").isArray()) {
            for (JsonNode improvement : node.get("improvements")) {
                improvements.add(improvement.asText());
            }
        }
        
        return SimulationContent.CriterionScore.builder()
                .score(node.has("score") ? node.get("score").asDouble() : 0.0)
                .feedback(node.has("feedback") ? node.get("feedback").asText() : "")
                .strengths(strengths)
                .improvements(improvements)
                .build();
    }

    private SimulationContent.VietnameseDetection parseVietnameseDetection(JsonNode node) {
        if (node == null) return null;
        
        List<String> vietnameseWords = new ArrayList<>();
        if (node.has("vietnameseWords") && node.get("vietnameseWords").isArray()) {
            for (JsonNode word : node.get("vietnameseWords")) {
                vietnameseWords.add(word.asText());
            }
        }
        
        return SimulationContent.VietnameseDetection.builder()
                .vietnameseWords(vietnameseWords)
                .vietnameseWordCount(node.has("vietnameseWordCount") ? node.get("vietnameseWordCount").asInt() : 0)
                .totalWords(node.has("totalWords") ? node.get("totalWords").asInt() : 0)
                .penaltyApplied(node.has("penaltyApplied") ? node.get("penaltyApplied").asDouble() : 0.0)
                .feedback(node.has("feedback") ? node.get("feedback").asText() : "")
                .build();
    }

    private List<String> parseExplanation(JsonNode node) {
        List<String> list = new ArrayList<>();
        if (node == null || node.isNull()) return list;
        
        if (node.isArray()) {
            for (JsonNode item : node) {
                list.add(item.asText());
            }
        } else {
            // Fallback for string
            String text = node.asText();
            if (text != null && !text.isBlank()) {
                list.add(text);
            }
        }
        return list;
    }
}
