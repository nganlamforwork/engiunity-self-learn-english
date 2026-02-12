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

        VocabPrompts.PromptBundle bundle = vocabPrompts.getVocabGenerationPrompt(count, topic, subTopic, level, excludedWords);

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.VOCAB_GENERATION)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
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
     * Generates a contextual narrative incorporating specific vocabulary.
     * Uses a "Code-Switching" approach (English text + Mixed Vietnamese translation).
     * 
     * @param userId context for AI configuration.
     * @param topic session topic.
     * @param subTopic session sub-topic.
     * @param level session CEFR level.
     * @param words target vocabulary to include.
     * @return ContextualNarrative containing English and Mixed-Vi versions.
     */
    public VocabMasterySession.LearningContent.ContextualNarrative generateNarrative(
            String userId, 
            String topic, 
            String subTopic, 
            String level, 
            List<String> words) {

        VocabPrompts.PromptBundle bundle = vocabPrompts.getNarrativeGenerationPrompt(topic, subTopic, level, words);

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.NARRATIVE_GENERATION)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            VocabMasterySession.LearningContent.ContextualNarrative narrative = objectMapper.readValue(
                    cleanedContent, 
                    VocabMasterySession.LearningContent.ContextualNarrative.class);
            
            narrative.setVersionId(UUID.randomUUID().toString());
            narrative.setCreatedAt(System.currentTimeMillis());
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
            String userParagraph, 
            List<String> wordList, 
            String level) {

        VocabPrompts.PromptBundle bundle = vocabPrompts.getWritingEvaluationPrompt(level, userParagraph, wordList);

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.WRITING_EVALUATION)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            VocabProductionHistory.AIEvaluation evaluation = objectMapper.readValue(
                    cleanedContent, 
                    VocabProductionHistory.AIEvaluation.class);

            // If score is good enough (>= 80), we can skip showing the refined version to focus on their achievement
            if (evaluation.getScore() >= 80) {
                evaluation.setRefinedVersion(null);
            }

            return evaluation;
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
    public String rewriteWriting(String userId, String userParagraph, List<String> wordList) {
        VocabPrompts.PromptBundle bundle = vocabPrompts.getContentRewritePrompt(userParagraph, wordList);

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.CONTENT_REWRITE)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.TEXT)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);
        return aiResponse.getContent();
    }
}
