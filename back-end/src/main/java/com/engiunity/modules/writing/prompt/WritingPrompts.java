package com.engiunity.modules.writing.prompt;

import com.engiunity.modules.ai.service.AIPromptLoader;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * Component that provides formatted AI prompts for the Writing module.
 */
@Component
@RequiredArgsConstructor
public class WritingPrompts {

    private final AIPromptLoader promptLoader;

    private static final String PATH_TASK_2_GEN = "prompts/writing/create_writing_task_2.txt";
    private static final String PATH_GRADING_TASK1 = "prompts/writing/ielts_writing_task1_grading.txt";
    private static final String PATH_GRADING_TASK2 = "prompts/writing/ielts_writing_task2_grading.txt";
    private static final String PATH_SAMPLE_REFINE = "prompts/writing/sample_answer_refine.txt";
    private static final String PATH_SAMPLE_CREATE = "prompts/writing/sample_answer_create.txt";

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
     * Prompt for generating IELTS Writing Task 2.
     */
    public PromptBundle getTask2GenerationPrompt(String topic, String subtopic, String subtype) {
        PromptBundle bundle = loadAndSplit(PATH_TASK_2_GEN);
        
        return new PromptBundle(
                bundle.system(),
                bundle.user()
                        .replace("{topic}", topic != null ? topic : "")
                        .replace("{subtopic}", subtopic != null && !subtopic.isBlank() ? subtopic : "N/A")
                        .replace("{subtype}", subtype != null ? subtype : "")
        );
    }

    /**
     * Prompt for grading an IELTS Writing attempt.
     */
    public PromptBundle getGradingPrompt(String taskType, String taskSubtype, String taskTopic, String taskBody, String userResponse) {
        String path = "TASK_1".equals(taskType) ? PATH_GRADING_TASK1 : PATH_GRADING_TASK2;
        PromptBundle bundle = loadAndSplit(path);

        return new PromptBundle(
                bundle.system(),
                bundle.user()
                        .replace("{taskType}", taskType)
                        .replace("{taskSubtype}", taskSubtype)
                        .replace("{taskTopic}", taskTopic)
                        .replace("{taskBody}", taskBody)
                        .replace("{userResponse}", userResponse)
        );
    }
    /**
     * Prompt for refining a user's writing attempt.
     */
    public PromptBundle getSampleAnswerRefinePrompt(String taskType, String taskTopic, String taskBody, 
                                                   String userResponse, Double currentBand, Double increment) {
        PromptBundle bundle = loadAndSplit(PATH_SAMPLE_REFINE);
        double targetBand = Math.min(9.0, currentBand + increment);
        
        return new PromptBundle(
                bundle.system().replace("{targetBand}", String.valueOf(targetBand)),
                bundle.user()
                        .replace("{taskType}", taskType)
                        .replace("{taskTopic}", taskTopic)
                        .replace("{taskBody}", taskBody)
                        .replace("{userResponse}", userResponse)
                        .replace("{currentBand}", String.valueOf(currentBand))
                        .replace("{targetBandIncrement}", String.valueOf(increment))
                        .replace("{targetBand}", String.valueOf(targetBand))
        );
    }

    /**
     * Prompt for creating a new sample answer for a task.
     */
    public PromptBundle getSampleAnswerCreatePrompt(String taskType, String taskTopic, String taskBody, Double targetBand) {
        PromptBundle bundle = loadAndSplit(PATH_SAMPLE_CREATE);
        
        return new PromptBundle(
                bundle.system().replace("{targetBand}", String.valueOf(targetBand)),
                bundle.user()
                        .replace("{taskType}", taskType)
                        .replace("{taskTopic}", taskTopic)
                        .replace("{taskBody}", taskBody)
                        .replace("{targetBand}", String.valueOf(targetBand))
        );
    }
}
