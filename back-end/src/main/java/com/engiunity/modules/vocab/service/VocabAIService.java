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

import java.util.HashMap;
import java.util.List;
import java.util.Map;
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
     */
    public List<VocabMasterySession.LearningContent.WordEntry> generateVocabulary(
            String userId, 
            String topic, 
            String subTopic, 
            String level, 
            int count,
            List<String> excludedWords,
            String sessionId) {

        VocabPrompts.PromptBundle bundle = vocabPrompts.getVocabGenerationPrompt(count, topic, subTopic, level, excludedWords);

        Map<String, String> metadata = new HashMap<>();
        if (sessionId != null) metadata.put("sessionId", sessionId);
        metadata.put("topic", topic);
        if (subTopic != null) metadata.put("subTopic", subTopic);
        metadata.put("level", level);
        metadata.put("vocabCount", String.valueOf(count));

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.VOCAB_GENERATION)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(metadata)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            List<VocabMasterySession.LearningContent.WordEntry> words = objectMapper.readValue(
                    cleanedContent, 
                    new TypeReference<List<VocabMasterySession.LearningContent.WordEntry>>() {});
            
            return words.stream()
                    .map(word -> normalizeWordEntry(word, topic, subTopic, level))
                    .toList();
        } catch (Exception e) {
            log.error("Failed to parse AI response for vocabulary generation", e);
            throw new RuntimeException("AI generation failed for vocabulary");
        }
    }

    private VocabMasterySession.LearningContent.WordEntry normalizeWordEntry(
            VocabMasterySession.LearningContent.WordEntry entry,
            String topic,
            String subTopic,
            String level) {
        if (entry == null) return null;

        if (entry.getWord() == null) entry.setWord("");
        if (entry.getTransliteration() == null) entry.setTransliteration("");
        if (entry.getPos() == null) entry.setPos("");
        
        if (entry.getDefinition() == null) {
            entry.setDefinition(new VocabMasterySession.LearningContent.Translation("", ""));
        } else {
            if (entry.getDefinition().getEn() == null) entry.getDefinition().setEn("");
            if (entry.getDefinition().getVi() == null) entry.getDefinition().setVi("");
        }

        if (entry.getExample() == null) {
            entry.setExample(new VocabMasterySession.LearningContent.Translation("", ""));
        } else {
            if (entry.getExample().getEn() == null) entry.getExample().setEn("");
            if (entry.getExample().getVi() == null) entry.getExample().setVi("");
        }

        // Add metadata to the entry itself
        entry.setTopic(topic);
        entry.setSubTopic(subTopic);
        entry.setLevel(level);

        return entry;
    }

    /**
     * Generates a contextual narrative incorporating specific vocabulary.
     */
    public VocabMasterySession.LearningContent.ContextualNarrative generateNarrative(
            String userId, 
            String topic, 
            String subTopic, 
            String level, 
            List<String> words,
            String sessionId) {

        VocabPrompts.PromptBundle bundle = vocabPrompts.getNarrativeGenerationPrompt(topic, subTopic, level, words);

        Map<String, String> metadata = new HashMap<>();
        if (sessionId != null) metadata.put("sessionId", sessionId);
        metadata.put("topic", topic);
        if (subTopic != null) metadata.put("subTopic", subTopic);
        metadata.put("level", level);
        metadata.put("vocabList", String.join(", ", words));

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.NARRATIVE_GENERATION)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(metadata)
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
     */
    public VocabProductionHistory.AIEvaluation evaluateWriting(
            String userId, 
            String userParagraph, 
            List<String> wordList, 
            String level,
            String sessionId) {

        VocabPrompts.PromptBundle bundle = vocabPrompts.getWritingEvaluationPrompt(level, userParagraph, wordList);

        Map<String, String> metadata = new HashMap<>();
        if (sessionId != null) metadata.put("sessionId", sessionId);
        metadata.put("level", level);
        metadata.put("vocabList", String.join(", ", wordList));

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.WRITING_EVALUATION)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.JSON)
                .metadata(metadata)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);
        String cleanedContent = aiResponseValidator.cleanJsonResponse(aiResponse.getContent());

        try {
            VocabProductionHistory.AIEvaluation evaluation = objectMapper.readValue(
                    cleanedContent, 
                    VocabProductionHistory.AIEvaluation.class);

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
     */
    public String rewriteWriting(String userId, String userParagraph, List<String> wordList, String sessionId) {
        VocabPrompts.PromptBundle bundle = vocabPrompts.getContentRewritePrompt(userParagraph, wordList);

        Map<String, String> metadata = new HashMap<>();
        if (sessionId != null) metadata.put("sessionId", sessionId);
        metadata.put("vocabList", String.join(", ", wordList));

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.CONTENT_REWRITE)
                .systemInstruction(bundle.system())
                .prompt(bundle.user())
                .responseFormat(AIResponseFormat.TEXT)
                .metadata(metadata)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);
        return aiResponse.getContent();
    }
}
