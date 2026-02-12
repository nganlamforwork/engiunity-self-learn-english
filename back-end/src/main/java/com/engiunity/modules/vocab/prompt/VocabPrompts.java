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
    private static final String PATH_EVALUATION = "prompts/vocab/production_evaluation.txt";
    private static final String PATH_REWRITE = "prompts/vocab/content_rewrite.txt";

    /**
     * Data class to hold a split AI prompt (System + User).
     */
    public record PromptBundle(String system, String user) {}

    private PromptBundle loadAndSplit(String path) {
        String content = promptLoader.load(path);
        String system = "";
        String user = content;

        if (content.contains("===SYSTEM===") && content.contains("===USER===")) {
            int systemStart = content.indexOf("===SYSTEM===") + "===SYSTEM===".length();
            int systemEnd = content.indexOf("===USER===");
            int userStart = systemEnd + "===USER===".length();

            system = content.substring(systemStart, systemEnd).trim();
            user = content.substring(userStart).trim();
        }

        return new PromptBundle(system, user);
    }

    /**
     * Prompt for generating vocabulary words based on topic, sub-topic, and level.
     */
    public PromptBundle getVocabGenerationPrompt(int count, String topic, String subTopic, String level, List<String> excludedWords) {
        PromptBundle bundle = loadAndSplit(PATH_VOCAB_GEN);
        return new PromptBundle(
                bundle.system(),
                bundle.user()
                        .replace("{count}", String.valueOf(count))
                        .replace("{topic}", topic)
                        .replace("{subTopic}", subTopic)
                        .replace("{level}", level)
                        .replace("{excludedWords}", String.join(", ", excludedWords))
        );
    }

    /**
     * Prompt for generating a contextual narrative incorporating specific vocabulary.
     */
    public PromptBundle getNarrativeGenerationPrompt(String topic, String subTopic, String level, List<String> words) {
        PromptBundle bundle = loadAndSplit(PATH_NARRATIVE_GEN);
        String wordList = String.join(", ", words);
        return new PromptBundle(
                bundle.system(),
                bundle.user()
                        .replace("{topic}", topic)
                        .replace("{subTopic}", subTopic)
                        .replace("{level}", level)
                        .replace("{wordList}", wordList)
        );
    }

    public PromptBundle getWritingEvaluationPrompt(String level, String userParagraph, List<String> wordList) {
        PromptBundle bundle = loadAndSplit(PATH_EVALUATION);
        String words = String.join(", ", wordList);
        return new PromptBundle(
                bundle.system(),
                bundle.user()
                        .replace("{level}", level)
                        .replace("{userParagraph}", userParagraph)
                        .replace("{wordList}", words)
        );
    }

    /**
     * Prompt for rewriting user writing paragraph.
     */
    public PromptBundle getContentRewritePrompt(String userParagraph, List<String> wordList) {
        PromptBundle bundle = loadAndSplit(PATH_REWRITE);
        String words = String.join(", ", wordList);
        return new PromptBundle(
                bundle.system(),
                bundle.user()
                        .replace("{userParagraph}", userParagraph)
                        .replace("{wordList}", words)
        );
    }
}
