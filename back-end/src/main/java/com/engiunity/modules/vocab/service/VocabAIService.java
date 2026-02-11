package com.engiunity.modules.vocab.service;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.ai.AIResponseFormat;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;
import com.engiunity.modules.ai.service.AIOrchestratorService;
import com.engiunity.modules.ai.service.AIResponseValidator;
import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.entities.VocabProductionHistory;
import com.engiunity.modules.vocab.prompt.VocabPrompts;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Service dedicated to managing AI interactions for the Vocabulary module.
 * It handles prompt engineering and parsing for vocabulary generation, 
 * narratives, and writing evaluations.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VocabAIService {

    private final AIOrchestratorService aiOrchestratorService;
    private final ObjectMapper objectMapper;
    private final VocabPrompts vocabPrompts;
    private final AIResponseValidator aiResponseValidator;

    /**
     * Generates a curated list of vocabulary words for a specific topic and level.
     * 
     * @param userId context for AI configuration.
     * @param topic the general category (e.g., "Work").
     * @param subTopic the specific context (e.g., "Remote Meetings").
     * @param level desired CEFR level (A1-C2).
     * @param count number of words to generate.
     * @param excludedWords list of words to avoid (already learned).
     * @return List of WordEntry objects.
     */
    public List<VocabMasterySession.LearningContent.WordEntry> generateVocabulary(
            String userId, 
            String topic, 
            String subTopic, 
            String level, 
            int count,
            List<String> excludedWords) {

        String prompt = vocabPrompts.getVocabGenerationPrompt(count, topic, subTopic, level, excludedWords);

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.VOCAB_GENERATION)
                .prompt(prompt)
                .responseFormat(AIResponseFormat.JSON)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            return objectMapper.readValue(
                    cleanedContent, 
                    new TypeReference<List<VocabMasterySession.LearningContent.WordEntry>>() {});
        } catch (Exception e) {
            log.error("Failed to parse AI response for vocabulary generation", e);
            throw new RuntimeException("AI generation failed for vocabulary");
        }
    }

    /**
     * Generates an immersion narrative incorporating specific vocabulary.
     * Uses a "Code-Switching" approach (English text + Mixed Vietnamese translation).
     * 
     * @param userId context for AI configuration.
     * @param topic session topic.
     * @param subTopic session sub-topic.
     * @param level session CEFR level.
     * @param words target vocabulary to include.
     * @return ImmersionNarrative containing English and Mixed-Vi versions.
     */
    public VocabMasterySession.LearningContent.ImmersionNarrative generateNarrative(
            String userId, 
            String topic, 
            String subTopic, 
            String level, 
            List<String> words) {

        String prompt = vocabPrompts.getNarrativeGenerationPrompt(topic, subTopic, level, words);

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.NARRATIVE_GENERATION)
                .prompt(prompt)
                .responseFormat(AIResponseFormat.JSON)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            VocabMasterySession.LearningContent.ImmersionNarrative narrative = objectMapper.readValue(
                    cleanedContent, 
                    VocabMasterySession.LearningContent.ImmersionNarrative.class);
            
            narrative.setVersionId(UUID.randomUUID().toString());
            narrative.setCreatedAt(Instant.now());
            return narrative;
        } catch (Exception e) {
            log.error("Failed to parse AI response for narrative generation", e);
            throw new RuntimeException("AI generation failed for narrative");
        }
    }

    /**
     * Evaluates a user's writing attempt for grammar, logic, and vocabulary usage.
     * 
     * @param userId context for AI configuration.
     * @param userDraft the user's written paragraph.
     * @param wordList target vocabulary words.
     * @param level the user's proficiency level.
     * @return AIEvaluation containing scores and insights.
     */
    public VocabProductionHistory.AIEvaluation evaluateWriting(
            String userId, 
            String userDraft, 
            List<String> wordList, 
            String level) {

        String prompt = vocabPrompts.getWritingEvaluationPrompt(level, userDraft, wordList);

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.WRITING_EVALUATION)
                .prompt(prompt)
                .responseFormat(AIResponseFormat.JSON)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            return objectMapper.readValue(
                    cleanedContent, 
                    VocabProductionHistory.AIEvaluation.class);
        } catch (Exception e) {
            log.error("Failed to parse AI response for writing evaluation", e);
            throw new RuntimeException("AI evaluation failed");
        }
    }

    /**
     * Rewrites/Corrects a user's writing draft while maintaining original ideas.
     * 
     * @param userId context for AI configuration.
     * @param userDraft the user's text.
     * @param wordList target words to focus on.
     * @return Corrected text as a string.
     */
    public String rewriteWriting(String userId, String userDraft, List<String> wordList) {
        String prompt = vocabPrompts.getContentRewritePrompt(userDraft, wordList);

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.CONTENT_REWRITE)
                .prompt(prompt)
                .responseFormat(AIResponseFormat.TEXT)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);
        return aiResponse.getContent();
    }
}
