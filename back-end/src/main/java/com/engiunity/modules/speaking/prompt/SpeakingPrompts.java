package com.engiunity.modules.speaking.prompt;

import com.engiunity.modules.ai.service.AIPromptLoader;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Component that provides formatted AI prompts for the Speaking Simulation module.
 * Prompts are loaded from external resource files via the shared AIPromptLoader.
 */
@Component
@RequiredArgsConstructor
public class SpeakingPrompts {

    private final AIPromptLoader promptLoader;

    private static final String PATH_QUESTION_GEN = "prompts/speaking/question_generation.txt";
    private static final String PATH_GRADING_PER_PART = "prompts/speaking/grading_per_part.txt";
    private static final String PATH_GRADING_FINAL = "prompts/speaking/grading_final.txt";
    private static final String PATH_EXAMPLE_RESPONSE_GEN = "prompts/speaking/example_response_generation.txt";
    private static final String PATH_EXAMPLE_RESPONSE_FINAL = "prompts/speaking/example_response_final.txt";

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
     * Prompt for generating IELTS Speaking questions for multiple parts.
     */
    public PromptBundle getQuestionGenerationPrompt(
            Map<Integer, Boolean> selectedParts,
            String part1Topic,
            String part1Subtopic,
            String part2And3Topic,
            String part2And3Subtopic) {

        PromptBundle bundle = loadAndSplit(PATH_QUESTION_GEN);
        
        List<String> partsList = selectedParts.entrySet().stream()
                .filter(Map.Entry::getValue)
                .map(e -> String.valueOf(e.getKey()))
                .collect(Collectors.toList());

        String partsRequested = String.join(", ", partsList);
        
        String p1TopicStr = (part1Topic != null) ? part1Topic : "";
        String p1SubtopicStr = (part1Subtopic != null && !part1Subtopic.isEmpty()) ? " (" + part1Subtopic + ")" : "";
        
        String p23TopicStr = (part2And3Topic != null) ? part2And3Topic : "";
        String p23SubtopicStr = (part2And3Subtopic != null && !part2And3Subtopic.isEmpty()) ? " (" + part2And3Subtopic + ")" : "";

        return new PromptBundle(
                bundle.system(),
                bundle.user()
                        .replace("{parts}", partsRequested)
                        .replace("{part1Topic}", p1TopicStr + p1SubtopicStr)
                        .replace("{part2And3Topic}", p23TopicStr + p23SubtopicStr)
        );
    }

    /**
     * Prompt for grading a single part (PER_PART mode).
     */
    public PromptBundle getGradingPerPartPrompt(
            Integer partNumber,
            String topic,
            String questionsAndResponses) {
        
        PromptBundle bundle = loadAndSplit(PATH_GRADING_PER_PART);
        
        return new PromptBundle(
                bundle.system()
                        .replace("{partNumber}", String.valueOf(partNumber)),
                bundle.user()
                        .replace("{partNumber}", String.valueOf(partNumber))
                        .replace("{topic}", topic != null ? topic : "")
                        .replace("{questionsAndResponses}", questionsAndResponses != null ? questionsAndResponses : "")
        );
    }

    /**
     * Prompt for grading all parts together (FINAL mode).
     */
    public PromptBundle getGradingFinalPrompt(
            List<Integer> selectedParts,
            String part1Topic,
            String part2And3Topic,
            String part1QuestionsAndResponses,
            String part2CueCard,
            String part2Response,
            String part3QuestionsAndResponses) {
        
        PromptBundle bundle = loadAndSplit(PATH_GRADING_FINAL);
        
        String partsRequested = selectedParts.stream()
                .map(String::valueOf)
                .collect(Collectors.joining(", "));

        return new PromptBundle(
                bundle.system(),
                bundle.user()
                        .replace("{selectedParts}", partsRequested)
                        .replace("{part1Topic}", part1Topic != null ? part1Topic : "")
                        .replace("{part2And3Topic}", part2And3Topic != null ? part2And3Topic : "")
                        .replace("{part1QuestionsAndResponses}", part1QuestionsAndResponses != null ? part1QuestionsAndResponses : "")
                        .replace("{part2CueCard}", part2CueCard != null ? part2CueCard : "")
                        .replace("{part2Response}", part2Response != null ? part2Response : "")
                        .replace("{part3QuestionsAndResponses}", part3QuestionsAndResponses != null ? part3QuestionsAndResponses : "")
        );
    }

    /**
     * Prompt for generating example responses (REFINE or CREATE mode).
     */
    public PromptBundle getExampleResponsePrompt(
            Integer partNumber,
            String mode,
            Double targetIncrement,
            String topic,
            String contextQuestions,
            String userResponses,
            Double currentBand) {
        
        PromptBundle bundle = loadAndSplit(PATH_EXAMPLE_RESPONSE_GEN);
        
        return new PromptBundle(
                bundle.system()
                        .replace("{partNumber}", String.valueOf(partNumber))
                        .replace("{mode}", mode)
                        .replace("{targetIncrement}", String.valueOf(targetIncrement)),
                bundle.user()
                        .replace("{partNumber}", String.valueOf(partNumber))
                        .replace("{mode}", mode)
                        .replace("{targetIncrement}", String.valueOf(targetIncrement))
                        .replace("{topic}", topic != null ? topic : "")
                        .replace("{contextQuestions}", contextQuestions != null ? contextQuestions : "")
                        .replace("{userResponses}", userResponses != null ? userResponses : "")
                        .replace("{currentBand}", currentBand != null ? String.valueOf(currentBand) : "N/A")
        );
    }

    /**
     * Prompt for generating example responses for all parts in one go (Final Mode).
     */
    public PromptBundle getExampleResponseFinalPrompt(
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
        
        PromptBundle bundle = loadAndSplit(PATH_EXAMPLE_RESPONSE_FINAL);
        
        String partsRequested = selectedParts.stream()
                .map(String::valueOf)
                .collect(Collectors.joining(", "));

        return new PromptBundle(
                bundle.system()
                        .replace("{selectedParts}", partsRequested)
                        .replace("{currentOverallBand}", currentOverallBand != null ? String.valueOf(currentOverallBand) : "N/A")
                        .replace("{targetIncrement}", String.valueOf(targetIncrement))
                        .replace("{mode}", mode),
                bundle.user()
                        .replace("{selectedParts}", partsRequested)
                        .replace("{part1Topic}", part1Topic != null ? part1Topic : "")
                        .replace("{part2And3Topic}", part2And3Topic != null ? part2And3Topic : "")
                        .replace("{part1Questions}", part1Questions != null ? part1Questions : "")
                        .replace("{part1Responses}", part1Responses != null ? part1Responses : "")
                        .replace("{part2CueCard}", part2CueCard != null ? part2CueCard : "")
                        .replace("{part2Response}", part2Response != null ? part2Response : "")
                        .replace("{part3Questions}", part3Questions != null ? part3Questions : "")
                        .replace("{part3Responses}", part3Responses != null ? part3Responses : "")
                        .replace("{targetIncrement}", String.valueOf(targetIncrement))
                        .replace("{mode}", mode)
        );
    }
}
