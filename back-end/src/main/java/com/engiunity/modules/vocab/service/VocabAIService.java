package com.engiunity.modules.vocab.service;

import com.engiunity.common.ai.AIFeature;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;
import com.engiunity.modules.ai.service.AIOrchestratorService;
import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.entities.VocabProductionHistory;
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

        String prompt = String.format("""
            Generate %d vocabulary words for the topic "%s" and sub-topic "%s" at CEFR level %s.
            
            For each word provide:
            1. Word and part of speech
            2. Transliteration (IPA phonetic notation)
            3. English-to-English definition (detailed)
            4. Vietnamese translation (concise)
            5. English example sentence with word in context
            6. Vietnamese translation of the example sentence
            
            Exclude these words: %s
            
            Return ONLY as a JSON array with structure:
            [
              {
                "word": "word",
                "transliteration": "IPA",
                "pos": "Noun/Verb/...",
                "definition": { "en": "...", "vi": "..." },
                "example": { "en": "...", "vi": "..." }
              }
            ]
            """, 
            count, topic, subTopic, level, String.join(", ", excludedWords));

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.VOCAB_GENERATION)
                .prompt(prompt)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);

        try {
            return objectMapper.readValue(
                    aiResponse.getContent(), 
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

        String wordList = String.join(", ", words);
        String prompt = String.format("""
            Write a coherent 150-250 word paragraph about "%s - %s" at CEFR %s that naturally incorporates ALL of these words:
            %s
            
            Requirements:
            - Natural narrative flow
            - All words used in appropriate context
            - Engaging storytelling
            - Appropriate complexity for %s
            
            Then provide a Vietnamese translation where the target English words are NOT translated (code-switching approach).
            
            Return ONLY as a JSON object with structure:
            {
              "textEn": "...",
              "textMixedVi": "..."
            }
            """, 
            topic, subTopic, level, wordList, level);

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.NARRATIVE_GENERATION)
                .prompt(prompt)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);

        try {
            VocabMasterySession.LearningContent.ImmersionNarrative narrative = objectMapper.readValue(
                    aiResponse.getContent(), 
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

        String words = String.join(", ", wordList);
        String prompt = String.format("""
            Evaluate this English paragraph written by a %s learner:
            
            %s
            
            Target vocabulary: %s
            
            Provide:
            1. Overall score (0-100)
            2. Grammar errors with line numbers
            3. Logic and coherence feedback
            4. Vocabulary integration analysis (correct usage, mistakes)
            
            Return ONLY as structured JSON:
            {
              "score": 85,
              "grammarCheck": ["Line..."],
              "logicConsistency": "...",
              "vocabularyIntegration": ["..."]
            }
            """, 
            level, userDraft, words);

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.WRITING_EVALUATION)
                .prompt(prompt)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);

        try {
            return objectMapper.readValue(
                    aiResponse.getContent(), 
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
        String words = String.join(", ", wordList);
        String prompt = String.format("""
            Rewrite this paragraph to be grammatically perfect and logically coherent while preserving the author's original ideas and intent:
            
            %s
            
            Ensure all target words are used correctly: %s
            
            Return ONLY the corrected text.
            """, 
            userDraft, words);

        AIRequest aiRequest = AIRequest.builder()
                .feature(AIFeature.CONTENT_REWRITE)
                .prompt(prompt)
                .build();

        AIResponse aiResponse = aiOrchestratorService.generateContent(userId, aiRequest);
        return aiResponse.getContent();
    }
}
