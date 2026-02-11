package com.engiunity.modules.vocab.prompt;

import com.engiunity.modules.ai.service.AIPromptLoader;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Component that provides formatted AI prompts for the Vocab Mastery module.
 * Prompts are loaded from external resource files via the shared AIPromptLoader.
 */
@Component
@RequiredArgsConstructor
public class VocabPrompts {

    private final AIPromptLoader promptLoader;

    private static final String PATH_VOCAB_GEN = "prompts/vocab/vocab_generation.txt";
    private static final String PATH_NARRATIVE_GEN = "prompts/vocab/narrative_generation.txt";
    private static final String PATH_EVALUATION = "prompts/vocab/writing_evaluation.txt";
    private static final String PATH_REWRITE = "prompts/vocab/content_rewrite.txt";

    /**
     * Prompt for generating vocabulary words based on topic, sub-topic, and level.
     */
    public String getVocabGenerationPrompt(int count, String topic, String subTopic, String level, List<String> excludedWords) {
        String template = promptLoader.load(PATH_VOCAB_GEN);
        return template
                .replace("{count}", String.valueOf(count))
                .replace("{topic}", topic)
                .replace("{subTopic}", subTopic)
                .replace("{level}", level)
                .replace("{excludedWords}", String.join(", ", excludedWords));
    }

    /**
     * Prompt for generating an immersion narrative incorporating specific vocabulary.
     */
    public String getNarrativeGenerationPrompt(String topic, String subTopic, String level, List<String> words) {
        String template = promptLoader.load(PATH_NARRATIVE_GEN);
        String wordList = String.join(", ", words);
        return template
                .replace("{topic}", topic)
                .replace("{subTopic}", subTopic)
                .replace("{level}", level)
                .replace("{wordList}", wordList);
    }

    /**
     * Prompt for evaluating user writing.
     */
    public String getWritingEvaluationPrompt(String level, String userDraft, List<String> wordList) {
        String template = promptLoader.load(PATH_EVALUATION);
        String words = String.join(", ", wordList);
        return template
                .replace("{level}", level)
                .replace("{userDraft}", userDraft)
                .replace("{wordList}", words);
    }

    /**
     * Prompt for rewriting user writing draft.
     */
    public String getContentRewritePrompt(String userDraft, List<String> wordList) {
        String template = promptLoader.load(PATH_REWRITE);
        String words = String.join(", ", wordList);
        return template
                .replace("{userDraft}", userDraft)
                .replace("{wordList}", words);
    }
}
