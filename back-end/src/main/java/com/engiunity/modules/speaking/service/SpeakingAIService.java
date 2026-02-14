package com.engiunity.modules.speaking.service;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;
import com.engiunity.modules.ai.service.AIOrchestratorService;
import com.engiunity.modules.speaking.dtos.QuestionGenerationRequest;
import com.engiunity.modules.speaking.dtos.QuestionGenerationResponse;
import com.engiunity.modules.speaking.entities.SpeakingSimulationSession.*;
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

    /**
     * Generates IELTS Speaking questions for selected parts using AI.
     *
     * @param userId User ID for AI usage tracking
     * @param request Question generation configuration
     * @return Generated content with token usage information
     */
    public QuestionGenerationResponse generateQuestions(String userId, QuestionGenerationRequest request) {
        SimulationContent.SimulationContentBuilder contentBuilder = SimulationContent.builder();

        int totalInputTokens = 0;
        int totalOutputTokens = 0;

        // Generate Part 1 if selected
        if (Boolean.TRUE.equals(request.getSelectedParts().get(1))) {
            AIResponse part1Response = generatePart1Questions(userId, request.getPart1Topic(), request.getPart1Subtopic());
            contentBuilder.part1(parsePart1Content(part1Response.getContent()));
            totalInputTokens += part1Response.getInputTokens();
            totalOutputTokens += part1Response.getOutputTokens();
        }

        // Generate Part 2 if selected
        if (Boolean.TRUE.equals(request.getSelectedParts().get(2))) {
            AIResponse part2Response = generatePart2CueCard(userId, request.getPart2And3Topic(), request.getPart2And3Subtopic());
            contentBuilder.part2(parsePart2Content(part2Response.getContent()));
            totalInputTokens += part2Response.getInputTokens();
            totalOutputTokens += part2Response.getOutputTokens();
        }

        // Generate Part 3 if selected (context-aware from Part 2)
        if (Boolean.TRUE.equals(request.getSelectedParts().get(3))) {
            String part2Context = contentBuilder.build().getPart2() != null
                    ? contentBuilder.build().getPart2().getCueCard().getBulletPoints().toString()
                    : "";
            
            AIResponse part3Response = generatePart3Questions(
                userId, 
                request.getPart2And3Topic(), 
                request.getPart2And3Subtopic(),
                part2Context
            );
            contentBuilder.part3(parsePart3Content(part3Response.getContent()));
            totalInputTokens += part3Response.getInputTokens();
            totalOutputTokens += part3Response.getOutputTokens();
        }

        return QuestionGenerationResponse.builder()
                .content(contentBuilder.build())
                .inputTokens(totalInputTokens)
                .outputTokens(totalOutputTokens)
                .totalTokens(totalInputTokens + totalOutputTokens)
                .build();
    }

    private AIResponse generatePart1Questions(String userId, String topic, String subtopic) {
        String prompt = buildPart1Prompt(topic, subtopic);
        
        Map<String, String> metadata = new HashMap<>();
        metadata.put("part", "1");
        metadata.put("topic", topic != null ? topic : "General");
        if (subtopic != null) {
            metadata.put("subtopic", subtopic);
        }

        AIRequest aiRequest = AIRequest.builder()
                .prompt(prompt)
                .feature(AIFeature.SPEAKING_QUESTION_GEN)
                .metadata(metadata)
                .build();

        return aiOrchestrator.generateContent(userId, aiRequest);
    }

    private AIResponse generatePart2CueCard(String userId, String topic, String subtopic) {
        String prompt = buildPart2Prompt(topic, subtopic);
        
        Map<String, String> metadata = new HashMap<>();
        metadata.put("part", "2");
        metadata.put("topic", topic != null ? topic : "General");
        if (subtopic != null) {
            metadata.put("subtopic", subtopic);
        }

        AIRequest aiRequest = AIRequest.builder()
                .prompt(prompt)
                .feature(AIFeature.SPEAKING_QUESTION_GEN)
                .metadata(metadata)
                .build();

        return aiOrchestrator.generateContent(userId, aiRequest);
    }

    private AIResponse generatePart3Questions(String userId, String topic, String subtopic, String part2Context) {
        String prompt = buildPart3Prompt(topic, subtopic, part2Context);
        
        Map<String, String> metadata = new HashMap<>();
        metadata.put("part", "3");
        metadata.put("topic", topic != null ? topic : "General");
        if (subtopic != null) {
            metadata.put("subtopic", subtopic);
        }

        AIRequest aiRequest = AIRequest.builder()
                .prompt(prompt)
                .feature(AIFeature.SPEAKING_QUESTION_GEN)
                .metadata(metadata)
                .build();

        return aiOrchestrator.generateContent(userId, aiRequest);
    }

    private String buildPart1Prompt(String topic, String subtopic) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Generate 8 IELTS Speaking Part 1 questions");
        
        if (topic != null && !topic.isEmpty()) {
            prompt.append(" about the topic: ").append(topic);
            if (subtopic != null && !subtopic.isEmpty()) {
                prompt.append(" (specifically focusing on: ").append(subtopic).append(")");
            }
        } else {
            prompt.append(" on general everyday topics");
        }
        
        prompt.append(".\n\n");
        prompt.append("Requirements:\n");
        prompt.append("- Generate exactly 8 questions\n");
        prompt.append("- Questions should be simple and personal\n");
        prompt.append("- Expected answer length: 1-3 sentences per question\n");
        prompt.append("- Mix of present, past, and preference questions\n");
        prompt.append("- Questions should feel natural and conversational\n\n");
        prompt.append("Return ONLY a JSON array of objects with this structure:\n");
        prompt.append("[{\"id\": \"q1\", \"questionText\": \"Do you work or are you a student?\"}, ...]\n");
        
        return prompt.toString();
    }

    private String buildPart2Prompt(String topic, String subtopic) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Generate an IELTS Speaking Part 2 cue card");
        
        if (topic != null && !topic.isEmpty()) {
            prompt.append(" about the topic: ").append(topic);
            if (subtopic != null && !subtopic.isEmpty()) {
                prompt.append(" (specifically focusing on: ").append(subtopic).append(")");
            }
        } else {
            prompt.append(" on a common IELTS topic");
        }
        
        prompt.append(".\n\n");
        prompt.append("Requirements:\n");
        prompt.append("- Create a descriptive task (e.g., 'Describe a person who...', 'Talk about a time when...')\n");
        prompt.append("- Include 4-5 bullet points starting with 'You should say:'\n");
        prompt.append("- Bullet points should guide the speaker's response\n");
        prompt.append("- End with 'And explain...' as the final bullet point\n");
        prompt.append("- Preparation time: 60 seconds\n\n");
        prompt.append("Return ONLY a JSON object with this structure:\n");
        prompt.append("{\n");
        prompt.append("  \"instructions\": \"You should say:\",\n");
        prompt.append("  \"bulletPoints\": [\"What this person is\", \"How you met them\", ...],\n");
        prompt.append("  \"preparationTimeSeconds\": 60\n");
        prompt.append("}\n");
        
        return prompt.toString();
    }

    private String buildPart3Prompt(String topic, String subtopic, String part2Context) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Generate 6 IELTS Speaking Part 3 questions");
        
        if (topic != null && !topic.isEmpty()) {
            prompt.append(" related to the topic: ").append(topic);
            if (subtopic != null && !subtopic.isEmpty()) {
                prompt.append(" (").append(subtopic).append(")");
            }
        }
        
        if (part2Context != null && !part2Context.isEmpty()) {
            prompt.append("\n\nContext from Part 2: ").append(part2Context);
        }
        
        prompt.append(".\n\n");
        prompt.append("Requirements:\n");
        prompt.append("- Generate exactly 6 questions\n");
        prompt.append("- Questions should be more abstract and analytical than Part 1\n");
        prompt.append("- Focus on opinions, comparisons, predictions, and societal issues\n");
        prompt.append("- Expected answer length: 3-5 sentences per question\n");
        prompt.append("- Questions should naturally extend from the Part 2 topic\n");
        prompt.append("- Use question starters like: 'Why do you think...', 'How has...', 'Do you believe...'\n\n");
        prompt.append("Return ONLY a JSON array of objects with this structure:\n");
        prompt.append("[{\"id\": \"q1\", \"questionText\": \"Why do people need role models?\"}, ...]\n");
        
        return prompt.toString();
    }

    private SimulationContent.Part1Content parsePart1Content(String jsonResponse) {
        try {
            JsonNode root = objectMapper.readTree(jsonResponse);
            List<SimulationContent.Question> questions = new ArrayList<>();
            
            if (root.isArray()) {
                for (JsonNode node : root) {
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
        } catch (JsonProcessingException e) {
            log.error("Failed to parse Part 1 AI response", e);
            throw new RuntimeException("Failed to parse AI response for Part 1", e);
        }
    }

    private SimulationContent.Part2Content parsePart2Content(String jsonResponse) {
        try {
            JsonNode root = objectMapper.readTree(jsonResponse);
            
            String instructions = root.has("instructions") 
                    ? root.get("instructions").asText() 
                    : "You should say:";
            
            List<String> bulletPoints = new ArrayList<>();
            if (root.has("bulletPoints") && root.get("bulletPoints").isArray()) {
                for (JsonNode bullet : root.get("bulletPoints")) {
                    bulletPoints.add(bullet.asText());
                }
            }
            
            int prepTime = root.has("preparationTimeSeconds") 
                    ? root.get("preparationTimeSeconds").asInt() 
                    : 60;
            
            SimulationContent.CueCard cueCard = SimulationContent.CueCard.builder()
                    .instructions(instructions)
                    .bulletPoints(bulletPoints)
                    .preparationTimeSeconds(prepTime)
                    .build();
            
            return SimulationContent.Part2Content.builder()
                    .cueCard(cueCard)
                    .build();
        } catch (JsonProcessingException e) {
            log.error("Failed to parse Part 2 AI response", e);
            throw new RuntimeException("Failed to parse AI response for Part 2", e);
        }
    }

    private SimulationContent.Part3Content parsePart3Content(String jsonResponse) {
        try {
            JsonNode root = objectMapper.readTree(jsonResponse);
            List<SimulationContent.Question> questions = new ArrayList<>();
            
            if (root.isArray()) {
                for (JsonNode node : root) {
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
        } catch (JsonProcessingException e) {
            log.error("Failed to parse Part 3 AI response", e);
            throw new RuntimeException("Failed to parse AI response for Part 3", e);
        }
    }
}
